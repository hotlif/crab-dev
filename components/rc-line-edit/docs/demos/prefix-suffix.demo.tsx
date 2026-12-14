export const meta = {
    title: "前缀和后缀",
    description: "通过 `prefix` 和 `suffix` 属性设置前缀/后缀图标",
};

import { css } from "@crab-dev/css";
import LineEdit from "../../src/index.js";

const PrefixSuffixDemo = () => {
    return (
        <div
            className={css`
				display: flex;
				flex-direction: column;
				align-items: flex-start;
				gap: 1rem;
				padding: 1rem;
			`}
        >
            <LineEdit appearance="filled" label="搜索" prefix={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>} placeholder="输入项目名称" />
            <LineEdit suffix={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M6 18 18 6" /></svg>} placeholder="可清除" />
            <LineEdit
                prefix={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>}
                suffix={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M6 18 18 6" /></svg>}
                placeholder="前缀和后缀"
            />
        </div>
    );
};

export default PrefixSuffixDemo;
