import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

export const docsRoot = css`
    &[data-theme="light"] {
        --docs-paper: color-mix(in srgb, ${token.color.surface.content} 30%, ${globalToken.white});
        background: var(--docs-paper);
    }
    & .crab-docs-topbar {
        background: var(--docs-paper, ${token.color.surface.canvas});
    }
    & .crab-docs-layout .crab-docs-page {
        background: var(--docs-paper, ${token.color.surface.canvas});
    }
    & .crab-docs-sidebar .crab-docs-nav-page {
        border-radius: ${token.shape.control};
    }
    @media (forced-colors: active) {
        &[data-crab-design] .crab-docs-topbar {
            background: Canvas;
            backdrop-filter: none;
            border-color: CanvasText;
        }
        &[data-crab-design] .crab-docs-page-heading {
            border-color: CanvasText;
        }
    }
`;

export const code = css`
    & figcaption {
        min-height: ${token.size[48]};
        gap: ${globalToken.space[3]};
        background: ${token.color.surface.low};
    }
    & figcaption button {
        flex: none;
    }
`;

export const demo = css`
    & > .crab-docs-actions {
        gap: ${globalToken.space[2]};
        padding: ${globalToken.space[3]};
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        background: ${token.color.surface.low};
    }
    & .crab-docs-code:not([hidden]) {
        animation: crab-site-fade ${token.motion.effects.default} backwards;
    }
    @media (prefers-reduced-motion: reduce) {
        & .crab-docs-code:not([hidden]) {
            animation: none;
        }
    }
`;

export const documentStatePanel = css`
    background: ${token.color.surface.low};
`;

export const searchField = css`
    background: ${token.color.surface.content};
`;

export const searchHeading = css`
    padding-bottom: ${globalToken.space[3]};
    border-bottom: 1px solid ${token.color.border.subtle};
`;

export const results = css`
    & button[aria-selected="true"] {
        border-color: ${token.color.border.subtle};
    }
    @media (forced-colors: active) {
        & button[aria-selected="true"] {
            border-color: CanvasText;
        }
    }
`;

export const prose = css`
    & > .table-scroll {
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.control};
    }
`;
