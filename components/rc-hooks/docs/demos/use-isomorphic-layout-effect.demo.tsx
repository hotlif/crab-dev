import { useState, useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useIsomorphicLayoutEffect } from '../../src/index.js';

export const meta = {
    title: "useIsomorphicLayoutEffect 提交后测量布局",
    description: "切换标签文字，在浏览器绘制前读取更新后的元素宽度。",
};

export default function Demo() {
    const label = useRef<HTMLSpanElement>(null);
    const [full, setFull] = useState(false);
    const [width, setWidth] = useState(0);
    useIsomorphicLayoutEffect(() => {
        setWidth(label.current?.offsetWidth ?? 0);
    }, () => [full]);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setFull(!full)}>切换标签</Button>
            <span ref={label}>{full ? '等待仓库确认发货' : '待确认'}</span>
            <output>{width} px</output>
        </div>
    );
}
