import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    max-inline-size: 59rem;
    margin-inline: auto;
    & .crab-design-hero {
        min-height: auto;
        padding: .75rem clamp(.5rem, 2vw, 1.65rem) 0;
        border: 0;
        background: transparent;
    }
    & .crab-design-hero > div:first-child {
        max-inline-size: 100%;
    }
    & :is(.crab-design-hero-art, .crab-design-status) {
        display: none;
    }
    & .crab-design-body {
        container-type: inline-size;
    }
    &[data-prototype-design="crab"] .crab-number-edit-panel {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
`;

export const numberEditLayout = css`
    display: grid;
    align-items: start;
    gap: .8rem;
    & {
        grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    }
    @container (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const numberEditExamples = css`
    display: grid;
    align-items: start;
    gap: .8rem;
    & {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    @container (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const numberEditPanel = css`
    min-inline-size: 0;
    padding: clamp(.85rem, 2.5cqi, 1.4rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & dd {
        margin: 0;
    }
`;

export const numberEditForm = css`
    display: grid;
    gap: 1rem;
`;

export const numberEditReceipt = css`
    display: grid;
    gap: 1rem;
    & p {
        color: ${token.color.text.secondary};
        font-size: .875rem;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .55rem 1rem;
        margin: 0;
    }
    & dt {
        color: ${token.color.text.secondary};
    }
    & dd {
        font-variant-numeric: tabular-nums;
        font-weight: 650;
    }
`;

export const numberEditRules = css`
    display: grid;
    gap: 1rem;
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .55rem 1rem;
        margin: 0;
    }
    & > a {
        justify-self: start;
    }
    @container (max-width: 24rem) {
        & dl {
            grid-template-columns: minmax(0, 1fr);
            gap: .25rem;
        }
        & dd + dt {
            margin-block-start: .45rem;
        }
    }
`;

export const numberEditField = css`
    display: grid;
    min-inline-size: 0;
`;

export const numberEditUnit = css`
    font-size: .8125rem;
    color: ${token.color.text.secondary};
    white-space: nowrap;
`;

export const numberEditActions = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .5rem;
    & p {
        flex: 1 1 9rem;
        color: ${token.color.text.secondary};
        font-size: .875rem;
    }
    & > button {
        margin-inline-start: auto;
    }
`;
