import { useState, useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useSize } from '../../src/index.js';

export const meta = {
    title: "useSize 读取元素尺寸",
    description: "切换预览宽度或缩放窗口，查看内容区的实际宽高。",
};

export default function Demo() {
    const frame = useRef<HTMLDivElement>(null);
    const [wide, setWide] = useState(false);
    const size = useSize(frame);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setWide(!wide)}>{wide ? '缩窄预览' : '加宽预览'}</Button>
            <output>{Math.round(size()?.width ?? 0)} × {Math.round(size()?.height ?? 0)} px</output>
            <div style={{ width: '100%' }}>
                <div ref={frame} style={{ width: wide ? '100%' : '60%', height: '48px', boxSizing: 'border-box',
                    border: '1px dashed currentColor', borderRadius: '8px', display: 'grid', placeItems: 'center' }}>预览区</div>
            </div>
        </div>
    );
}
