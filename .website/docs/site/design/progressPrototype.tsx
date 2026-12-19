import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import Progress from "@crab-dev/rc-progress";
import { LoadingPrototype } from "./loadingPrototype.js";
import * as styles from "./loadingPrototype.styles.js";

const total = 5;

export default function ProgressPrototype() {
    const [count, setCount] = useState(2);
    const [failed, setFailed] = useState(false);
    const complete = count === total;
    return <LoadingPrototype route="progress" title="Progress 进度条"
        description="分批生成巡检报告，观察失败、重试和完成时的进度与提示。"
        scene="生成巡检报告" rules={[
            ["计量单位", "每份报告对应一段。任务状态、分段填充和可访问数值均使用同一个已完成数量。"],
            ["失败恢复", "处理失败时保留已经生成的报告。重试从第一份未完成的报告继续。"],
            ["状态说明", "文字给出下一步操作，颜色辅助区分状态。所有报告都已生成后才标记完成。"],
        ]}>
        <Progress label="生成报告" value={count} max={total} steps={total}
            format={(value, max) => `${value} / ${max} 份`} status={failed ? "error" : complete ? "success" : "normal"} />
        <p className={styles.loadingSupport} role="status">
            {failed ? `第 ${count + 1} 份生成失败，请重试。` : complete ? "全部报告已生成。" : `正在准备第 ${count + 1} 份报告。`}
        </p>
        <div className={styles.loadingActions}>
            <Button appearance="primary" disabled={failed || complete} onClick={() => setCount(count + 1)}>完成一份</Button>
            <Button appearance="outlined" disabled={complete} onClick={() => setFailed(!failed)}>{failed ? "重试" : "模拟失败"}</Button>
            <Button appearance="text" onClick={() => { setCount(0); setFailed(false); }}>重新开始</Button>
        </div>
    </LoadingPrototype>;
}
