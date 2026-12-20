import { bind, mergeProps } from '@crab-dev/aot-dom';
import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import { cx } from '@crab-dev/css';
import {
    rootStyle, lineStyle, circleStyle, smallStyle, mediumStyle, largeStyle, barStyle, fillStyle,
    ringStyle, arcStyle, stepsLineStyle, stepsCircleStyle, textStyle, centeredStyle,
} from './progress.styles.js';
import type { ProgressProps } from './types.js';

// The SVG still needs intrinsic dimensions and paint while the stylesheet loads.
const sizes = {
    small: { className: smallStyle, diameter: 64 },
    medium: { className: mediumStyle, diameter: 96 },
    large: { className: largeStyle, diameter: 136 },
};

/** 显示工作量的完成比例。没有有效数值时只提示任务正在进行。 */
export default function Progress(props: ProgressProps) {
    const config = useConfig();
    const locale = useLocale();
    const size = () => sizes[props.size ?? config.size];
    const circle = () => props.variant === 'circle';
    const maximum = () => {
        const max = props.max;
        return max !== undefined && Number.isFinite(max) && max > 0 ? max : 100;
    };
    const current = () => {
        const value = props.value;
        return value !== undefined && Number.isFinite(value) ? Math.min(maximum(), Math.max(0, value)) : undefined;
    };
    const ratio = () => (current() ?? 0) / maximum();
    const steps = () => {
        const count = props.steps;
        return count !== undefined && Number.isSafeInteger(count) && count > 1 ? count : undefined;
    };
    const formatted = () => props.format?.(current(), maximum());
    const text = () => {
        if (props.format) return formatted();
        if (current() === undefined) return '';
        return ratio() === 1 ? '100%' : Math.min(99, Math.round(ratio() * 100)) + '%';
    };
    const native = mergeProps(() => {
        const {
            label: _label, value: _value, max: _max, status: _status, steps: _steps,
            variant: _variant, size: _size, showText: _show, format: _format, className: _class,
            'aria-label': _ariaLabel, 'aria-labelledby': _labelledBy, ...attributes
        } = props;
        return attributes;
    });
    const visible = () => props.showText !== false && (current() !== undefined || props.format !== undefined);

    return (
        <div {...native}
            className={bind(() => cx(rootStyle, size().className,
                circle() ? circleStyle : lineStyle, props.className))}
            data-status={bind(() => props.status ?? 'normal')}
            data-indeterminate={bind(() => current() === undefined ? 'true' : undefined)}
            role="progressbar"
            aria-label={bind(() => props['aria-labelledby']?.trim() ? undefined
                : props['aria-label']?.trim() || props.label?.trim() || locale.messages.common.loading)}
            aria-labelledby={bind(() => props['aria-labelledby']?.trim() || undefined)}
            aria-valuemin={0}
            aria-valuemax={bind(maximum)}
            aria-valuenow={bind(current)}
            aria-valuetext={bind(formatted)}
        >
            {bind(() => circle() ? (
                <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100"
                    width={bind(() => size().diameter)} height={bind(() => size().diameter)}
                    fill="none" stroke="currentColor" stroke-width="7"
                    className={bind(() => cx(ringStyle, !!steps() && stepsCircleStyle))}
                    style={bind(() => ({ '--progress-steps': steps() }))}>
                    <circle cx="50" cy="50" r="46" stroke-opacity="0.2" />
                    <circle className={arcStyle} cx="50" cy="50" r="46" pathLength="100"
                        stroke-dasharray="100" transform="rotate(-90 50 50)"
                        stroke-dashoffset={bind(() => current() === undefined ? 72 : 100 - ratio() * 100)} />
                </svg>
            ) : (
                <span aria-hidden="true" className={bind(() => cx(barStyle, !!steps() && stepsLineStyle))}
                    style={bind(() => ({ '--progress-steps': steps() }))}>
                    <span className={fillStyle} style={bind(() => ({
                        inlineSize: current() === undefined ? undefined : ratio() * 100 + '%',
                    }))} />
                </span>
            ), () => [circle()])}
            {bind(() => visible() && (
                <span aria-hidden="true" className={bind(() => cx(textStyle, circle() && !props.format && centeredStyle))}>
                    {text}
                </span>
            ), () => [visible()])}
        </div>
    );
}
