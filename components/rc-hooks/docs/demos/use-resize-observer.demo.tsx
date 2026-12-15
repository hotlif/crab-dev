import { useState, useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useResizeObserver } from '../../src/index.js';

export const meta = {
    title: "useResizeObserver 观察尺寸变化",
    description: "切换容器宽度，查看浏览器报告的内容宽度和通知次数。",
};

export default function Demo() {
    const frame = useRef<HTMLDivElement>(null);
    const [wide, setWide] = useState(false);
    const [report, setReport] = useState({ count: 0, width: 0 });
    useResizeObserver(frame, entry => {
        const width = Math.round(entry.contentRect.width);
        setReport(last => ({ count: last.count + 1, width }));
    });

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setWide(!wide)}>{wide ? '缩窄预览' : '加宽预览'}</Button>
            <output>收到 {report.count} 次通知 · {report.width} px</output>
            <div style={{ width: '100%' }}>
                <div ref={frame} style={{ width: wide ? '100%' : '60%', height: '48px', boxSizing: 'border-box',
                    border: '1px dashed currentColor', borderRadius: '8px', display: 'grid', placeItems: 'center' }}>预览区</div>
            </div>
        </div>
    );
}
