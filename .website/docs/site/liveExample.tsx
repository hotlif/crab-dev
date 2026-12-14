import { ErrorBoundary, bind, useCell, useEffect, useLayoutEffect, useState, type Child, type ComponentType } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import Spin from "@crab-dev/rc-spin";
import Preview from "@crab-dev/rc-component-preview";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import { subscribeTheme } from "./componentDemo.js";
import { ErrorFeedback } from "./ui/feedback.js";

export type ExampleLoader = () => Promise<{ default: ComponentType }>;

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

function PreviewFailure({ error, onRetry }: { error: unknown; onRetry: () => void }) {
    return (
        <ErrorFeedback
            title="示例暂时无法显示"
            detail={error instanceof Error ? error.message : String(error)}
            actions={<Button appearance="primary" onClick={onRetry}>重新加载示例</Button>}
        >
            请重试。仍失败时可先阅读下方完整代码。
        </ErrorFeedback>
    );
}

export function PreviewBoundary({ children, onRetry }: { children: Child; onRetry: () => void }) {
    return (
        <ErrorBoundary fallback={(error) => <PreviewFailure error={error} onRetry={onRetry} />}>
            {children}
        </ErrorBoundary>
    );
}

type ExampleResult = { component: ComponentType } | { error: unknown };

export function InlineExample({
    load,
    resetKey = 0,
}: {
    readonly load: ExampleLoader;
    readonly resetKey?: number;
}) {
    const [result, setResult] = useCell<ExampleResult>();
    const [attempt, setAttempt] = useCell(0);
    const retry = () => setAttempt((value) => value + 1);
    useLayoutEffect(() => {
        let current = true;
        setResult(undefined);
        async function resolve() {
            try {
                const module = await load();
                if (current) setResult({ component: module.default });
            } catch (error) {
                if (current) setResult({ error });
            }
        }
        void resolve();
        return () => { current = false; };
    }, () => [load, attempt()]);

    // Reset only the live instance. Import the module again on explicit retry.
    return bind(() => {
        const loaded = result();
        if (!loaded) return <Spin tip="正在加载当前步骤" />;
        if ("error" in loaded) return <PreviewFailure error={loaded.error} onRetry={retry} />;
        const Example = loaded.component;
        return (
            <PreviewBoundary key={resetKey} onRetry={retry}>
                <Example />
            </PreviewBoundary>
        );
    }, () => [result(), resetKey]);
}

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
                <p className="crab-docs-copy-feedback" role="status">
                    {copyError}
                </p>
            )}
        </section>
    );
}
