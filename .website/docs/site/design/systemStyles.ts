import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    --crab-prototype-paper: ${token.color.surface.content};
    --crab-prototype-panel: ${token.color.surface.low};
    --crab-prototype-rule: ${token.color.border.subtle};
`;

export const formFooter = css`
    display: grid;
    gap: 1rem;
    & > .crab-design-feedback {
        min-block-size: 2lh;
    }
`;

export const formField = css`
    min-width: 0;
`;

export const buttonArt = css`
    & span.crab-design-art-secondary {
        background: ${token.color.surface.content};
        color: ${token.color.text.primary};
        border-color: ${token.color.border.subtle};
    }
`;
