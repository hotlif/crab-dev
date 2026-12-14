import { useRef, useCell } from "@crab-dev/aot-dom";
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

    useResizeObserver(containerRef, (entry) => {
        const { width, height } = entry.contentRect;

        const newSize: Size = {
            width: disableWidth ? defaultWidth : Math.round(width),
            height: disableHeight ? defaultHeight : Math.round(height),
        };

        const committed = size();
        if (newSize.width === committed.width && newSize.height === committed.height) {
            return;
        }

        setSize(newSize);
        onResize?.(newSize);
    });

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
