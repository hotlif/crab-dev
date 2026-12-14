export const meta = {
    title: "按钮尺寸",
    description: "五档尺寸与五种外观共 25 种组合，展示当前环境下的实际高度与适用场景。",
};
import { useState } from '@crab-dev/aot-dom';
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import Button, { type ButtonProps } from "@crab-dev/rc-button";


const stackStyle = css`display: grid; gap: ${token.space["group-gap"]}; min-width: 0;`;
const sectionStyle = css`
    display: grid;
    gap: ${token.space["component-gap"]};
    padding-bottom: ${token.space["section-gap"]};
    border-bottom: 1px solid ${token.color.border.subtle};
`;
const rowStyle = css`display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space["component-gap"]};`;
const noteStyle = css`margin: 0; color: ${token.color.text.secondary}; font-size: ${token.font.size.body};`;
const sizes = [
    { value: "xs", description: "紧凑工具栏、表格内操作。" },
    { value: "s", description: "普通表单和页面操作。" },
    { value: "m", description: "需要更醒目的独立操作。" },
    { value: "l", description: "页面主要操作与强调区域。" },
    { value: "xl", description: "少量关键操作与大屏突出内容。" },
] satisfies Array<{ value: NonNullable<ButtonProps["size"]>; description: string }>;
const appearances = ["elevated", "primary", "tonal", "outlined", "text"] satisfies Array<NonNullable<ButtonProps["appearance"]>>;

type SizeOption = (typeof sizes)[number];

function SizeRow({ size, report }: { size: SizeOption; report: (message: string) => void }) {
    const [height, setHeight] = useState(0);
    function measure(button: HTMLButtonElement | null) {
        if (!button) return;
        const observer = new ResizeObserver(() => setHeight(Math.round(button.getBoundingClientRect().height)));
        observer.observe(button, { box: "border-box" });
        return () => observer.disconnect();
    }

    return <section className={sectionStyle} aria-label={`${size.value} 尺寸对照`}>
        <strong><code>{size.value}</code>{height > 0 && ` · ${height}px`}</strong>
        <p className={noteStyle}>{size.description}</p>
        <div className={rowStyle}>
            {appearances.map((appearance, index) => (
                <Button key={appearance} size={size.value} appearance={appearance}
                    ref={index === 0 ? measure : undefined}
                    onClick={() => report(`当前体验 size="${size.value}"，appearance="${appearance}"。`)}>
                    {appearance}
                </Button>
            ))}
        </div>
    </section>;
}

export default function Example() {
    const [message, setMessage] = useState("横向比较外观，纵向比较尺寸。");
    return <div className={stackStyle}>
        <p className={noteStyle}>高度取自每行首个按钮的实际边界，包含触屏设备为点击保留的空间。</p>
        {sizes.map(size => <SizeRow key={size.value} size={size} report={setMessage} />)}
        <output className={noteStyle} aria-live="polite">{message}</output>
    </div>;
}
