import { cx } from '@crab-dev/css';
import { bind, mergeProps, useCell, useContext, useLayoutEffect } from '@crab-dev/aot-dom';
// Wake collects the indicator stylesheet through Spin's package entry.
import { SpinIndicator } from '@crab-dev/rc-spin';
import { useConfig } from '@crab-dev/rc-config-provider';
import { createClickHandler } from './activation.js';
import type { ButtonLinkProps, ButtonNativeProps, ButtonProps } from './types.js';
import ButtonGroupContext, { type ButtonGroupContextValue } from './buttonGroupContext.js';
import { inheritedSizeStyles, baseStyle, iconWrapStyle, labelStyle, loadingIndicatorStyle, primaryStyle, dangerStyle, linkStyle, dashedStyle, textStyle, layeredStyle, touchTargetStyle, elevatedStyle, dangerTextStyle, dangerSubtleStyle, dangerSelectedStyle, tonalStyle, dangerTonalStyle, dangerElevatedStyle, outlinedStyle, outlinedSelectedStyle, sizeLargeStyle, sizeMiddleStyle, sizeSmallStyle, sizeExtraLargeStyle, sizeExtraExtraLargeStyle, squareStyle, roundStyle, defaultShapeStyle, selectedFeedbackStyle, tonalSelectedStyle, primaryUnselectedStyle, selectedDisabledStyle, fitContainerStyle, selectedStyle, circleStyle, iconOnlyStyle } from "./button.styles.js";
// Match Material Web's minimum press feedback for keyboard/assistive clicks.
const minimumPressMs = 225;

const appearanceStyleMap = {
    primary: primaryStyle,
    elevated: elevatedStyle,
    danger:  dangerStyle,
    link:    linkStyle,
    dashed:  dashedStyle,
    text:    textStyle,
    subtle:  outlinedStyle,
    tonal: tonalStyle,
    outlined: outlinedStyle,
} as const;

const sizeStyleMap = {

    xs: sizeSmallStyle,
    s: sizeMiddleStyle,
    m: sizeLargeStyle,
    l: sizeExtraLargeStyle,
    xl: sizeExtraExtraLargeStyle,
} as const;

function resolveVisual(props: ButtonProps, groupCtx: ButtonGroupContextValue, config: ReturnType<typeof useConfig>) {
    const { icon, iconAfter, loading, appearance, danger, shouldFitContainer, className, children, size, shape, isSelected } = props;
    const resolvedAppearance = appearance ?? groupCtx.appearance ?? 'outlined';
    const resolvedDanger = resolvedAppearance === 'danger' || (danger ?? groupCtx.danger ?? false);
    const dangerAppearanceStyle = resolvedAppearance === 'primary' || resolvedAppearance === 'danger'
        ? dangerStyle
        : resolvedAppearance === 'tonal' ? dangerTonalStyle
            : resolvedAppearance === 'elevated' ? dangerElevatedStyle
                : resolvedAppearance === 'text' || resolvedAppearance === 'link' ? dangerTextStyle : dangerSubtleStyle;
    const explicitSize = size ?? groupCtx.size;
    const inheritedDesktopSize = explicitSize === undefined;
    const resolvedSize = explicitSize ?? 's';
    const unselectedPrimary = !resolvedDanger && resolvedAppearance === 'primary' && isSelected === false;
    const iconOnly = children == null && (icon != null || iconAfter != null || loading);

    const appearanceClassName = cx(
        unselectedPrimary ? primaryUnselectedStyle : resolvedDanger && resolvedAppearance === 'primary' ? dangerStyle : appearanceStyleMap[resolvedAppearance],
        resolvedDanger ? dangerAppearanceStyle : null,
        resolvedAppearance === 'tonal' || unselectedPrimary ? layeredStyle : null,
        !resolvedDanger && resolvedAppearance === 'tonal' && isSelected ? tonalSelectedStyle : null,
        shape === undefined ? defaultShapeStyle : shape === 'square' ? squareStyle : shape === 'round' ? roundStyle : null,
        shape === 'circle' ? circleStyle : null,
        isSelected && resolvedAppearance !== 'tonal' ? (resolvedAppearance === 'outlined' || resolvedAppearance === 'subtle') && !resolvedDanger ? outlinedSelectedStyle : selectedStyle : null,
        isSelected && resolvedDanger ? dangerSelectedStyle : null,
        (isSelected && resolvedAppearance !== 'tonal') || (resolvedDanger && resolvedAppearance === 'elevated') ? selectedFeedbackStyle : null,
        isSelected && resolvedAppearance !== 'text' && resolvedAppearance !== 'link' ? selectedDisabledStyle : null,
    );
    const buttonClassName = cx(
        baseStyle,
        sizeStyleMap[resolvedSize],
        inheritedDesktopSize ? inheritedSizeStyles[config.size] : null,
        appearanceClassName,
        iconOnly ? iconOnlyStyle : null,
        shouldFitContainer ? fitContainerStyle : null,
        className,
    );

    return { buttonClassName, resolvedDanger };
}

function nativeAttributes<P extends ButtonProps>(props: P) {
    const {
        icon: _icon, iconAfter: _after, loading: _loading, loadingIcon: _spinner, appearance: _appearance,
        danger: _danger, shouldFitContainer: _fit, className: _class, children: _children, size: _size,
        shape: _shape, isSelected: _selected, disabled: _disabled, onClick: _click, onClickCapture: _capture,
        ...native
    } = props;
    return native;
}

function Button(props: ButtonProps) {
    const group = useContext(ButtonGroupContext);
    const config = useConfig();
    const visual = bind(() => resolveVisual(props, group, config), () => [
        props.icon, props.iconAfter, props.loading, props.appearance, props.danger, props.shouldFitContainer,
        props.className, props.children, props.size, props.shape, props.isSelected,
        group.appearance, group.danger, group.size, group.variant, config.size,
    ]);
    const inactive = () => Boolean(props.disabled || props.loading);
    const [pressFeedback, setPressFeedback] = useCell(false);
    let feedbackTimeout: ReturnType<typeof setTimeout> | undefined;

    useLayoutEffect(() => {
        if (inactive()) setPressFeedback(false);
        return () => clearTimeout(feedbackTimeout);
    }, () => [inactive()]);

    const showPressFeedback = () => {
        clearTimeout(feedbackTimeout);
        setPressFeedback(true);
        feedbackTimeout = setTimeout(() => setPressFeedback(false), minimumPressMs);
    };

    // Keep the label and both icon slots in flow. Only the busy indicator overlays them.
    const content = (
        <>
            <span aria-hidden="true" data-button-part="touch-target" className={touchTargetStyle} />
            {bind(() => props.loading && <span data-button-part="progress" aria-hidden="true"
                className={props.loadingIcon ? iconWrapStyle : loadingIndicatorStyle}>
                {props.loadingIcon ?? <SpinIndicator />}
            </span>, () => [props.loading, props.loadingIcon])}
            {bind(() => props.icon && <span aria-hidden="true" className={iconWrapStyle}>{props.icon}</span>, () => [props.icon])}
            {bind(() => props.children != null && <span className={labelStyle}>{props.children}</span>, () => [props.children != null])}
            {bind(() => props.iconAfter && <span aria-hidden="true" className={iconWrapStyle}>{props.iconAfter}</span>, () => [props.iconAfter])}
        </>
    );

    const makeClickHandler = createClickHandler(inactive, showPressFeedback);

    const common = {
        'aria-busy': bind(() => props.loading ?? false),
        'aria-disabled': bind(inactive),
        'data-is-loading': bind(() => props.loading && !props.disabled ? 'true' : null),
        'data-press-feedback': bind(() => pressFeedback() && !inactive() ? '' : undefined),
        'data-tone': bind(() => visual().resolvedDanger ? 'danger' : undefined),
        className: bind(() => visual().buttonClassName),
    };

    // Only a change of native element kind replaces the root and its ref.
    return <>{bind(() => {
        if (props.href !== undefined) {
            const link = props;
            const native = mergeProps(() => nativeAttributes<ButtonLinkProps>(link));
            return <a {...native} {...common}
                href={bind(() => link.disabled ? undefined : link.href)}
                role={bind(() => link.role ?? (link.disabled ? 'link' : undefined))}
                tabIndex={bind(() => link.disabled ? -1 : link.tabIndex)}
                onClick={makeClickHandler(() => link.onClick, true)}
                onClickCapture={makeClickHandler(() => link.onClickCapture)}
                onAuxClickCapture={makeClickHandler(() => link.onAuxClickCapture)}
            >{content}</a>;
        }
        const button = props;
        const native = mergeProps(() => nativeAttributes<ButtonNativeProps>(button));
        return <button {...native} {...common}
            aria-pressed={bind(() => button['aria-pressed'] ?? (
                !button.role || button.role === 'button' ? button.isSelected : undefined
            ))}
            disabled={bind(() => button.disabled)}
            onClick={makeClickHandler(() => button.onClick, true)}
            onClickCapture={makeClickHandler(() => button.onClickCapture)}
        >{content}</button>;
    }, () => [props.href !== undefined])}</>;
}

export default Button;
