import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useTimeout } from '../../src/index.js';

export const meta = {
    title: "useTimeout 延时提醒",
    description: "开始后等待两秒，或在到期前取消。取消后可重新开始。",
};

export default function Demo() {
    const [status, setStatus] = useState('待开始');
    const running = () => status === '等待中';
    useTimeout(() => setStatus('提醒已触发'), () => running() ? 2000 : null);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setStatus(running() ? '已取消' : '等待中')}>{running() ? '取消提醒' : '两秒后提醒'}</Button>
            <output>{status}</output>
        </div>
    );
}
