import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import LiveExample from "./liveExample.js";
import type { TutorialRecord } from "./tutorial.js";

const radioPageGuidanceStyle = css`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: ${token.space["section-gap"]};
    margin-block: ${token.space["group-gap"]};
    & > div {
        padding-inline-start: ${token.space["stack-gap"]};
        border-inline-start: 2px solid ${token.color.secondary.container};
        min-width: 0;
    }
    & strong {
        display: block;
        font-size: ${token.typography.title.small["font-size"]};
        font-weight: ${token.typography.title.small.emphasized["font-weight"]};
    }
    & p {
        color: ${token.color.text.secondary};
        font-size: ${token.typography.body.medium["font-size"]};
        line-height: ${token.typography.body.medium["line-height"]};
        margin: ${token.space["component-gap"]} 0 0;
    }
    @media (max-width: 767px) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
    @media (forced-colors: active) {
        & > div {
            border-color: CanvasText;
        }
    }
`;

export function RadioExample({ tutorial, index }: { tutorial: TutorialRecord; index: number }) {
    const step = tutorial.steps[index];
    if (!step || step.preview.kind !== "inline") return null;
    return <LiveExample title={step.title} sourceCode={step.sourceCode} load={step.preview.load} heading="none" density="compact" />;
}

export function RadioGuidance() {
    return <div className={radioPageGuidanceStyle} aria-label="使用要点">
        <div><strong>选项直接可比较</strong><p>适合少量互斥选项。需要多选时用 Checkbox，选项较多时用 Select。</p></div>
        <div><strong>点击文字也能选择</strong><p>让标签与选项成为一个操作目标。必要时添加简短说明，帮助用户判断。</p></div>
        <div><strong>选中即有反馈</strong><p>用圆点与圆环共同表达选择。保留键盘焦点，及时说明校验和不可用原因。</p></div>
    </div>;
}
