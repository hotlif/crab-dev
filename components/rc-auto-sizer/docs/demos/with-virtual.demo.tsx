export const meta = {
    title: "配合虚拟滚动",
    description: "调整窗口，观察可以传给 Virtual 的 viewportWidth 和 viewportHeight。",
};
import AutoSizer from "../../src/index.js";
import { css } from "@crab-dev/css";

const wrapperStyle = css`
    box-sizing: border-box;
    width: 100%;
    height: 400px;
    border: 1px solid var(--token-semantic-color-border-subtle, currentColor);
    border-radius: var(--token-semantic-shape-control, 8px);
    overflow: hidden;
`;

const placeholderStyle = css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background-color: var(--token-semantic-color-surface-low, transparent);
    font-size: 13px;
    color: var(--token-semantic-color-text-secondary, inherit);
`;

const badgeStyle = css`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 12px;
    background-color: var(--token-semantic-color-selection-background, transparent);
    color: var(--token-semantic-color-selection-foreground, inherit);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
`;

export default function WithVirtualDemo() {
    return (
        <div className={wrapperStyle}>
            <AutoSizer>
                {({ width, height }) => (
                    <div
                        className={placeholderStyle}
                        style={{ width: `${width}px`, height: `${height}px` }}
                    >
                        <span>可传给虚拟列表的视口尺寸</span>
                        <div>
                            <span className={badgeStyle}>viewportWidth: {width}px</span>
                            {" "}
                            <span className={badgeStyle}>viewportHeight: {height}px</span>
                        </div>
                    </div>
                )}
            </AutoSizer>
        </div>
    );
}
