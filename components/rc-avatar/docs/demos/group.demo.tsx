export const meta = {
    title: "头像组",
    description: "使用 `AvatarGroup` 将多个头像水平叠放展示。`max` 限制显示数量，超出部分折叠为 `+N`；首个头像叠在最顶层，悬停会轻微抬起以便辨识。支持 `spacing` 调整重叠、`onExtraClick` 让 `+N` 可交互、`renderExtra` 自定义折叠内容。",
};

import { css } from "@crab-dev/css";
import { useRef, useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { AvatarGroup } from "@crab-dev/rc-avatar";

const wrapStyle = css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
`;

const sectionStyle = css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
`;

const labelStyle = css`
    font-size: 0.75rem;
    color: var(--token-semantic-color-text-secondary);
    letter-spacing: 0.02em;
`;

const toolbarStyle = css`
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
`;

const GroupDemo = () => {
    const [expanded, setExpanded] = useState(false);
    const toggleButtonRef = useRef<HTMLButtonElement>(null);

    return (
        <div className={wrapStyle}>
            <section className={sectionStyle}>
                <span className={labelStyle}>基础：叠放 & 悬停抬起</span>
                <AvatarGroup items={[
                    { variant: "primary", "aria-label": "Chen Di", children: "CD" },
                    { variant: "success", "aria-label": "Ouyang Ping", children: "OP" },
                    { variant: "warning", "aria-label": "Li Ming", children: "LM" },
                    { variant: "error", "aria-label": "Xia Zhe", children: "XZ" },
                ]} />
            </section>

            <section className={sectionStyle}>
                <span className={labelStyle}>折叠：max={3}，第 4 人起折为 +N</span>
                <AvatarGroup max={3}
                    items={[
                        { variant: "primary", "aria-label": "Alice", children: "A" },
                        { variant: "success", "aria-label": "Bob", children: "B" },
                        { variant: "warning", "aria-label": "Carol", children: "C" },
                        { variant: "error", "aria-label": "Dan", children: "D" },
                        { "aria-label": "Eve", children: "E" },
                        { variant: "primary", "aria-label": "Finn", children: "F" },
                    ]}
                />
            </section>

            <section className={sectionStyle}>
                <span className={labelStyle}>可交互折叠：点击 +N 展开，使用按钮收起</span>
                <AvatarGroup
                    max={expanded ? undefined : 3}
                    onExtraClick={() => {
                        setExpanded(true);
                        toggleButtonRef.current?.focus();
                    }}
                    items={[
                        { variant: "primary", "aria-label": "Alice", children: "A" },
                        { variant: "success", "aria-label": "Bob", children: "B" },
                        { variant: "warning", "aria-label": "Carol", children: "C" },
                        { variant: "error", "aria-label": "Dan", children: "D" },
                        { "aria-label": "Eve", children: "E" },
                        { variant: "primary", "aria-label": "Finn", children: "F" },
                    ]}
                />
                <div className={toolbarStyle}>
                    <Button
                        ref={toggleButtonRef}
                        aria-expanded={expanded}
                        onClick={() => setExpanded((previous) => !previous)}
                    >
                        {expanded ? "收起" : "展开全部"}
                    </Button>
                </div>
            </section>

            <section className={sectionStyle}>
                <span className={labelStyle}>自定义重叠与形状</span>
                <div className={toolbarStyle} data-avatar-group-toolbar>
                    <AvatarGroup shape="square" size="small" max={3} spacing={-6} items={[
                        { "aria-label": "SQ", children: "sq" },
                        { variant: "primary", "aria-label": "AR", children: "ar" },
                        { variant: "success", "aria-label": "E1", children: "e1" },
                        { variant: "warning", "aria-label": "E2", children: "e2" },
                    ]} />
                    <AvatarGroup size="large" spacing={-14} items={[
                        { variant: "primary", "aria-label": "K", children: "K" },
                        { variant: "success", "aria-label": "L", children: "L" },
                        { variant: "warning", "aria-label": "M", children: "M" },
                    ]} />
                </div>
            </section>

            <section className={sectionStyle}>
                <span className={labelStyle}>自定义 +N 渲染</span>
                <AvatarGroup
                    max={2}
                    renderExtra={(hidden) => `还有 ${hidden} 位`}
                    items={[
                        { variant: "primary", "aria-label": "A", children: "A" },
                        { variant: "success", "aria-label": "B", children: "B" },
                        { variant: "warning", "aria-label": "C", children: "C" },
                        { variant: "error", "aria-label": "D", children: "D" },
                    ]}
                />
            </section>
        </div>
    );
};

export default GroupDemo;

