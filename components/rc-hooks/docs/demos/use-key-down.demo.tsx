import { useState, useEffect, useRef } from '@crab-dev/aot-dom';
import { useKeyDown } from '../../src/index.js';

export const meta = {
    title: "useKeyDown 键盘按下与松开",
    description: "聚焦下方区域后按键，观察按下和松开事件。用 Tab 可以离开。",
};

export default function Demo() {
    const [keyboard] = useKeyDown();
    const [message, setMessage] = useState('等待按键');
    const zone = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const show = () => {
            const event = keyboard.current;
            if (!event || event.target !== zone.current) return;
            setMessage((event.type === 'keydown' ? '按下 ' : '松开 ') + (event.key === ' ' ? '空格' : event.key));
        };
        window.addEventListener('keydown', show);
        window.addEventListener('keyup', show);
        return () => {
            window.removeEventListener('keydown', show);
            window.removeEventListener('keyup', show);
        };
    }, []);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <div ref={zone} tabIndex={0} role="group" aria-label="键盘测试区"
                style={{ padding: '16px', border: '1px dashed currentColor', borderRadius: '8px' }}>
                在此按键 · <output>{message}</output>
            </div>
        </div>
    );
}
