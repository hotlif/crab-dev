import * as feedbackStyles from "./styles/feedback.js";
import { useEffect, useState, type Child } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { InlineExample, type ExampleLoader } from "./inlineExample.js";
export type { ExampleLoader } from "./inlineExample.js";
import Preview from "@crab-dev/rc-component-preview";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import { subscribeTheme } from "./componentDemo.js";

const layout = css`
    min-width: 0;
`;
const externalHeading = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token.space["component-gap"]};
    margin-bottom: ${token.space["stack-gap"]};
    font-size: ${token.font.size.body};
    font-weight: ${token.typography.title.medium["font-weight"]};
    & > button { flex-shrink: 0; }
`;
const exampleDescription = css`
    color: ${token.color.text.secondary};
    font-weight: ${token.font.weight.body};
    line-height: ${token.typography.body.large["line-height"]};
    min-width: 0;
    margin: 0 0 ${token.space["stack-gap"]};
`;

export default function LiveExample({
    title,
    description,
    sourceCode,
    load,
    heading = "inside",
    density = "regular",
}: {
    readonly title: string;
    readonly description?: Child;
    readonly sourceCode: string;
    readonly load: ExampleLoader;
    readonly heading?: "inside" | "outside" | "none";
    readonly density?: "compact" | "regular";
}) {
    const [attempt, setAttempt] = useState(0);
    const [codeTheme, setCodeTheme] = useState<"light" | "dark">("light");
    const [copyError, setCopyError] = useState("");
    useEffect(() => subscribeTheme(setCodeTheme), []);
    const reset = () => setAttempt((value) => value + 1);
    return (
        <section
            className={layout}
            aria-label={`${title} 运行示例`}
            data-live-example
            data-wake-demo
        >
            {heading === "outside" && (
                <header className={externalHeading}>
                    <span>{title}</span>
                </header>
            )}
            {heading === "none" && description && <p className={exampleDescription}>{description}</p>}
            <Preview
                title={heading === "inside" ? title : undefined}
                actions={<Button size="s" appearance="text" aria-label={`重置${title}`} onClick={reset}>重置</Button>}
                description={heading === "none" ? undefined : description}
                sourceCode={sourceCode}
                codeTheme={codeTheme}
                density={density}
                onCopyCode={async (code) => {
                    try {
                        await navigator.clipboard.writeText(code);
                        setCopyError("");
                    } catch (error) {
                        setCopyError("复制未完成，请展开源码后手动选择复制。");
                        throw error;
                    }
                }}
            >
                <InlineExample load={load} resetKey={attempt} />
            </Preview>
            {copyError && (
                <p className={feedbackStyles.copyFeedback} role="status">
                    {copyError}
                </p>
            )}
        </section>
    );
}
