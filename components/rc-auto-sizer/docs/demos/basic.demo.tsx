export const meta = {
    title: "基础用法",
    description: "AutoSizer 自动感知容器尺寸，将 width 和 height 传入子渲染函数。拖拽窗口边缘或改变面板大小时，子内容会随之更新。",
};
import AutoSizer from "../../src/index.js";
import { css } from "@crab-dev/css";

const wrapperStyle = css`
    box-sizing: border-box;
    width: 100%;
    height: 180px;
    border: 1px dashed var(--token-semantic-color-border-default, currentColor);
    border-radius: var(--token-semantic-shape-control, 8px);
    overflow: hidden;
`;

const contentStyle = css`
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--token-semantic-color-surface-low, transparent);
    font-size: 14px;
    color: var(--token-semantic-color-text-primary, inherit);
    font-variant-numeric: tabular-nums;
`;

export default function BasicDemo() {
    return (
        <div className={wrapperStyle}>
            <AutoSizer>
                {({ width, height }) => (
                    <div
                        className={contentStyle}
                        style={{ width: `${width}px`, height: `${height}px` }}
                    >
                        {`容器尺寸：${width} × ${height} px`}
                    </div>
                )}
            </AutoSizer>
        </div>
    );
}
