import { useCell, useEffect, type Child } from "@crab-dev/aot-dom";
import { css, keyframes } from "@crab-dev/css";
import Skeleton, { type SkeletonVariant } from "@crab-dev/rc-skeleton";
import { token } from "../../_build/style-tokens.mjs";

export const loadingDelay = 300;

const appear = keyframes`
    from { opacity: 0; }
    to { opacity: 1; }
`;

export const reveal = css`
    @media (prefers-reduced-motion: no-preference) {
        & { animation: ${appear} 160ms ease-out; }
    }
`;

const layout = css`
    display: grid;
    width: 100%;
    min-width: 0;
    gap: 16px;
    align-content: center;
    &[data-shown="true"]:not([data-loading=fields]) { animation: ${appear} 120ms ease-out; }
    &[data-loading=menu], &[data-loading=search] {
        position: fixed;
        z-index: 100;
        top: 12vh;
        inset-inline: 0;
        margin: auto;
        width: min(90%, 36rem);
        background: ${token.color.background.elevated};
        padding: 24px;
        border-radius: 16px;
        pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
        &[data-shown="true"]:not([data-loading=fields]) { animation: none; }
    }
`;

// A single accessible label describes the entire placeholder.
export function block(width = "100%", height = "1rem", variant: SkeletonVariant = "rect", rows = 1) {
    return <Skeleton variant={variant} width={width} height={height} rows={rows}
        animation="wave" role="presentation" aria-live="off" />;
}

type Kind = "hero" | "fields" | "showcase" | "search" | "menu" | "navigation" | "document" | "code" | "table"
    | "demo" | "prototype" | "results";

export function Loading({ kind, label, children, startedAt }: {
    kind: Kind;
    label?: string;
    children?: Child;
    /** null while a lazy import is still waiting for the viewport. */
    startedAt?: number | null;
}) {
    const [shown, show] = useCell(false);
    useEffect(() => {
        if (startedAt === null) return;
        const delay = startedAt === undefined ? loadingDelay : loadingDelay - (performance.now() - startedAt);
        if (delay <= 0) { show(true); return; }
        const timer = window.setTimeout(() => show(true), delay);
        return () => window.clearTimeout(timer);
    });
    return <div className={layout} data-loading={kind} data-shown={shown()}
        style={{ visibility: shown() ? "visible" : "hidden" }}
        role={shown() && label ? "status" : undefined} aria-label={label} aria-hidden={!shown() || !label}>
        {children ?? <>
            {block("38%", "1.25rem")}
            {block("100%", ".875rem", "text", kind === "navigation" ? 10 : kind === "code" ? 6 : 3)}
        </>}
    </div>;
}
