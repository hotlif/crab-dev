import { useConfig } from '@crab-dev/rc-config-provider';
import { cx } from '@crab-dev/css';
import Button from '@crab-dev/rc-button';
import { bind, useCell, useEffect, type Child, type DOMEvent } from '@crab-dev/aot-dom';
import type { AvatarFit, AvatarProps, AvatarShape, AvatarSize, AvatarVariant } from './types.js';
import { baseStyle, disabledStyle, interactiveStyle, actionStyle, borderedStyle, noBorderStyle, circleStyle, squareStyle, sizeSmallStyle, sizeMiddleStyle, sizeLargeStyle, variantDefaultStyle, variantPrimaryStyle, variantSuccessStyle, variantWarningStyle, variantErrorStyle, forcedFallbackStyle, forcedPrimaryStyle, imageStyle, fitCoverStyle, fitContainStyle, fitFillStyle, fitNoneStyle, fitScaleDownStyle, contentStyle, iconWrapStyle, iconSmallStyle, iconMiddleStyle, iconLargeStyle } from "./avatar.styles.js";
const shapeStyleMap: Record<AvatarShape, string> = {
    circle: circleStyle,
    square: squareStyle,
};

const sizeStyleMap: Record<AvatarSize, string> = {
    small: sizeSmallStyle,
    medium: sizeMiddleStyle,
    large: sizeLargeStyle,
};

const variantStyleMap: Record<AvatarVariant, string> = {
    default: variantDefaultStyle,
    primary: variantPrimaryStyle,
    success: variantSuccessStyle,
    warning: variantWarningStyle,
    error: variantErrorStyle,
};

const fitStyleMap: Record<AvatarFit, string> = {
    cover: fitCoverStyle,
    contain: fitContainStyle,
    fill: fitFillStyle,
    none: fitNoneStyle,
    'scale-down': fitScaleDownStyle,
};

const iconSizeStyleMap: Record<AvatarSize, string> = {
    small: iconSmallStyle,
    medium: iconMiddleStyle,
    large: iconLargeStyle,
};

const hasRenderableNode = (node: Child): boolean => {
    return node !== undefined && node !== null && node !== false;
};

const DefaultAvatarIcon = () => {
    return (
        <svg viewBox="0 0 1024 1024" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M858.5 763.6a374 374 0 0 0-205.6-126.7 218.7 218.7 0 1 0-281.8 0A374 374 0 0 0 165.5 763.6a32 32 0 0 0 53.3 35.5A310 310 0 0 1 512 704a310 310 0 0 1 293.2 95.1 32 32 0 1 0 53.3-35.5ZM384 416a128 128 0 1 1 256 0 128 128 0 0 1-256 0Z" />
        </svg>
    );
};

function Avatar({
    shape = 'circle', size: sizeProp, variant = 'default', src, srcSet, alt, fit = 'cover',
    bordered = false, disabled = false, icon, onError, crossOrigin, loading, referrerPolicy,
    className, style, children, onClick, role, tabIndex, ...restProps
}: AvatarProps): Child {
    const config = useConfig();
    const size = () => sizeProp ?? config.size;
    const [failedSource, setFailedSource] = useCell<string>();
    useEffect(() => {
        if (failedSource() !== src) setFailedSource(undefined);
    });
    const showImage = () => Boolean(src) && src !== failedSource();
    const action = () => onClick !== undefined || role === 'button';
    const iconOnly = () => !showImage() && !hasRenderableNode(children);
    const accessibleName = () => restProps['aria-label'] ?? (!showImage() ? alt : undefined) ?? (iconOnly() ? 'avatar' : undefined);

    function handleImageError(event: DOMEvent<HTMLImageElement>) {
        if (onError?.(event) !== false) setFailedSource(src);
    }
    const image = (
        <img src={src} srcSet={srcSet} alt={alt ?? ''} draggable={false} crossOrigin={crossOrigin}
            loading={loading} referrerPolicy={referrerPolicy} className={cx(imageStyle, fitStyleMap[fit])}
            onError={handleImageError} />
    );
    const label = <span className={contentStyle}>{children}</span>;
    const glyph = (
        <span className={bind(() => {
            const current = size();
            return cx(contentStyle, iconWrapStyle, typeof current !== 'number' && iconSizeStyleMap[current]);
        })} style={bind(() => {
            const current = size();
            return typeof current === 'number' ? { fontSize: `${Math.round(current * 0.45)}px` } : undefined;
        })} aria-hidden="true">
            {hasRenderableNode(icon) ? icon : <DefaultAvatarIcon />}
        </span>
    );

    const avatar = (
        <span
            {...(action() ? {} : restProps)}
            role={bind(() => action() ? undefined : role ?? (iconOnly() ? 'img' : undefined))}
            tabIndex={bind(() => action() ? undefined : tabIndex)}
            aria-label={bind(() => action() ? undefined : accessibleName())}
            aria-disabled={bind(() => !action() && disabled ? 'true' : undefined)}
            data-disabled={bind(() => !action() && disabled ? '' : undefined)}
            className={bind(() => {
                const current = size();
                return cx(
                    baseStyle, disabledStyle, shapeStyleMap[shape],
                    typeof current !== 'number' && sizeStyleMap[current], variantStyleMap[variant],
                    bordered ? borderedStyle : noBorderStyle,
                    tabIndex !== undefined && !action() && interactiveStyle,
                    !showImage() && (variant === 'primary' ? forcedPrimaryStyle : forcedFallbackStyle), className,
                );
            })}
            style={bind(() => {
                const current = size();
                return typeof current === 'number' ? {
                    width: `${current}px`, height: `${current}px`, fontSize: `${Math.round(current * 0.375)}px`, ...style,
                } : style;
            })}
        >
            {() => showImage() ? image : hasRenderableNode(children) ? label : glyph}
        </span>
    );
    const button = (
        <Button {...restProps} type="button" appearance="text" shape={shape === 'circle' ? 'circle' : 'square'}
            role={role} tabIndex={disabled ? -1 : tabIndex} aria-label={bind(() => accessibleName() ?? alt)}
            disabled={disabled} onClick={onClick} className={actionStyle}>
            {avatar}
        </Button>
    );
    return () => action() ? button : avatar;
}

export default Avatar;
