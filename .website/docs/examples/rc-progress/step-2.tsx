import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import Progress from "@crab-dev/rc-progress";

export default function Example() {
    const total = 5;
    const [done, setDone] = useState(3);
    return <>
        <Progress label="生成报告" value={done} max={total} steps={total}
            format={(value, max) => `${value} / ${max} 份`}
            status={done === total ? "success" : "normal"} />
        <Button onClick={() => setDone(done === total ? 0 : done + 1)}>
            {done === total ? "重新开始" : "完成一份"}
        </Button>
    </>;
}
