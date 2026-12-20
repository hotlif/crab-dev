import { useConfig } from '@crab-dev/rc-config-provider';
import { bind, type Child, type CSSProperties } from "@crab-dev/aot-dom";
import { cx } from "@crab-dev/css";
import type { SkeletonAnimation, SkeletonProps, SkeletonSize, SkeletonVariant } from "./types.js";
import { baseStyle, groupStyle, variantTextStyle, variantRectStyle, variantCircleStyle, variantButtonStyle, variantAvatarStyle, variantImageStyle, sizeSmallTextStyle, sizeMediumTextStyle, sizeLargeTextStyle, lastTextRowStyle, roundStyle, pulseStyle, waveStyle, staticStyle, forcedColorStyle } from "./skeleton.styles.js";
/* ────────────────────────────────── 辅助 ────────────────────────────────── */

const toCssLength = (value: number | string | undefined): string | undefined => {
    if (value === undefined) return undefined;
    return typeof value === "number" ? `${value}px` : value;
};

const getVariantStyle = (variant: SkeletonVariant): string => {
    if (variant === "rect") return variantRectStyle;
    if (variant === "circle") return variantCircleStyle;
    if (variant === "button") return variantButtonStyle;
    if (variant === "avatar") return variantAvatarStyle;
    if (variant === "image") return variantImageStyle;
    return variantTextStyle;
};

const getTextSizeStyle = (size: SkeletonSize): string => {
    if (size === "small") return sizeSmallTextStyle;
    if (size === "large") return sizeLargeTextStyle;
    return sizeMediumTextStyle;
};

const getAnimationStyle = (active: boolean, animation: SkeletonAnimation): string => {
    if (!active) return staticStyle;
    if (animation === "wave") return waveStyle;
    return pulseStyle;
};

/* ────────────────────────────────── 组件 ────────────────────────────────── */

/**
 * 骨架屏：在异步内容加载时提供占位节奏，降低用户感知等待时间。
 *
 * - `variant` 决定形状（text / rect / circle / button / avatar / image）
 * - `animation` 决定动效（pulse 透明度脉动 / wave 渐变扫过）
 * - `loading=false` 时渲染真实 `children`
 */
function Skeleton({
    variant = "text", size, width, height, rows = 1, round = false, active = true,
    animation = "pulse", loading = true, className, style, children, ...restProps
}: SkeletonProps): Child {
    const config = useConfig();
    const dimensions = bind((): CSSProperties => {
        const w = toCssLength(width);
        const h = toCssLength(height);
        // Let aspect-ratio resolve the missing axis of a circular placeholder.
        const circular = variant === "circle" || variant === "avatar";
        return {
            "--rc-skeleton-w": w ?? (circular && h !== undefined ? "auto" : undefined),
            "--rc-skeleton-h": h ?? (circular && w !== undefined ? "auto" : undefined),
            ...style,
        };
    });
    const text = (
        <div className={cx(groupStyle, className)} role="status" aria-live="polite" aria-busy="true" {...restProps}>
            {() => {
                const length = Number.isFinite(rows) ? Math.max(1, Math.floor(rows)) : 1;
                return Array.from({ length }, (_, index) => (
                    <span key={index}
                        className={cx(baseStyle, variantTextStyle, getTextSizeStyle(size ?? config.size),
                            round && roundStyle, getAnimationStyle(active, animation),
                            index === length - 1 && length > 1 && lastTextRowStyle, forcedColorStyle)}
                        style={dimensions} aria-hidden="true"
                    />
                ));
            }}
        </div>
    );
    const block = (
        <span className={cx(baseStyle, getVariantStyle(variant), round && roundStyle,
            getAnimationStyle(active, animation), forcedColorStyle, className)}
            style={dimensions} role="status" aria-live="polite"
            aria-busy="true" aria-hidden="true" {...restProps}
        />
    );
    return () => !loading ? children : variant === "text" ? text : block;
}

export default Skeleton;

export type { SkeletonAnimation, SkeletonProps, SkeletonSize, SkeletonVariant };
