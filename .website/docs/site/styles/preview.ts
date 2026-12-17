import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const demo = css`
    & [data-crab-preview="true"] { box-sizing: border-box; min-width: 0; width: 100%; padding: ${token["space"]["section-gap"]}; }
    margin-block: ${token["space"]["group-gap"]};
    min-width: 0;
    & > .crab-docs-actions {
        margin-top: ${token["space"]["section-gap"]};
    }
`;

export const demoViewport = css`
    min-width: 0;
    max-width: 100%;
    overflow-x: auto;
    margin-inline: auto;
    &[data-viewport="tablet"] {
        width: 768px;
    }
    &[data-viewport="mobile"] {
        width: 390px;
    }
    &[data-padding="default"] {
        padding: ${token.space["section-gap"]};
    }
    &[data-background="transparent"] {
        background: transparent;
    }
    &[data-background="light"] {
        background: ${token.color.background.surface};
    }
    &[data-background="dark"] {
        background: ${token.color.background.inverse};
    }
`;

export const fullscreen = css`
    width: calc(100vw - 2rem);
`;
