import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { usePresence } from '../../src/index.js';

export const meta = {
    title: "usePresence 等待退场完成",
    description: "隐藏通知后立即重新显示，观察旧退场任务取消。完整退场后才卸载节点。",
};

export default function Demo() {
    const [open, setOpen] = useState(true);
    const [exits, setExits] = useState(0);
    const presence = usePresence(() => open, () => setExits(n => n + 1));

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setOpen(!open)}>{open ? '隐藏通知' : '显示通知'}</Button>
            <output>完成退场 {exits} 次</output>
            <style>{`
                .hooks-presence-note { opacity: 1; transition: opacity 400ms ease-out; }
                .hooks-presence-note[data-state="closed"] { opacity: 0; }
                @starting-style { .hooks-presence-note { opacity: 0; } }
                @media (prefers-reduced-motion: reduce) { .hooks-presence-note { transition: none; } }
            `}</style>
            {presence.present && <div ref={presence.ref} className="hooks-presence-note" data-state={presence.state}>草稿已保存</div>}
        </div>
    );
}
