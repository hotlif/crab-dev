import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import { isVerticalWheelStep } from '@crab-dev/rc-hooks/internal';
import { css, cx } from "@crab-dev/css";
import LineEdit, { type LineEditChangeDetails } from "@crab-dev/rc-line-edit";
import { bind, mergeRefs, useEffect, useId, useLayoutEffect, useRef, useState, type DOMEvent } from "@crab-dev/aot-dom";

import token from "./token.js";
import Stepper from "./stepper.js";
import Superscript from "./superscript.js";
import { useSpinner } from "./hooks/useSpinner.js";
import {
    applyPrecision,
    clamp,
    countDecimalPlaces,
    formatEditing,
    formatPlain,
    parseNumber,
    shouldUseScientific,
    toScientificParts,
    toScientificString,
} from "./format.js";
import type { NumberEditAdjustment, NumberEditChangeDetails, NumberEditCommitDetails, NumberEditProps } from "./types.js";

// 外层包裹：相对定位，供科学计数法上标覆盖层绝对定位对齐 input 文本区
const rootStyle = css`
    position: relative;
    display: inline-block;
    min-inline-size: 0;
    max-inline-size: 100%;
`;

// Keep the unit clear of the stepper's external focus ring in either inline
// direction. The empty value slot takes no space when only controls are shown.
const suffixControlsStyle = css`
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    gap: ${token.icon.gap};
`;

const suffixValueStyle = css`
    display: inline-flex;
    align-items: center;
    &:empty { display: none; }
`;

// Hide only the native input's visual contents; its value and accessible semantics stay intact.
const scientificInputStyle = css`
    > input { opacity: 0; }
`;

// The transparent display follows the input content box, including a filled field's label padding.
const overlayStyle = css`
    position: absolute;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    overflow: hidden;
    cursor: text;
    background-color: ${token.display['background-color']};
    color: ${token.display.color};
    &[data-disabled="true"] {
        color: ${token.display['color-disabled']};
        cursor: not-allowed;
    }
    @media (forced-colors: active) {
        &[data-disabled="true"] { color: GrayText; }
    }
`;

function NumberEdit({
    value,
    defaultValue,
    onInput,
    onValueChange,
    onValueCommit,
    min = -Infinity,
    max = Infinity,
    step = 1,
    largeStep,
    precision,
    scientific = "auto",
    scientificThreshold = 15,
    thousandSeparator = false,
    decimalSeparator = ".",
    formatter,
    parser,
    controls = true,
    // 不将兼容的 stringMode=false 透传给 DOM。
    stringMode: _stringMode,
    size: sizeProp,
    disabled,
    readOnly,
    prefix,
    suffix,
    allowClear,
    onClear,
    onFocus,
    onBlur,
    onKeyDown,
    onCompositionStart,
    onCompositionEnd,
    ref,
    containerRef,
    id,
    className,
    ...rest
}: NumberEditProps) {
    const config = useConfig();
    const size = sizeProp ?? config.size;
    const { messages } = useLocale();

    const generatedInputId = useId();
    const inputId = id ?? generatedInputId;

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<number | null>(defaultValue ?? null);
    const numeric = isControlled ? (value ?? null) : internalValue;

    const [focused, setFocused] = useState(false);
    const [inputText, setInputText] = useState("");
    // 可变实例状态。Enter 与紧随其后的 blur 共用一次草稿确认。
    const draftChanged = useRef(false);
    let composing = false;

    // 例外①（可变实例状态 ref）：DOM 引用用于测量覆盖层与聚焦，不触发渲染
    const inputRef = useRef<HTMLInputElement | null>(null);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const containerElRef = useRef<HTMLDivElement | null>(null);
    const overlayRef = useRef<HTMLDivElement | null>(null);

    const effLargeStep = largeStep ?? step * 10;
    const sepNorm: string | false = thousandSeparator === true ? "," : thousandSeparator;
    const currentNumeric = focused
        ? parseNumber(inputText, { decimalSeparator, thousandSeparator: sepNorm, parser })
        : numeric;
    const ariaNumeric = () => {
        const next = currentNumeric;
        return next != null && next >= min && next <= max ? next : numeric;
    };
    // 空输入从零开始步进，未完成的草稿回退到最后提交的值。
    const stepBase = () => focused && inputText.trim() === "" ? 0 : (currentNumeric ?? numeric ?? 0);

    // 精度和边界不对齐时，保留边界的完整数值。
    const displayPrecision = (value: number | null) =>
        value != null && (value === min || value === max) && applyPrecision(value, precision) !== value
            ? undefined
            : precision;
    const editingValue = (value: number | null) => value == null ? "" : formatEditing(value, {
        useScientific: shouldUseScientific(value, scientific, scientificThreshold),
        precision: displayPrecision(value),
        decimalSeparator,
    });
    // 聚焦期间始终显示原始草稿，失焦后只格式化已提交的数值。
    function computePresentation() {
        if (focused) return { text: inputText, parts: null };
        if (formatter) return { text: formatter(numeric), parts: null };
        if (numeric == null) return { text: "", parts: null };
        const digits = displayPrecision(numeric);
        if (shouldUseScientific(numeric, scientific, scientificThreshold)) {
            return { text: toScientificString(numeric, digits), parts: toScientificParts(numeric, digits) };
        }
        return { text: formatPlain(numeric, { precision: digits, thousandSeparator: sepNorm, decimalSeparator }), parts: null };
    }
    const presentation = computePresentation();
    const ariaValueText = () => {
        const parts = presentation.parts;
        return parts ? messages.fields.scientificValue(parts.mantissa, parts.exponent) : undefined;
    };

    const commit = (next: number | null, reason: NumberEditChangeDetails['reason'], event?: NumberEditChangeDetails['event']): void => {
        draftChanged.current = false;
        const changed = !Object.is(next, numeric);
        if (!isControlled) {
            setInternalValue(next);
        }
        if (changed) {
            onValueChange?.(next, { reason, ...(event ? { event } : {}) });
        }
    };

    const confirmInput = (reason: NumberEditCommitDetails['reason'], event: NumberEditCommitDetails['event']) => {
        if (disabled || readOnly || !draftChanged.current) return;
        const input = event.currentTarget;
        const raw = inputText;
        const parsed = parseNumber(raw, { decimalSeparator, thousandSeparator: sepNorm, parser });
        const adjustments: NumberEditAdjustment[] = [];
        let next: number | null = null;
        if (parsed == null) {
            if (raw.trim()) adjustments.push('invalid');
        } else {
            const bounded = clamp(parsed, min, max);
            const rounded = applyPrecision(bounded, precision);
            if (parsed < min || rounded < min) adjustments.push('min');
            if (parsed > max || rounded > max) adjustments.push('max');
            if (rounded !== bounded) adjustments.push('precision');
            next = clamp(rounded, min, max);
        }
        const formatted = editingValue(next);
        // Enter may immediately submit a native form. The input must already
        // contain its confirmed value when the browser builds FormData.
        if (reason === 'enter' && input.value !== formatted) input.value = formatted;
        setInputText(formatted);
        commit(next, reason, event);
        onValueCommit?.(next, { reason, raw, adjustments, event });
    };

    const doStep = (direction: 1 | -1, large: boolean, event?: NumberEditChangeDetails['event']): void => {
        if (disabled || readOnly) {
            return;
        }
        const delta = (large ? effLargeStep : step) * direction;
        const base = stepBase();
        const effectivePrecision = precision ?? Math.max(countDecimalPlaces(step), countDecimalPlaces(effLargeStep), countDecimalPlaces(base));
        const next = clamp(applyPrecision(base + delta, effectivePrecision), min, max);
        commit(next, 'step', event);
        if (focused) {
            setInputText(editingValue(next));
        }
    };

    const spinner = useSpinner({ onStep: doStep, disabled: disabled || readOnly });

    const handleFocus = (e: DOMEvent<HTMLInputElement, FocusEvent>): void => {
        const editingText = editingValue(numeric);
        const input = e.currentTarget;
        if (input.value !== editingText) {
            const previousText = input.value;
            const { selectionStart, selectionEnd, selectionDirection } = input;
            // Focus changes the text format. Synchronize it before a consumer's
            // select() or native replacement, so a later DOM update cannot
            // collapse that selection by changing the input value again.
            input.value = editingText;
            if (selectionStart !== null && selectionEnd !== null && selectionStart !== selectionEnd) {
                const offset = (position: number) => position === previousText.length
                    ? editingText.length
                    : Math.min((!formatter && sepNorm ? previousText.slice(0, position).split(sepNorm).join('') : previousText.slice(0, position)).length, editingText.length);
                input.setSelectionRange(offset(selectionStart), offset(selectionEnd), selectionDirection ?? undefined);
            }
        }
        setFocused(true);
        draftChanged.current = false;
        setInputText(editingText);
        onFocus?.(e);
    };

    const handleBlur = (e: DOMEvent<HTMLInputElement, FocusEvent>): void => {
        composing = false;
        setFocused(false);
        confirmInput('blur', e);
        onBlur?.(e);
    };

    const handleInputChange = (e: DOMEvent<HTMLInputElement, InputEvent>): void => {
        draftChanged.current = true;
        setInputText(e.currentTarget.value);
        onInput?.(e);
    };

    const handleKeyDown = (e: DOMEvent<HTMLInputElement, KeyboardEvent>): void => {
        const choosingCandidate = composing || e.isComposing || e.keyCode === 229;
        if (choosingCandidate || e.key === 'Enter') {
            onKeyDown?.(e);
            if (!choosingCandidate && !e.defaultPrevented) confirmInput('enter', e);
            return;
        }
        if (!disabled && !readOnly) {
            switch (e.key) {
                case "ArrowUp":
                    e.preventDefault();
                    doStep(1, e.shiftKey, e);
                    break;
                case "ArrowDown":
                    e.preventDefault();
                    doStep(-1, e.shiftKey, e);
                    break;
                case "PageUp":
                    e.preventDefault();
                    doStep(1, true, e);
                    break;
                case "PageDown":
                    e.preventDefault();
                    doStep(-1, true, e);
                    break;
                default:
                    break;
            }
        }
        onKeyDown?.(e);
    };

    const handleShellValueChange = (_value: string, details: LineEditChangeDetails): void => {
        if (details.reason === 'clear') {
            commit(null, 'clear', details.event);
            setInputText("");
        }
    };

    const focusInput = (): void => {
        if (!disabled) {
            inputRef.current?.focus();
        }
    };

    // 滚轮步进：仅聚焦时响应，避免滚动页面时误改值。
    // 使用非被动监听，只有实际步进时才阻止页面滚动。
    const handleWheel = (event: WheelEvent) => {
        if (!focused || disabled || readOnly || !isVerticalWheelStep(event)) return;
        event.preventDefault();
        doStep(event.deltaY < 0 ? 1 : -1, event.shiftKey, event);
    };
    useEffect(() => {
        const input = inputRef.current;
        if (!input) {
            return;
        }
        input.addEventListener("wheel", handleWheel, { passive: false });
        return () => input.removeEventListener("wheel", handleWheel);
    }, []);

    // 覆盖层测量：把上标层精确对齐到 input 文本区（位置 + 字号）。
    // 属 DOM 测量缓存，随显示内容 / 尺寸 / 容器 resize 重新测量。
    useLayoutEffect(() => {
        if (!presentation.parts) {
            return;
        }
        const measure = (): void => {
            const input = inputRef.current;
            const root = rootRef.current;
            const overlay = overlayRef.current;
            if (!input || !root || !overlay) {
                return;
            }
            const ir = input.getBoundingClientRect();
            const rr = root.getBoundingClientRect();
            const inputStyle = getComputedStyle(input);
            // Mutable DOM measurement: geometry and font metrics cannot be resolved by static CSS.
            Object.assign(overlay.style, {
                left: `${ir.left - rr.left}px`,
                top: `${ir.top - rr.top}px`,
                width: `${ir.width}px`,
                height: `${ir.height}px`,
                font: inputStyle.font,
                paddingBlockStart: inputStyle.paddingBlockStart,
                paddingBlockEnd: inputStyle.paddingBlockEnd,
                paddingInlineStart: inputStyle.paddingInlineStart,
                paddingInlineEnd: inputStyle.paddingInlineEnd,
                direction: inputStyle.direction,
                textAlign: inputStyle.textAlign,
            });
        };
        measure();
        const observer = new ResizeObserver(measure);
        if (containerElRef.current) {
            observer.observe(containerElRef.current);
        }
        return () => observer.disconnect();
    }, () => [presentation.parts, size, config.designSystem]);

    // 步进器在字段的逻辑末端，单位与按钮共同复用 LineEdit 的 suffix 槽。
    const stepperSuffix = (
        <span className={suffixControlsStyle}>
            <span className={suffixValueStyle}>{suffix}</span>
            <Stepper
                size={size}
                inputId={inputId}
                onStart={(direction, event) => spinner.start(direction, false, event)}
                onStop={spinner.stop}
                upDisabled={Number.isFinite(max) && stepBase() >= max}
                downDisabled={Number.isFinite(min) && stepBase() <= min}
                disabled={!!disabled || !!readOnly}
            />
        </span>
    );

    return (
        <div ref={rootRef} className={rootStyle}>
            <LineEdit
                {...rest}
                id={inputId}
                ref={mergeRefs<HTMLInputElement>(ref, inputRef)}
                containerRef={mergeRefs<HTMLDivElement>(containerRef, containerElRef)}
                className={cx(className, presentation.parts && scientificInputStyle)}
                size={size}
                disabled={disabled}
                readOnly={readOnly}
                prefix={prefix}
                suffix={controls ? stepperSuffix : suffix}
                allowClear={allowClear}
                onClear={onClear}
                value={presentation.text}
                onValueChange={handleShellValueChange}
                onInput={handleInputChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                onCompositionStart={event => { composing = true; onCompositionStart?.(event); }}
                onCompositionEnd={event => { composing = false; onCompositionEnd?.(event); }}
                role="spinbutton"
                inputMode="decimal"
                autoComplete="off"
                aria-valuenow={bind(() => ariaNumeric() ?? undefined)}
                aria-valuemin={Number.isFinite(min) ? min : undefined}
                aria-valuemax={Number.isFinite(max) ? max : undefined}
                aria-valuetext={bind(ariaValueText)}
            />
            {() => {
                const sciParts = presentation.parts;
                return sciParts && (
                    <div
                        ref={overlayRef}
                        className={overlayStyle}
                        data-disabled={disabled ? "true" : undefined}
                        aria-hidden
                        onMouseDown={(e: DOMEvent<HTMLDivElement, MouseEvent>) => {
                            e.preventDefault();
                            focusInput();
                        }}
                    >
                        <Superscript mantissa={sciParts.mantissa} exponent={sciParts.exponent} />
                    </div>
                );
            }}
        </div>
    );
}

export default NumberEdit;
