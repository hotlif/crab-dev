import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useControllableValue } from '../../src/index.js';

export const meta = {
    title: "useControllableValue 受控与非受控数量",
    description: "分别增加两个计数。外部归零只改变交给父级管理的数量。",
};

export default function Demo() {
    const [count, setCount] = useState(0);
    const [local, setLocal] = useControllableValue({ defaultValue: 0 });
    const [value, setValue] = useControllableValue({ get value() { return count; }, onValueChange: setCount });

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setLocal(local + 1)}>内部增加</Button>
            <output>内部 {local}</output>
            <Button type="button" size="s" onClick={() => setValue(value + 1)}>受控增加</Button>
            <output>外部 {value}</output>
            <Button type="button" size="s" appearance="outlined" onClick={() => setCount(0)}>外部归零</Button>
        </div>
    );
}
