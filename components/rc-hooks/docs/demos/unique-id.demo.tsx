import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { uniqueId } from '../../src/index.js';

export const meta = {
    title: "uniqueId 生成临时编号",
    description: "创建任务并观察递增的编号。编号只在当前运行期间有效，不用于持久化。",
};

export default function Demo() {
    const [ids, setIds] = useState<string[]>([]);
    const add = () => setIds([...ids.slice(-3), uniqueId('task-')]);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={add}>创建任务</Button>
            <Button type="button" size="s" appearance="outlined" onClick={() => setIds([])}>清空记录</Button>
            <output>{ids.length ? ids.join(' · ') : '显示最近四个编号'}</output>
        </div>
    );
}
