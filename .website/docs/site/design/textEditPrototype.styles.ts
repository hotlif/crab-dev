import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    --crab-text-edit-surface: ${token.color.surface.content};
    max-inline-size: 61rem;
    margin-inline: auto;
    & .crab-design-hero {
        min-block-size: 0;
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
    & #text-edit-note, & #text-edit-height, & #text-edit-rules {
        scroll-margin-block-start: 5rem;
    }
    &[data-prototype-design="crab"] {
        --crab-text-edit-surface: ${token.color.surface.low};
    }
    &[data-prototype-design="crab"] .crab-text-edit-panel {
        border-color: transparent;
    }
`;

export const textEditJump = css`
    display: flex;
    flex-wrap: wrap;
    gap: .35rem 1rem;
    margin-block-start: .65rem;
    font-size: .875rem;
`;

export const textEditWorkspace = css`
    display: grid;
    align-items: start;
    gap: .8rem;
    & {
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    }
    @container (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const textEditComparison = css`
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

export const textEditPanel = css`
    display: grid;
    align-content: start;
    gap: .75rem;
    min-inline-size: 0;
    padding: 1rem;
    background: var(--crab-text-edit-surface);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
`;

export const textEditEditor = css`
    gap: 1rem;
    padding: clamp(1rem, 2.5cqi, 1.5rem);
`;

export const textEditFooter = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .5rem 1rem;
    min-block-size: 2.5rem;
    & p {
        flex: 1 1 10rem;
        font-size: .875rem;
        color: ${token.color.text.secondary};
    }
    & p:empty {
        position: absolute;
    }
    & p[data-result="failed"] {
        color: ${token.color.feedback.error.text};
    }
    & p[data-result="saved"] {
        color: ${token.color.feedback.success.text};
    }
    & .crab-design-actions {
        margin-inline-start: auto;
    }
`;

export const textEditPresetActions = css`
    display: flex;
    flex-wrap: wrap;
    gap: .45rem;
`;

export const textEditSaved = css`
    display: grid;
    gap: .4rem;
    margin: 0;
    padding-block-start: .75rem;
    border-block-start: 1px solid ${token.color.border.subtle};
    & figcaption {
        color: ${token.color.text.secondary};
        font-size: .8125rem;
    }
    & p {
        max-block-size: 5em;
        overflow: auto;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
        font-size: .875rem;
    }
`;

export const textEditGrow = css`
    & textarea {
        min-block-size: 3lh;
        max-block-size: 8lh;
        overflow-y: auto;
    }
`;

export const textEditResize = css`
    & textarea {
        flex: none;
        min-block-size: 3lh;
        max-block-size: 10lh;
        overflow-y: auto;
        scrollbar-gutter: stable;
    }
`;

export const textEditRules = css`
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .5rem 1rem;
        margin: 0;
        font-size: .875rem;
    }
    & dt {
        font-weight: 650;
    }
    & dd {
        margin: 0;
        color: ${token.color.text.secondary};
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
            margin-block-start: .4rem;
        }
    }
`;
