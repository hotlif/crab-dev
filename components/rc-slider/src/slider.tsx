import { useControllableValue, type ControlledValueProps } from '@crab-dev/rc-hooks';
import { isVerticalWheelStep } from '@crab-dev/rc-hooks/internal';
import { useConfig } from '@crab-dev/rc-config-provider';
import { css, cx } from "@crab-dev/css";
import { type HTMLAttributes, type Component, type DOMEvent, useRef, useState, useEffect, useLayoutEffect } from "@crab-dev/aot-dom";
import token, { vars } from "./token.js";

interface BaseSliderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
    /** 轨道尺寸，默认 xs；各设计主题使用独立的轨道与手柄比例。 */
    size?: 'xs' | 's' | 'm' | 'l' | 'xl';
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;

}

export interface SliderChangeDetails {
    reason: 'pointer' | 'keyboard' | 'wheel';
    event?: DOMEvent<HTMLDivElement, PointerEvent> | DOMEvent<HTMLDivElement, KeyboardEvent> | WheelEvent;
}
export type SliderProps = BaseSliderProps & ControlledValueProps<number, SliderChangeDetails>;

// 获取最大精度
function getPrecision(num: number): number {
    if (!isFinite(num)) return 0;
    const [coefficient, exponent = '0'] = num.toString().toLowerCase().split('e');
    return Math.max(0, (coefficient.split('.')[1]?.length ?? 0) - Number(exponent));
}

const xsStyle = css`
    ${vars['rail.height']}: ${token.size.xs.track.height};
    ${vars['thumb.height']}: ${token.size.xs.thumb.height};
    ${vars['rail.border-radius']}: ${token.size.xs.track['border-radius']};
`;
const sStyle = css`
    ${vars['rail.height']}: ${token.size.s.track.height};
    ${vars['thumb.height']}: ${token.size.s.thumb.height};
    ${vars['rail.border-radius']}: ${token.size.s.track['border-radius']};
`;
const mStyle = css`
    ${vars['rail.height']}: ${token.size.m.track.height};
    ${vars['thumb.height']}: ${token.size.m.thumb.height};
    ${vars['rail.border-radius']}: ${token.size.m.track['border-radius']};
`;
const lStyle = css`
    ${vars['rail.height']}: ${token.size.l.track.height};
    ${vars['thumb.height']}: ${token.size.l.thumb.height};
    ${vars['rail.border-radius']}: ${token.size.l.track['border-radius']};
`;
const xlStyle = css`
    ${vars['rail.height']}: ${token.size.xl.track.height};
    ${vars['thumb.height']}: ${token.size.xl.thumb.height};
    ${vars['rail.border-radius']}: ${token.size.xl.track['border-radius']};
`;
const sizeStyles = { xs: xsStyle, s: sStyle, m: mStyle, l: lStyle, xl: xlStyle };

const Slider: Component<SliderProps> = ({
    className,
    min = 0,
    max = 100,
    step = 1,
    value: valueProp,
    defaultValue = 0,
    size: sizeProp,
    onValueChange,
    disabled = false,
    onKeyDown,
    onLostPointerCapture,
    tabIndex,
    'aria-disabled': ariaDisabled,
    ...restProps
}: SliderProps) => {
    const config = useConfig();
    const [value, setValue] = useControllableValue<number, [SliderChangeDetails]>({
        get value() { return valueProp; },
        defaultValue,
        onValueChange: (next, details) => onValueChange?.(next, details),
    });
    const size = () => sizeProp ?? (config.size === 'large' ? 's' : 'xs');
    // Mutable instance state: DOM geometry and CSS variables are updated after commit.
    const containerRef = useRef<HTMLDivElement>(null);
    const [dragPointer, setDragPointer] = useState<number | null>(null);
    const scale = () => 10 ** Math.max(getPrecision(step), getPrecision(min), getPrecision(max));
    const unavailable = () => disabled || ariaDisabled === true || ariaDisabled === 'true' || max <= min;
    const boundedValue = () => Math.max(min, Math.min(max, value));
    const percent = () => max > min ? ((boundedValue() - min) / (max - min)) * 100 : 0;
    useLayoutEffect(() => {
        containerRef.current?.style.setProperty('--slider-position', `${percent().toFixed(4)}%`);
    }, () => [percent()]);

    const updateValue = (clientX: number, event: DOMEvent<HTMLDivElement, PointerEvent>) => {
        if (unavailable() || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width <= 0) return;
        let newPercent = (clientX - rect.left) / rect.width;
        if (getComputedStyle(containerRef.current).direction === 'rtl') newPercent = 1 - newPercent;
        newPercent = Math.max(0, Math.min(1, newPercent));
        const factor = scale();
        const intMin = Math.round(min * factor);
        const intMax = Math.round(max * factor);
        const intStep = Math.round(step * factor);
        let intRawValue = Math.round((newPercent * (max - min) + min) * factor);
        if (step > 0) {
            intRawValue = intMin + Math.round((intRawValue - intMin) / intStep) * intStep;
        }
        const intFinalValue = Math.max(intMin, Math.min(intMax, intRawValue));
        const finalValue = intFinalValue / factor;
        if (finalValue !== value) {
            setValue(finalValue, { reason: 'pointer', event });
        }
    };

    const handlePointerDown = (e: DOMEvent<HTMLDivElement, PointerEvent>) => {
        if (unavailable() || e.button !== 0 || dragPointer !== null) return;
        e.preventDefault();
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragPointer(e.pointerId);
        updateValue(e.clientX, e);
    };

    const handlePointerMove = (e: DOMEvent<HTMLDivElement, PointerEvent>) => {
        if (dragPointer === e.pointerId) {
            updateValue(e.clientX, e);
        }
    };

    const handlePointerUp = (e: DOMEvent<HTMLDivElement, PointerEvent>) => {
        if (dragPointer === e.pointerId) {
            setDragPointer(null);
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    const handleWheel = (e: WheelEvent) => {
        if (unavailable() || !isVerticalWheelStep(e)) return;
        e.preventDefault();
        const direction = e.deltaY < 0 ? 1 : -1;
        const factor = scale();
        const intValue = Math.round(value * factor);
        const intStep = Math.round(step * factor);
        const intMin = Math.round(min * factor);
        const intMax = Math.round(max * factor);
        const newIntValue = intValue + direction * intStep;
        const intFinalValue = Math.max(intMin, Math.min(intMax, newIntValue));
        const finalValue = intFinalValue / factor;
        if (finalValue !== value) {
            setValue(finalValue, { reason: 'wheel', event: e });
        }
    };

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        el.addEventListener("wheel", handleWheel, { passive: false });
        return () => {
            el.removeEventListener("wheel", handleWheel);
        };
    }, []);

    return (
        <div
            {...restProps}
            data-slot="slider-root"
            role="slider"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={boundedValue}
            aria-orientation="horizontal"
            aria-disabled={() => unavailable() || undefined}
            tabIndex={() => unavailable() ? -1 : tabIndex ?? 0}
            onKeyDown={event => {
                onKeyDown?.(event);
                if (event.defaultPrevented || unavailable()) return;
                const current = boundedValue();
                const factor = scale();
                const increment = step > 0 ? step : 1;
                const inlineIncrement = getComputedStyle(event.currentTarget).direction === 'rtl' ? -increment : increment;
                const targets: Readonly<Record<string, number>> = {
                    ArrowRight: current + inlineIncrement, ArrowUp: current + increment,
                    ArrowLeft: current - inlineIncrement, ArrowDown: current - increment,
                    Home: min, End: max, PageUp: current + increment * 10, PageDown: current - increment * 10,
                };
                const target = targets[event.key];
                if (target === undefined) return;
                event.preventDefault();
                const next = Math.max(min, Math.min(max, Math.round(target * factor) / factor));
                if (next !== value) setValue(next, { reason: 'keyboard', event });
            }}
            className={() => cx("slider", css`
                position: relative;
                width: 100%;
                user-select: none;
                cursor: pointer;
                touch-action: none;
                display: flex;
                align-items: center;
                min-height: max(${token.rail.interact.height}, calc(${token.thumb.height} + 2 * ${token.rail.gap}));
                overscroll-behavior: contain;
                &:focus-visible {
                    outline: none;
                    [data-slot='slider-handle'] {
                        outline: ${token.root['outline-width-focus']} solid ${token.root['outline-color-focus']};
                        outline-offset: ${token.root['outline-offset-focus']};
                    }
                }
                @media (forced-colors: none) {
                    &[aria-invalid='true']:not([aria-disabled='true']) {
                        [data-slot='slider-track'] { background: ${token.root['color-error']}; }
                        [data-slot='slider-handle'] {
                            background: ${token.thumb['fill-error']};
                            border-color: ${token.root['color-error']};
                            outline-color: ${token.root['color-error']};
                        }
                        [data-slot='slider-halo'] { background-color: ${token.root['color-error']}; }
                    }
                    &[aria-disabled='true'] {
                        [data-slot='slider-track'] { background: ${token.track['fill-disabled']}; }
                        [data-slot='slider-rail'] { background: ${token.rail['fill-disabled']}; }
                        [data-slot='slider-handle'] { background: ${token.thumb['fill-disabled']}; }
                        [data-slot='slider-stop'] { background: ${token.stop['background-color-disabled']}; }
                    }
                }
                &[aria-disabled='true'] { opacity: ${token.root['opacity-disabled']}; cursor: not-allowed; }
                @media (pointer: coarse) { min-height: max(${token.root.touch['min-height']}, calc(${token.thumb.height} + 2 * ${token.rail.gap})); }
                @media (forced-colors: active) {
                    [data-slot='slider-rail'] { background: CanvasText; }
                    [data-slot='slider-track'] { background: Highlight; }
                    [data-slot='slider-handle'] { background: Highlight; border-color: Highlight; box-shadow: none; }
                    [data-slot='slider-halo'] { display: none; }
                    &:focus-visible [data-slot='slider-handle'] { outline-color: Highlight; }
                    &[aria-disabled='true'] {
                        opacity: 1;
                        [data-slot='slider-rail'], [data-slot='slider-track'], [data-slot='slider-handle'], [data-slot='slider-stop'] {
                            background: GrayText;
                            border-color: GrayText;
                        }
                    }
                }
            `, sizeStyles[size()], className)}
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onLostPointerCapture={e => {
                if (e.target === e.currentTarget && dragPointer === e.pointerId) setDragPointer(null);
                onLostPointerCapture?.(e);
            }}
        >
            <div
                data-slot="slider-rail"
                className={css`
                    position: absolute;
                    inset-inline-start: min(100%, calc(var(--slider-position, 0%) + ${token.rail.gap} + ${token.thumb.width} / 2));
                    inset-inline-end: 0;
                    height: ${token.rail.height};
                    border-radius: ${token.rail.inner['border-radius']} ${token.rail['border-radius']} ${token.rail['border-radius']} ${token.rail.inner['border-radius']};
                    &:dir(rtl) { border-radius: ${token.rail['border-radius']} ${token.rail.inner['border-radius']} ${token.rail.inner['border-radius']} ${token.rail['border-radius']}; }
                    background: ${token.rail['fill-inactive']};
                `}
            />

            <div
                data-slot="slider-track"
                className={css`
                    position: absolute;
                    inset-inline-start: 0;
                    height: ${token.rail.height};
                    border-radius: ${token.rail['border-radius']} ${token.rail.inner['border-radius']} ${token.rail.inner['border-radius']} ${token.rail['border-radius']};
                    &:dir(rtl) { border-radius: ${token.rail.inner['border-radius']} ${token.rail['border-radius']} ${token.rail['border-radius']} ${token.rail.inner['border-radius']}; }
                    background: ${token.rail['fill-active']};
                    width: max(0px, calc(var(--slider-position, 0%) - ${token.rail.gap} - ${token.thumb.width} / 2));
                `}
            />

            {() => boundedValue() < max && <span key="stop" aria-hidden="true" data-slot="slider-stop" className={css`
                position: absolute;
                inset-inline-end: 0;
                width: ${token.stop.width};
                height: ${token.stop.width};
                border-radius: ${token.thumb['border-radius']};
                background: ${token.stop['background-color']};
            `} />}
            <div
                data-slot="slider-handle-container"
                className={css`
                    position: absolute;
                    top: 50%;
                    inset-inline-start: var(--slider-position, 0%);
                    transform: translate(-50%, -50%);
                    &:dir(rtl) { transform: translate(50%, -50%); }
                `}
            >
                <div
                    data-slot="slider-halo"
                    data-is-dragging={dragPointer !== null}
                    className={css`
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        border-radius: 50%;
                        background-color: ${token.thumb.halo.fill};
                        opacity: ${token.thumb.halo['opacity-hover']};
                        transition: ${token.thumb.halo.transition};
                        @media (prefers-reduced-motion: reduce) { transition: none; }
                        pointer-events: none;
                        width: 0;
                        height: 0;
                        [data-slot="slider-handle-container"]:hover &,
                        [data-slot="slider-root"]:focus-visible &,
                        &[data-is-dragging="true"] {
                            width: ${token.thumb.halo.width};
                            height: ${token.thumb.halo.width};
                        }
                        [data-slot="slider-root"]:focus-visible & { opacity: ${token.thumb.halo['opacity-focus']}; }
                        &[data-is-dragging="true"] { opacity: ${token.thumb.halo['opacity-dragging']}; }
                        [data-slot="slider-root"][aria-disabled='true'] & { display: none; }
                    `}
                />
                <div
                    data-slot="slider-handle"
                    data-is-dragging={dragPointer !== null}
                    className={() => css`
                        position: relative;
                        box-sizing: border-box;
                        border-radius: ${token.thumb['border-radius']};
                        box-shadow: ${token.thumb["box-shadow"]};
                        transition: ${token.thumb.transition};
                        @media (prefers-reduced-motion: reduce) { transition: none; }
                        transform: scale(1);
                        width: ${token.thumb.width};
                        height: ${token.thumb.height};
                        background: ${token.thumb.fill};
                        border: ${token.thumb['stroke-width']} solid ${token.thumb['stroke-color']};
                        &[data-is-dragging="true"] {
                            width: ${token.thumb['width-active']};
                        }
                    `}
                />
            </div>
        </div>
    )
}

export default Slider;
