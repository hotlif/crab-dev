import { useRef, useCell, useLayoutEffect } from "@crab-dev/aot-dom";
import { css, cx } from "@crab-dev/css";
import { useResizeObserver } from "@crab-dev/rc-hooks";

import type { AutoSizerProps, Size } from "./types.js";

/** 撑满父容器，子内容超出时隐藏，避免尺寸测量被子内容反向撑大 */
const containerStyle = css`
    width: 100%;
    height: 100%;
    overflow: hidden;
`;

/**
 * AutoSizer 自动测量容器宽高，并将 { width, height } 通过渲染函数传入子组件。
 *
 * 基于 rc-hooks 的 useResizeObserver 实现，仅在尺寸真正变化时更新子内容。
 * 常与 Virtual 虚拟滚动组件配合使用，将外部容器尺寸传入 viewportWidth / viewportHeight。
 */
const AutoSizer = ({
    children,
    defaultWidth = 0,
    defaultHeight = 0,
    onResize,
    disableHeight = false,
    disableWidth = false,
    className,
    style,
    ...rest
}: AutoSizerProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const [size, setSize] = useCell<Size>({
        width: defaultWidth,
        height: defaultHeight,
    });

    // 配置变化不会触发 ResizeObserver。禁用期间也记录两轴，以便恢复最新测量值（包括 0）。
    let measuredWidth: number | undefined;
    let measuredHeight: number | undefined;
    const commitSize = () => {
        const width = disableWidth ? defaultWidth : measuredWidth ?? defaultWidth;
        const height = disableHeight ? defaultHeight : measuredHeight ?? defaultHeight;
        const committed = size();
        if (width === committed.width && height === committed.height) return;

        const next = { width, height };
        setSize(next);
        onResize?.(next);
    };

    useResizeObserver(containerRef, ({ contentRect }) => {
        measuredWidth = Math.round(contentRect.width);
        measuredHeight = Math.round(contentRect.height);
        commitSize();
    });
    useLayoutEffect(commitSize, () => [disableWidth, disableHeight, defaultWidth, defaultHeight]);

    return (
        <div
            ref={containerRef}
            className={cx(containerStyle, className)}
            style={style}
            {...rest}
        >
            {children(size())}
        </div>
    );
};

export default AutoSizer;
