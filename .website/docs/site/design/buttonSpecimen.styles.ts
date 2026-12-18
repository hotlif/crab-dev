import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const specimen = css`
    display: grid;
    gap: 1rem;
    padding: 1rem;
    border-inline: 1px solid var(--crab-prototype-rule);
    border-block-end: 1px solid var(--crab-prototype-rule);
    background: var(--crab-prototype-paper);
`;

export const specimenIntro = css`
    display: grid;
    gap: .3rem;
    & h3 {
        font-size: .95rem;
    }
    & p {
        font-size: .875rem;
        color: ${token.color.text.secondary};
    }
`;

export const specimenControls = css`
    display: grid;
    grid-template-columns: repeat(4,minmax(0,1fr));
    gap: .7rem;
    @container button-matrix (max-width: 42rem) {
        & {
            grid-template-columns: repeat(2,minmax(0,1fr));
        }
    }
`;

export const specimenStage = css`
    display: grid;
    grid-template-columns: minmax(0,1.4fr) minmax(0,1fr);
    align-items: center;
    gap: .9rem;
    padding: .85rem;
    border: 1px solid var(--crab-prototype-rule);
    border-radius: .55rem;
    background: var(--crab-prototype-panel);
    @container button-matrix (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0,1fr);
        }
    }
`;

export const specimenSurface = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
    min-height: 8.5rem;
    place-items: center;
    container: button-specimen / inline-size;
    & > button {
        max-inline-size: 100%;
    }
`;

export const specimenReadout = css`
    display: grid;
    gap: .4rem;
    font-size: .82rem;
    color: ${token.color.text.secondary};
    font-variant-numeric: tabular-nums;
    & [role="status"] {
        color: ${token.color.text.primary};
    }
`;

export const workspace = css`
    @container button-specimen (max-width: 25rem) {
        &[data-prototype-design="crab"] button[data-prototype-large-label] {
            padding-inline: 1rem;
        }
        &[data-prototype-design="crab"] button[data-prototype-large-label] .crab-design-button-label {
            display: block;
            white-space: normal;
            overflow-wrap: anywhere;
            text-align: center;
            text-wrap: balance;
        }
    }
`;
