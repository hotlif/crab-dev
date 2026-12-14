import { css, cx } from "@crab-dev/css";
import { isMountable, memo, type Child, type Component, type HTMLAttributes } from "@crab-dev/aot-dom";

// 固定列、占位元素与滚动列共同组成一层 keyed 列表。
function collectCells(value: Child, output: Child[]) {
    if (Array.isArray(value)) {
        for (const cell of value) collectCells(cell, output);
    } else if (typeof value === 'function' && !isMountable(value)) {
        collectCells(value(), output);
    } else if (value != null && typeof value !== 'boolean') output.push(value);
}

interface BodyRowProps extends HTMLAttributes<HTMLDivElement> {
    /** 同一轮 Table render 内保持稳定；提供后允许跳过虚拟滚动造成的重复 children 构造。 */
    renderVersion?: object
    /** 行列虚拟窗口改变时强制更新 children。 */
    virtualWindowKey?: string
}

const BodyRow: Component<BodyRowProps> = ({
    className,
    children,
    renderVersion: _renderVersion,
    virtualWindowKey: _virtualWindowKey,
    ...restProps
}) => {
    const cells = () => {
        const output: Child[] = [];
        collectCells(children, output);
        return output;
    };
    return (
        <div
            className={cx(css`
                white-space: nowrap;
                box-sizing: border-box;
            `, className)}
            {...restProps}
        >
            {cells}
        </div>
    )
}

export default memo(BodyRow, (previous, next) => previous.renderVersion !== undefined
    && previous.renderVersion === next.renderVersion
    && previous.virtualWindowKey === next.virtualWindowKey);
