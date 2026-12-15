import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { usePrevious } from '../../src/index.js';

export const meta = {
    title: "usePrevious 比较前后两次选择",
    description: "切换配送方式，同时查看当前值和上一次提交的值。",
};

export default function Demo() {
    const [mode, setMode] = useState('快递');
    const previous = usePrevious(() => mode);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setMode(mode === '快递' ? '自提' : '快递')}>切换方式</Button>
            <output>上次 {previous() ?? '暂无'} · 当前 {mode}</output>
        </div>
    );
}
