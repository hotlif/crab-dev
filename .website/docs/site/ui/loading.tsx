import type { Child } from "@crab-dev/aot-dom";
import { css, keyframes } from "@crab-dev/css";
import Skeleton, { type SkeletonVariant } from "@crab-dev/rc-skeleton";
import { token } from "../../_build/style-tokens.mjs";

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
    animation: ${appear} 120ms ease-out 150ms backwards;
    &[data-loading=fields], &[data-loading=idle] { animation: none; }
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
        & { animation-duration: 0s; }
    }
`;

// A single accessible label describes the entire placeholder.
export function block(width = "100%", height = "1rem", variant: SkeletonVariant = "rect", rows = 1) {
    return <Skeleton variant={variant} width={width} height={height} rows={rows}
        animation="wave" role="presentation" aria-live="off" />;
}

type Kind = "hero" | "fields" | "showcase" | "search" | "menu" | "navigation" | "document" | "code" | "table"
    | "demo" | "prototype" | "results" | "idle";

export function Loading({ kind, label, children }: { kind: Kind; label?: string; children?: Child }) {
    return <div className={layout} data-loading={kind} role={label ? "status" : undefined}
        aria-label={label} aria-hidden={!label}>
        {children ?? (kind === "idle" ? <Skeleton active={false} role="presentation" aria-live="off" rows={2} /> : <>
            {block("38%", "1.25rem")}
            {block("100%", ".875rem", "text", kind === "navigation" ? 10 : kind === "code" ? 6 : 3)}
        </>)}
    </div>;
}
