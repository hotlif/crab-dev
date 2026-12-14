import { useRef } from '@crab-dev/aot-dom';
import { useDragResize, useSize } from '../../src/index.js';

export const meta = {
    title: "useDragResize 拖拽调整尺寸",
    description: "拖动分隔条，或聚焦后用左右方向键调整宽度。Home 和 End 可快速移到边界，Enter 恢复初始宽度。",
};

const UseDragResizeDemo = () => {
    const frame = useRef<HTMLDivElement>(null);
    const size = useSize(frame);
    const max = () => Math.max(0, Math.min(320, (size()?.width ?? 440) - 120));
    const min = () => Math.min(100, Math.round(max() * 0.6));
    const pane = useDragResize({
        defaultSize: 180,
        get min() { return min(); },
        get max() { return max(); },
        edge: 'end',
    });

    return (
        <div ref={frame} className="crab-hooks-drag-resize">
            <div
                className="crab-hooks-drag-resize__pane crab-hooks-drag-resize__resizable"
                data-dragging={pane.dragging}
                style={{ width: pane.size + "px" }}
            >
                {Math.round(pane.size)}px
            </div>
            <div
                {...pane.handleProps}
                className="crab-hooks-drag-resize__handle"
                role="separator"
                tabIndex={0}
                aria-label="调整目录宽度"
                aria-orientation="vertical"
                aria-valuenow={Math.round(pane.size)}
                aria-valuemin={min()}
                aria-valuemax={Math.round(max())}
                title="拖动或使用左右方向键调整，双击复位"
                onDoubleClick={pane.reset}
                onKeyDown={event => {
                    switch (event.key) {
                        case "ArrowLeft": pane.setSize(pane.size - 12); break;
                        case "ArrowRight": pane.setSize(pane.size + 12); break;
                        case "Home": pane.setSize(min()); break;
                        case "End": pane.setSize(max()); break;
                        case "Enter": pane.reset(); break;
                        default: return;
                    }
                    event.preventDefault();
                }}
            />
            <div className="crab-hooks-drag-resize__pane crab-hooks-drag-resize__remainder">内容区</div>
        </div>
    );
};

export default UseDragResizeDemo;
