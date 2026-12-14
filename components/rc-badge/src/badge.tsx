import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import { cx } from '@crab-dev/css';
import { bind, type CSSProperties, type Child } from '@crab-dev/aot-dom';
import { vars } from './token.js';
import type { BadgePresetColor, BadgeProps } from './types.js';
import { statusWrapStyle, wrapperStyle, standaloneStyle, indicatorPositionedStyle, countBaseStyle, countBorderStyle, countSizeDefaultStyle, countSizeSmallStyle, dotBaseStyle, dotSizeDefaultStyle, dotSizeSmallStyle, dotBorderStyle, forcedColorStyle, colorDefaultStyle, colorProcessingStyle, colorSuccessStyle, colorWarningStyle, colorErrorStyle, countColorDefaultStyle, customCountColorStyle, countColorProcessingStyle, countColorSuccessStyle, countColorWarningStyle, countColorErrorStyle, processingDotStyle, statusTextStyle, numericCountStyle } from "./badge.styles.js";
const PRESET_COLOR_MAP: Record<BadgePresetColor, string> = {
    default: colorDefaultStyle,
    processing: colorProcessingStyle,
    success: colorSuccessStyle,
    warning: colorWarningStyle,
    error: colorErrorStyle,
};

const PRESET_COUNT_COLOR_MAP: Record<BadgePresetColor, string> = {
    default: countColorDefaultStyle,
    processing: countColorProcessingStyle,
    success: countColorSuccessStyle,
    warning: countColorWarningStyle,
    error: countColorErrorStyle,
};

const isPresetColor = (value: string): value is BadgePresetColor => value in PRESET_COLOR_MAP;

// ═══════════════════════════════════════════════════════════════════════════
// 组件实现
// ═══════════════════════════════════════════════════════════════════════════

const DEFAULT_OVERFLOW_COUNT = 99;

const formatCount = (count: number | Child, overflowCount: number): Child => {
    if (typeof count !== 'number') return count;
    if (count > overflowCount) return `${overflowCount}+`;
    return count;
};

function Badge({
    count, overflowCount = DEFAULT_OVERFLOW_COUNT, showZero = false, dot = false,
    status, text, color, size, offset, title, className, style, children,
    indicatorClassName, indicatorStyle, ...restProps
}: BadgeProps): Child {
    const config = useConfig();
    const locale = useLocale();
    const small = () => size === "small" || (size === undefined && config.size === "small");
    const wrapped = () => children !== undefined && children !== null && children !== false;
    const visible = () => dot || (count != null && count !== false && (count !== 0 || showZero));
    const customColor = () => color !== undefined && !isPresetColor(color) ? color : undefined;
    const statusContent = (
        <span {...restProps} className={cx(statusWrapStyle, className)} style={style}>
            <span
                className={bind(() => cx(dotBaseStyle, small() ? dotSizeSmallStyle : dotSizeDefaultStyle,
                    !customColor() && PRESET_COLOR_MAP[color && isPresetColor(color) ? color : status ?? 'default'],
                    status === 'processing' && processingDotStyle, forcedColorStyle))}
                style={bind(() => ({ backgroundColor: customColor() }))}
                aria-hidden="true"
            />
            {text != null && text !== false && <span className={statusTextStyle}>{text}</span>}
        </span>
    );

    const indicatorClasses = bind(() => cx(
        dot ? dotBaseStyle : countBaseStyle,
        dot ? (small() ? dotSizeSmallStyle : dotSizeDefaultStyle) : (small() ? countSizeSmallStyle : countSizeDefaultStyle),
        !dot && customColor() && customCountColorStyle,
        color !== undefined && isPresetColor(color) && (dot ? PRESET_COLOR_MAP[color] : PRESET_COUNT_COLOR_MAP[color]),
        wrapped() && (dot ? dotBorderStyle : countBorderStyle),
        wrapped() && indicatorPositionedStyle,
        forcedColorStyle,
        indicatorClassName,
    ));
    const indicatorStyles = bind((): CSSProperties => {
        // The anchor follows native direction. Offsets stay physical on both axes.
        const positioned = wrapped() ? offset : undefined;
        return {
            backgroundColor: dot ? customColor() : undefined,
            [vars['count.background-color']]: dot ? undefined : customColor(),
            ...(positioned && {
                [vars['indicator.offset.left']]: typeof positioned[0] === 'number' ? `${positioned[0]}px` : positioned[0],
                [vars['indicator.offset.top']]: typeof positioned[1] === 'number' ? `${positioned[1]}px` : positioned[1],
            }),
            ...indicatorStyle,
        };
    });
    const numeric = <bdi dir="ltr" className={numericCountStyle}>{() => formatCount(count, overflowCount)}</bdi>;
    const indicator = (
        <span
            className={indicatorClasses} style={indicatorStyles} role="status"
            title={bind(() => dot ? undefined : title ?? (typeof count === 'number' ? String(count) : undefined))}
            aria-label={bind(() => title ?? (dot ? (typeof text === 'string' ? text : locale.messages.badge.dotLabel)
                : typeof count === 'number' ? String(count) : undefined))}
        >
            {() => dot ? null : typeof count === 'number' ? numeric : count}
        </span>
    );
    const anchor = (
        <span {...restProps} className={bind(() => cx(wrapped() ? wrapperStyle : standaloneStyle, className))} style={style}>
            {children}
            {() => visible() ? indicator : null}
        </span>
    );
    return () => !wrapped() && status !== undefined ? statusContent : wrapped() || visible() ? anchor : null;
}

export default Badge;
