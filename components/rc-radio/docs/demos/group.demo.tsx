export const meta = {
    title: "单选框组",
    description: "使用 `RadioGroup` 管理一组单选框的状态, 实现互斥选择",
};

import { useState } from "@crab-dev/aot-dom";
import Radio, { RadioGroup } from "../../src/index.js";

const GroupDemo = () => {
    const [value, setValue] = useState<string | number>("weekly");

    return (
        <div>
            <p>接收项目摘要的频率</p>
            <RadioGroup aria-label="项目摘要频率" value={value} onValueChange={setValue}>
                <Radio value="weekly">每周</Radio>
                <Radio value="daily">每天</Radio>
                <Radio value="off">不接收</Radio>
            </RadioGroup>
            <p role="status">{value === "weekly" ? "每周一收到上周摘要。" : value === "daily" ? "每天收到前一天的摘要。" : "已暂停发送项目摘要。"}</p>
        </div>
    );
};

export default GroupDemo;
