export const meta = {
    title: "可清除",
    description: "设置 `allowClear` 后，输入框有内容时右侧显示清除按钮；配合受控 `value` 和 `onValueChange` 回调使用，`disabled` 或 `readOnly` 时清除按钮自动隐藏",
};

import { css } from "@crab-dev/css";
import { useState } from "@crab-dev/aot-dom";
import LineEdit from "../../src/index.js";

const wrapperStyle = css`
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
    max-width: 300px;
`;

const AllowClearDemo = () => {
    const [keyword, setKeyword] = useState("设计心理学");
    const [note, setNote] = useState("");

    return (
        <div className={wrapperStyle}>
            <LineEdit
                aria-label="搜索关键词"
                value={keyword}
                allowClear
                prefix={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>}
                onValueChange={value => setKeyword(value)}
                placeholder="搜索"
            />
            <LineEdit
                aria-label="备注"
                value={note}
                allowClear
                onValueChange={value => setNote(value)}
                placeholder="备注（输入后可清除）"
            />
            <LineEdit
                aria-label="禁用清除示例"
                defaultValue="禁用状态不显示清除按钮"
                allowClear
                disabled
                placeholder=""
            />
        </div>
    );
};

export default AllowClearDemo;
