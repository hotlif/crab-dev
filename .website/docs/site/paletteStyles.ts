import { css } from "@crab-dev/css";
import { token } from "../_build/style-tokens.mjs";

// Site surfaces use the same public Material roles as components and portals.
export const surface = css`
    --crab-docs-border: ${token.color.border.subtle};
    color: ${token["color"]["text"]["primary"]};
    background: ${token.color.surface.canvas};
    font-family: ${token.typography.body["font-family"]};
    font-size: ${token.font.size.body};
    line-height: ${token.typography.body["line-height"]};
    & * {
        box-sizing: border-box;
    }
    &[data-theme] {
        --crab-docs-nav-hover: ${token.color.background["hover-subtle"]};
        --crab-docs-nav-selected: ${token.color.secondary.container};
        --crab-docs-code-background: ${token.color.surface.container};
    }
`;
