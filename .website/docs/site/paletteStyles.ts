import { css } from "@crab-dev/css";
import { token } from "../_build/style-tokens.mjs";

// Site surfaces use the same public Material roles as components and portals.
export const docsRoot = css`
    &[data-theme] {
        --crab-docs-nav-hover: ${token.color.background["hover-subtle"]};
        --crab-docs-nav-selected: ${token.color.secondary.container};
        --crab-docs-code-background: ${token.color.surface.container};
    }
`;

export const dialog = css`
    &[data-theme] {
        --crab-docs-nav-hover: ${token.color.background["hover-subtle"]};
        --crab-docs-nav-selected: ${token.color.secondary.container};
        --crab-docs-code-background: ${token.color.surface.container};
    }
`;
