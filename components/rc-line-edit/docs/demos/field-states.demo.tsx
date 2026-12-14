export const meta = {
    title: "标签、边界与状态",
    description: "编辑工作邮箱或项目简称，离开字段后查看提示。清空内容或修正后再试。",
};

import { useState } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import LineEdit from '@crab-dev/rc-line-edit';

const layout = css`
    display: grid;
    gap: ${token.space['group-gap']};
    padding: ${token.space['section-gap']};
`;

export default function FieldStatesDemo() {
    const [email, setEmail] = useState("name@");
    const [alias, setAlias] = useState("AT");
    const [checked, setChecked] = useState(true);
    return <div className={layout}>
        <LineEdit label="项目名称" placeholder="例如 Atlas" supportingText="名称将显示在工作区列表。" allowClear defaultValue="Atlas" />
        <LineEdit label="项目简称" value={alias} onValueChange={setAlias} placeholder="例如 Atlas" maxLength={16} showCount
            supportingText="用于识别项目。" warningText={alias && alias.trim().length < 3 ? "简称较短，建议至少填写 3 个字符。" : undefined} />
        <LineEdit label="工作邮箱" appearance="filled" placeholder="name@example.com" required value={email}
            onValueChange={next => { setEmail(next); setChecked(false); }} onBlur={() => setChecked(true)}
            supportingText="用于接收项目邀请。" errorText={checked && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "请输入完整邮箱，例如 name@example.com。" : undefined} />
        <LineEdit label="项目编号" readOnly defaultValue="ATLAS-1024" supportingText="只读内容仍可聚焦、选择和复制。" />
        <LineEdit label="组织名称" disabled defaultValue="Atlas Studio" supportingText="只有组织管理员可修改。" />
        <LineEdit aria-label="搜索项目" placeholder="搜索项目" allowClear />
    </div>;
}
