import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useCountdown } from '../../src/index.js';

export const meta = {
    title: "useCountdown 可暂停的倒计时",
    description: "启动五秒计时，暂停时读取剩余时间。继续会沿用剩余时间，重置会回到五秒。",
};

export default function Demo() {
    const [phase, setPhase] = useState('待开始');
    const [key, setKey] = useState(0);
    const remaining = useCountdown(5000, () => phase !== '计时中', () => setPhase('已结束'), () => key);
    const reset = () => {
        setPhase('待开始');
        setKey(key + 1);
    };

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" disabled={phase === '已结束'} onClick={() => setPhase(phase === '计时中' ? '已暂停' : '计时中')}>
                {phase === '计时中' ? '暂停' : phase === '已暂停' ? '继续' : '开始'}
            </Button>
            <Button type="button" size="s" appearance="outlined" onClick={reset}>重置</Button>
            <output>{phase}{phase === '已暂停' ? ' · 剩余 ' + remaining() + ' ms' : ''}</output>
        </div>
    );
}
