import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const composition = css`
    scroll-margin-block-start: 5rem;
    min-inline-size: 0;
    container: button-composition / inline-size;
`;

export const compositionGrid = css`
    display: grid;
    grid-template-columns: repeat(2,minmax(0,1fr));
    gap: .9rem;
    @container button-composition (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0,1fr);
        }
    }
`;

export const compositionCard = css`
    display: grid;
    align-content: start;
    justify-items: start;
    gap: .9rem;
    min-inline-size: 0;
    padding: 1rem;
    border: 1px solid var(--crab-prototype-rule);
    border-radius: .8rem;
    background: var(--crab-prototype-paper);
    & h3 {
        font-size: .98rem;
    }
    & p {
        font-size: .875rem;
        color: ${token.color.text.secondary};
    }
    & [role="group"] {
        max-inline-size: 100%;
    }
    & p[role="status"] {
        color: ${token.color.text.primary};
    }
`;

export const compositionThemes = css`
    & p {
        font-size: .875rem;
        color: ${token.color.text.secondary};
    }
    & {
        margin-block-start: .8rem;
        padding: .8rem 1rem;
        border: 1px solid var(--crab-prototype-rule);
        border-radius: .55rem;
    }
    & summary {
        font-size: .875rem;
        cursor: pointer;
    }
    & p {
        margin-top: .5rem;
    }
`;

export const compositionLabels = css`
    grid-column: 1 / -1;
`;

export const compositionRail = css`
    --crab-button-container-width: 10rem;
    box-sizing: content-box;
    inline-size: var(--crab-button-container-width);
    max-inline-size: calc(100% - 1rem - 2px);
    padding: .5rem;
    border: 1px solid var(--crab-prototype-rule);
    border-radius: .55rem;
    background: var(--crab-prototype-panel);
    &[data-width="wide"] {
        --crab-button-container-width: 17.5rem;
    }
`;

export const compositionResult = css`
    display: grid;
    grid-template-columns: minmax(0, 12rem) max-content;
    align-items: center;
    gap: .35rem 1.1rem;
    max-inline-size: 100%;
    @container button-composition (max-width: 28rem) {
        & {
            grid-template-columns: minmax(0,1fr);
            justify-items: start;
        }
        & p {
            min-block-size: 2lh;
        }
    }
`;
