import { useDropdownContext } from "@crab-dev/rc-dropdown-container";
import RcLineEdit from "@crab-dev/rc-line-edit";
import Button from "@crab-dev/rc-button";
import { SpinIndicator } from '@crab-dev/rc-spin';
import Tag from "@crab-dev/rc-tag";
import { css, cx } from "@crab-dev/css";
import { useLocale } from '@crab-dev/rc-config-provider';
import { bind, mergeRefs, useEffect, useLayoutEffect, useRef, useState, type Component, type DOMEvent, type DOMEventHandler, type Child, type Ref, type RefTarget } from "@crab-dev/aot-dom";
import token, { vars } from "./token.js";
import type { FlatOption, SelectChangeDetails, SelectOption } from "./types.js";
import { controlStyle, fieldControlStyle, fieldLayoutStyle, controlDisabledStyle, controlErrorStyle, controlWarningStyle, valueWrapStyle, singleValueStyle, placeholderStyle, searchInputStyle, caretStyle, caretOpenStyle, tagLabelStyle, suffixWrapStyle, actionStyle, loadingIconStyle } from "./selectInput.styles.js";
// 度量(padding/字号/行高)与"高度策略"分开维护——原因见下方 sizeHeight*Map 的注释。
const sizeMetricsMap = {
    large: css`
        padding: ${token.size.large.padding};
        ${vars['clear.width']}: ${token.size.large.action.width};
        ${vars['clear.height']}: ${token.size.large.action.width};
        font-size: ${token.size.large['font-size']};
        line-height: ${token.size.large["line-height"]};
    `,
    medium: css`
        padding: ${token.size.medium.padding};
        ${vars['clear.width']}: ${token.size.medium.action.width};
        ${vars['clear.height']}: ${token.size.medium.action.width};
        font-size: ${token.size.medium['font-size']};
        line-height: ${token.size.medium["line-height"]};
    `,
    small: css`
        padding: ${token.size.small.padding};
        ${vars['clear.width']}: ${token.size.small.action.width};
        ${vars['clear.height']}: ${token.size.small.action.width};
        font-size: ${token.size.small['font-size']};
        line-height: ${token.size.small["line-height"]};
    `,
};

// 单选按字段档位对齐；文本行高增大时允许高度随内容增长。
const sizeHeightFixedMap = {
    large: css`padding-block: 0; height: max(${token.size.large.height}, ${token.field['min-height']}, calc(1lh + 2 * ${token.root['border-width']}));`,
    medium: css`padding-block: 0; height: max(${token.size.medium.height}, ${token.field['min-height']}, calc(1lh + 2 * ${token.root['border-width']}));`,
    small: css`padding-block: 0; height: max(${token.size.small.height}, ${token.field['min-height']}, calc(1lh + 2 * ${token.root['border-width']}));`,
};

// 多选:必须用 min-height——tag 多到换行时若也用固定 height,换行的 tag 会直接
// 溢出边框外(已用真实多标签场景验证过),因此多选场景保留可被内容撑高的弹性。
const sizeHeightFlexibleMap = {
    large: css`min-height: max(${token.size.large.height}, ${token.field['min-height']});`,
    medium: css`min-height: max(${token.size.medium.height}, ${token.field['min-height']});`,
    small: css`min-height: max(${token.size.small.height}, ${token.field['min-height']});`,
};

// ─── Icons ───────────────────────────────────────────────────────────────────

const CaretIcon = () => (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor">
        <path d="m7 10 5 5 5-5z" />
    </svg>
);

const ClearIcon = () => (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m18 6-12 12M6 6l12 12" />
    </svg>
);

// ─── Props ───────────────────────────────────────────────────────────────────

interface SelectInputProps {
    ref?: RefTarget<HTMLDivElement>;
    controlRef: Ref<HTMLDivElement | null>;
    id: string;
    ariaLabel?: string;
    ariaLabelledBy?: string;
    ariaDescribedBy?: string;
    disabled: boolean;
    searchable: boolean;
    multiple: boolean;
    size: "large" | "medium" | "small";
    status?: "error" | "warning";
    appearance: "outlined" | "filled";
    label?: string;
    labelId: string;
    required?: boolean;
    allowClear: boolean;
    loading: boolean;
    maxTagCount?: number;
    autoFocus: boolean;
    placeholder: string;
    selectedOptions: SelectOption[];
    searchText: string;
    highlightIndex: number;
    highlightedOption: FlatOption | undefined;
    listboxId: string;
    tagRender?: (option: SelectOption, onClose: (event?: SelectChangeDetails['event']) => void) => Child;
    onSearchTextChange: (value: string) => void;
    onOpenStateChange: (nextOpen: boolean) => void;
    onWidthChange: (width: number) => void;
    onMoveHighlight: (direction: 1 | -1) => void;
    onSelectHighlighted: (option: FlatOption, event: SelectChangeDetails['event']) => void;
    onClear: (event: SelectChangeDetails['event']) => void;
    onRemoveTag: (value: string, event?: SelectChangeDetails['event']) => void;
    onFocus?: DOMEventHandler<HTMLDivElement, FocusEvent>;
    onBlur?: DOMEventHandler<HTMLDivElement, FocusEvent>;
}

// ─── Component ───────────────────────────────────────────────────────────────

const SelectInput: Component<SelectInputProps> = ({
    ref,
    controlRef,
    id,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    disabled,
    searchable,
    multiple,
    size,
    status,
    appearance,
    label,
    labelId,
    required,
    allowClear,
    loading,
    maxTagCount,
    autoFocus,
    placeholder,
    selectedOptions,
    searchText,
    highlightIndex,
    highlightedOption,
    listboxId,
    tagRender,
    onSearchTextChange,
    onOpenStateChange,
    onWidthChange,
    onMoveHighlight,
    onSelectHighlighted,
    onClear,
    onRemoveTag,
    onFocus,
    onBlur,
}) => {
    const { state, refs, dispatch } = useDropdownContext<HTMLDivElement>();
    const locale = useLocale();
    const inputRef = useRef<HTMLInputElement>(null);
    const open = () => state.open;
    const [hovered, setHovered] = useState(false);
    const [actionFocused, setActionFocused] = useState(false);
    const [withoutHover, setWithoutHover] = useState(false);

    useEffect(() => {
        const media = window.matchMedia?.('(hover: none)');
        if (!media) return;
        const update = () => setWithoutHover(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    const mergeRef = mergeRefs(controlRef, refs.setReference, ref);

    useLayoutEffect(() => {
        const el = controlRef.current;

        if (!el) {
            return;
        }

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                onWidthChange(entry.target.getBoundingClientRect().width);
            }
        });

        observer.observe(el);

        return () => observer.disconnect();
    }, () => [onWidthChange]);

    useEffect(() => {
        if (open() && searchable && !disabled) {
            queueMicrotask(() => inputRef.current?.focus());
        }
    });

    useEffect(() => {
        if (autoFocus && !disabled && controlRef.current) {
            controlRef.current.focus();
        }
    });

    // 仅同步容器已提交的展开状态；初始展开也需要定位当前选中项。
    // 关闭请求被受控父级拒绝时，保留搜索草稿与高亮。
    useLayoutEffect(() => {
        onOpenStateChange(open());
    }, () => [open()]);

    const handleClick = () => {
        if (disabled) {
            return;
        }

        dispatch({ type: "setOpen", payload: !open() });
    };

    const handleKeyDown = (e: DOMEvent<HTMLDivElement, KeyboardEvent>) => {
        // The IME owns candidate selection, including Enter and the navigation keys.
        if (disabled || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;

        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();

                if (!open()) {
                    dispatch({ type: "setOpen", payload: true });
                }

                onMoveHighlight(1);
                break;

            case "ArrowUp":
                e.preventDefault();

                if (!open()) {
                    dispatch({ type: "setOpen", payload: true });
                }

                onMoveHighlight(-1);
                break;

            case "Enter":
                e.preventDefault();

                if (open() && highlightedOption) {
                    onSelectHighlighted(highlightedOption, e);

                    if (!multiple) {
                        dispatch({ type: "setOpen", payload: false });
                    }
                } else if (!open()) {
                    dispatch({ type: "setOpen", payload: true });
                }

                break;

            case " ":
                if (!searchable || !open()) {
                    e.preventDefault();

                    if (!open()) {
                        dispatch({ type: "setOpen", payload: true });
                    }
                }

                break;

            case "Escape":
                if (open()) {
                    e.preventDefault();
                    controlRef.current?.focus();
                    dispatch({ type: "setOpen", payload: false, details: { reason: 'escape', event: e } });
                }

                break;

            case "Backspace":
                if (multiple && searchText === "" && selectedOptions.length > 0) {
                    const lastOption = selectedOptions[selectedOptions.length - 1];
                    onRemoveTag(lastOption.value, e);
                }

                break;

            default:
                break;
        }
    };

    const triggerClear = (event: SelectChangeDetails['event']) => {
        // The clear control unmounts when the value disappears. Restore its owner
        // before notifying the caller so keyboard users can choose a new value.
        controlRef.current?.focus();
        onClear(event);

        if (open()) {
            dispatch({ type: "setOpen", payload: false });
        }
    };

    const handleClearClick = (e: DOMEvent<HTMLButtonElement, MouseEvent>) => {
        e.stopPropagation();
        triggerClear(e);
    };

    // 交给原生按钮激活，阻止父级 combobox 把同一按键解释成展开或选择。
    const handleClearKeyDown = (e: DOMEvent<HTMLButtonElement, KeyboardEvent>) => {
        if (e.key === "Enter" || e.key === " ") {
            e.stopPropagation();
        }
    };

    const canClear = () => allowClear && !disabled && selectedOptions.length > 0;
    const showClear = () => canClear() && (hovered || actionFocused || withoutHover);

    const renderTag = (opt: SelectOption) => {
        const handleClose = (event?: SelectChangeDetails['event']) => { if (!disabled) onRemoveTag(opt.value, event); };

        if (tagRender) {
            return <span key={opt.value}>{tagRender(opt, handleClose)}</span>;
        }

        return (
            <Tag
                key={opt.value}
                size="small"
                closable={!disabled}
                closeAriaLabel={locale.messages.select.removeTag(typeof opt.label === "string" ? opt.label : opt.value)}
                onClose={handleClose}
            >
                <span className={tagLabelStyle}>{opt.label}</span>
            </Tag>
        );
    };

    const renderTags = () => {
        if (maxTagCount !== undefined && selectedOptions.length > maxTagCount) {
            const visible = selectedOptions.slice(0, maxTagCount);
            const overflowCount = selectedOptions.length - maxTagCount;

            return (
                <>
                    {visible.map(renderTag)}
                    <Tag size="small">+{overflowCount}</Tag>
                </>
            );
        }

        return selectedOptions.map(renderTag);
    };

    // 仅在展开时暴露 aria-controls/aria-activedescendant:浮层关闭时 SelectOverlay 未挂载,
    // 引用一个不存在的 id 对屏幕阅读器没有意义(§3 触发器与目标显式关联)。
    const activeDescendantId = () =>
        open() && highlightIndex >= 0 ? `${listboxId}-option-${highlightIndex}` : undefined;

    // The search input remains mounted while filtering. Reusing the same
    // branch preserves composition, focus and the current selection.
    const search = (
        <>
            {() => multiple ? renderTags() : null}
            <RcLineEdit
                ref={inputRef}
                aria-label={ariaLabel ?? label ?? placeholder}
                aria-labelledby={ariaLabelledBy}
                aria-describedby={ariaDescribedBy}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={bind(activeDescendantId)}
                bordered={false}
                disabled={disabled}
                value={searchText}
                placeholder={multiple && selectedOptions.length > 0 ? "" : placeholder}
                onInput={event => onSearchTextChange(event.currentTarget.value)}
                onClick={event => event.stopPropagation()}
                className={searchInputStyle}
            />
        </>
    );
    const empty = <span data-role="select-placeholder" className={placeholderStyle}>{placeholder}</span>;
    const single = <span className={singleValueStyle}>{() => selectedOptions[0]?.label}</span>;
    const renderContent = () => {
        if (searchable && open()) return search;
        if (!selectedOptions.length) return empty;
        return multiple ? renderTags() : single;
    };

    return (
        <div className={fieldLayoutStyle} data-labeled={Boolean(label)} data-appearance={appearance}
            data-open={open}
            data-status={status} data-disabled={disabled || undefined}>
        {label && <span data-role="select-label"><span id={labelId}>{label}</span>{required && <span data-required-marker="" aria-hidden="true">*</span>}</span>}
        <div
            id={id}
            role="combobox"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-required={required || undefined}
            aria-expanded={open}
            aria-disabled={disabled}
            // 未展开时并无 listbox 可承载加载语义，故由 combobox 自身标注：
            // 否则输入框里那枚 spinner 对读屏完全不可感知
            aria-busy={loading || undefined}
            aria-haspopup="listbox"
            aria-controls={() => open() ? listboxId : undefined}
            aria-activedescendant={activeDescendantId}
            aria-invalid={status === "error" ? true : undefined}
            data-appearance={appearance}
            data-clearable={canClear}
            data-labeled={Boolean(label)}
            data-status={status}
            tabIndex={disabled ? -1 : 0}
            ref={mergeRef}
            className={() => cx(controlStyle,
                sizeMetricsMap[size],
                multiple ? sizeHeightFlexibleMap[size] : sizeHeightFixedMap[size],
                disabled && controlDisabledStyle,
                status === "error" && controlErrorStyle,
                status === "warning" && controlWarningStyle,
                fieldControlStyle,
            )}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
            onPointerOver={(event) => {
                // A pointer landing directly on the caret should still open the list.
                if (event.target instanceof Element && event.target.closest('[data-role="select-suffix"]')) return;
                if (event.pointerType !== 'touch') setHovered(true);
            }}
            onPointerOut={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                    setHovered(false);
                }
            }}
        >
            <div data-role="select-value" className={valueWrapStyle}>{renderContent}</div>
            <span data-role="select-suffix" className={suffixWrapStyle}>
                {loading ? (
                    <span aria-hidden="true" className={loadingIconStyle}><SpinIndicator /></span>
                ) : null}
                <Button
                    data-role={bind(() => showClear() ? 'select-clear' : 'select-caret')}
                    className={actionStyle}
                    type="button"
                    tabIndex={bind(() => canClear() ? 0 : -1)}
                    appearance="text"
                    shape="circle"
                    size={size === 'small' ? 'xs' : size === 'large' ? 'm' : 's'}
                    disabled={disabled}
                    aria-label={bind(() => showClear() ? locale.messages.common.clear : open() ? locale.messages.select.closeOptions : locale.messages.select.openOptions)}
                    aria-expanded={bind(() => showClear() ? undefined : open())}
                    icon={bind(() => showClear() ? <ClearIcon /> : <span aria-hidden="true" className={cx.call(undefined, caretStyle, open() && caretOpenStyle)}>{<CaretIcon />}</span>)}
                    onMouseDown={event => event.preventDefault()}
                    onFocus={() => setActionFocused(true)}
                    onBlur={() => setActionFocused(false)}
                    onClick={(event) => {
                        if (showClear()) handleClearClick(event);
                        else {
                            event.stopPropagation();
                            handleClick();
                        }
                    }}
                    onKeyDown={handleClearKeyDown}
                />
            </span>
        </div>
        </div>
    );
};

export default SelectInput;
