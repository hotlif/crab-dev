import { useState, useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useAnimatedRows } from '../../src/index.js';

export const meta = {
    title: "useAnimatedRows 列表增删动画",
    description: "展开或收起任务清单，观察行高变化。退出中的行会保留到动画结束。",
};

export default function Demo() {
    const root = useRef<HTMLDivElement>(null);
    const [expanded, setExpanded] = useState(false);
    const tasks = ['准备素材', '校对内容', '发布预览'];
    const rows = useAnimatedRows(() => expanded ? tasks : tasks.slice(0, 1), {
        keyFor: task => task,
        sizeFor: () => 36,
        get trigger() { return String(expanded); },
        rootRef: root,
        motionProperty: '--hooks-row-motion',
    });

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? '收起任务' : '展开任务'}</Button>
            <div ref={root} style={{ '--hooks-row-motion': '360ms ease-out', width: '100%' }}>
                {() => rows().map(row => (
                    <div key={row.key} aria-hidden={row.exiting} style={{ height: row.size + 'px', overflow: 'hidden', lineHeight: '36px' }}>
                        {row.item}
                    </div>
                ))}
            </div>
        </div>
    );
}
