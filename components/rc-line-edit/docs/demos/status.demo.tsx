export const meta = {
    title: "验证状态",
    description: "清空名称后移开焦点，或输入一两个字。字段下方依次显示错误、建议和填写说明。",
};

import { useState } from "@crab-dev/aot-dom";
import LineEdit from "@crab-dev/rc-line-edit";

export default function StatusDemo() {
    const [name, setName] = useState("北区");
    const [checked, setChecked] = useState(true);
    return <LineEdit label="工作区名称" required allowClear showCount maxLength={24}
        value={name} placeholder="例如北区巡检"
        onValueChange={value => { setName(value); setChecked(false); }}
        onBlur={() => setChecked(true)}
        supportingText="团队成员会在项目列表中看到此名称。"
        warningText={checked && name.trim().length < 3 ? "建议补充用途，方便区分工作区。" : undefined}
        errorText={checked && !name.trim() ? "请输入工作区名称。" : undefined} />;
}
