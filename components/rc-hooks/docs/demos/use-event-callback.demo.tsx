import { useState, useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useEventCallback } from '../../src/index.js';

export const meta = {
    title: "useEventCallback 稳定事件回调",
    description: "切换收件人，再调用首次保存的回调。消息会发给当前选中的收件人。",
};

export default function Demo() {
    const [person, setPerson] = useState('小林');
    const [receipt, setReceipt] = useState('尚未模拟发送');
    const send = useEventCallback(() => setReceipt('模拟发送给' + person));
    const initial = useRef(send);

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" appearance="outlined" onClick={() => setPerson(person === '小林' ? '小陆' : '小林')}>收件人 {person}</Button>
            <Button type="button" size="s" onClick={() => initial.current?.()}>模拟发送</Button>
            <output>{receipt}</output>
        </div>
    );
}
