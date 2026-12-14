export const meta = {
    title: "标签与选择状态",
    description: "检查上置标签、选择面板、错误及禁用状态，当前值与说明保持关联。",
};

import { useState } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import Select from '@crab-dev/rc-select';

const layout = css`
    display: grid;
    gap: ${token.space['group-gap']};
    padding: ${token.space['section-gap']};
`;
const options = [
    { label: "产品设计", value: "design" },
    { label: "工程研发", value: "engineering" },
    { label: "市场运营", value: "marketing" },
    { label: "已归档团队", value: "archived", disabled: true },
];

export default function FieldStatesDemo() {
    const [reviewer, setReviewer] = useState<string | null>(null);
    const [team, setTeam] = useState("design");
    const [participants, setParticipants] = useState(["design", "engineering"]);
    return <div className={layout}>
        <Select label="所属团队" options={options} placeholder="选择团队" searchable allowClear value={team} onValueChange={next => setTeam(typeof next === "string" ? next : "")} supportingText="输入名称可以筛选团队。" />
        <Select label="审核团队" options={options} appearance="filled" required allowClear value={reviewer}
            onValueChange={next => setReviewer(typeof next === "string" ? next : null)}
            supportingText="由该团队负责发布审核。" errorText={!reviewer ? "请选择一个审核团队。" : undefined} />
        <Select label="参与团队" options={options} multiple value={participants} onValueChange={next => setParticipants(Array.isArray(next) ? next : [])}
            warningText={participants.includes(team) ? '已包含所属团队，成员将只收到一次通知。' : undefined} />
        <Select label="归档团队" options={options} disabled defaultValue="archived" />
    </div>;
}
