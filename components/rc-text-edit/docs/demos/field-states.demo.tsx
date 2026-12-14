export const meta = {
    title: "多行字段状态",
    description: "检查当前主题下的标签、容器与焦点，文字、计数和辅助说明保持关联。",
};

import { useState } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import TextEdit from '@crab-dev/rc-text-edit';

const layout = css`
    display: grid;
    gap: ${token.space['group-gap']};
    padding: ${token.space['section-gap']};
`;

export default function FieldStatesDemo() {
    const [note, setNote] = useState("");
    const [summary, setSummary] = useState("下周发布");
    return <div className={layout}>
        <TextEdit label="项目说明" placeholder="描述项目目标" rows={3} showCount maxLength={200} defaultValue="为团队提供一致的工作体验。" supportingText="请简要说明本次项目的目标。" />
        <TextEdit label="审核意见" appearance="filled" rows={3} required showCount maxLength={200} value={note} onValueChange={setNote}
            supportingText="说明需要调整的内容和期望的结果。" errorText={!note.trim() ? "请填写具体的修改意见。" : undefined} />
        <TextEdit label="发布说明" rows={2} showCount maxLength={120} value={summary} onValueChange={setSummary}
            warningText={summary.trim().length < 10 ? "建议补充本次更新对使用者的影响。" : undefined} />
        <TextEdit label="归档说明" rows={2} disabled defaultValue="项目已归档，说明暂不可编辑。" />
    </div>;
}
