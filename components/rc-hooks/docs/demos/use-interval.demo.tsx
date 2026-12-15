import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useInterval } from '../../src/index.js';

export const meta = {
    title: "useInterval 周期刷新",
    description: "开始后每秒更新一次。暂停会停止轮询，继续时保留已有次数。",
};

export default function Demo() {
    const [running, setRunning] = useState(false);
    const [count, setCount] = useState(0);
    useInterval(() => setCount(n => n + 1), () => running ? 1000 : null);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setRunning(!running)}>{running ? '暂停刷新' : '开始刷新'}</Button>
            <Button type="button" size="s" appearance="outlined" onClick={() => setCount(0)}>清零</Button>
            <span>已刷新 {count} 次</span>
        </div>
    );
}
