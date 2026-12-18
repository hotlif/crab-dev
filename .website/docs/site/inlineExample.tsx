import { ErrorBoundary, bind, useCell, useLayoutEffect, type Child, type ComponentType } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { Loading, block } from "./ui/loading.js";
import { ErrorFeedback } from "./ui/feedback.js";

export type ExampleLoader = () => Promise<{ default: ComponentType }>;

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
        if (!loaded) return <Loading kind="prototype" label="正在加载当前步骤">{block("60%", "40px")}{block("100%", "18rem")}{block("70%")}</Loading>;
        if ("error" in loaded) return <PreviewFailure error={loaded.error} onRetry={retry} />;
        const Example = loaded.component;
        return (
            <PreviewBoundary key={resetKey} onRetry={retry}>
                <Example />
            </PreviewBoundary>
        );
    }, () => [result(), resetKey]);
}
