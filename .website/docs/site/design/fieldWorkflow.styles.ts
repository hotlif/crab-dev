import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const fieldWorkflow = css`
    --crab-field-panel: ${token.color.surface.content};
    --crab-field-inset: ${token.color.surface.low};
    --crab-field-panel-radius: ${token.shape.card};
    --crab-field-panel-gap: .9rem;
    max-inline-size: 61rem;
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
    & .crab-field-workflow-form {
        row-gap: .8rem;
    }
    &[data-prototype-design="crab"] {
        --crab-field-panel: ${token.color.surface.low};
        --crab-field-inset: ${token.color.surface.content};
    }
    &[data-prototype-design="crab"] .crab-field-workflow-panel {
        border-color: transparent;
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-field-workflow-panel {
            border-color: CanvasText;
        }
    }
`;

export const fieldWorkflowLayout = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(13rem, .53fr);
    align-items: start;
    gap: .8rem;
    @container (max-width: 43rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const fieldWorkflowPanel = css`
    display: grid;
    align-content: start;
    min-inline-size: 0;
    gap: var(--crab-field-panel-gap);
    padding: clamp(.9rem, 2.6cqi, 1.35rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: var(--crab-field-panel-radius);
    background: var(--crab-field-panel);
    & h3 {
        margin: 0;
    }
    & p {
        margin: 0;
    }
`;

export const fieldWorkflowHeading = css`
    display: flex;
    flex-wrap: wrap;
    gap: .25rem .85rem;
    align-items: baseline;
    justify-content: space-between;
`;

export const fieldWorkflowSupport = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    overflow-wrap: anywhere;
`;

export const fieldWorkflowRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & > a {
        justify-self: start;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .45rem .85rem;
        margin: 0;
    }
    & dd {
        margin: 0;
        overflow-wrap: anywhere;
    }
    @container (max-width: 24rem) {
        & dl {
            grid-template-columns: minmax(0, 1fr);
        }
        & dd + dt {
            margin-block-start: .4rem;
        }
    }
`;

export const fieldWorkflowAside = css`
    & > button {
        justify-self: start;
    }
    & > p {
        font-size: .875rem;
    }
`;

export const fieldWorkflowSearch = css`
    & > button {
        justify-self: start;
    }
    & {
        display: grid;
        gap: .55rem;
        align-items: start;
        min-inline-size: 0;
        padding: .7rem;
        border: 1px solid ${token.color.border.subtle};
        border-radius: var(--crab-field-panel-radius);
        background: var(--crab-field-inset);
    }
`;

export const fieldWorkflowFilter = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: .6rem 1rem;
    align-items: center;
    @container (max-width: 32rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const fieldWorkflowFilterActions = css`
    display: flex;
    flex-wrap: wrap;
    gap: .4rem;
    align-items: center;
`;

export const fieldWorkflowFormFooter = css`
    display: flex;
    flex-wrap: wrap;
    gap: .4rem;
    align-items: center;
    & {
        justify-content: flex-end;
        padding-block-start: .6rem;
        border-block-start: 1px solid ${token.color.border.subtle};
    }
`;

export const fieldWorkflowOptionList = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: start;
    gap: .35rem;
    min-inline-size: 0;
    overflow-wrap: anywhere;
`;

export const fieldWorkflowResult = css`
    display: grid;
    gap: .35rem;
    padding-block-start: .65rem;
    border-block-start: 1px solid ${token.color.border.subtle};
`;

export const fieldWorkflowRows = css`
    padding: 0;
    margin: 0;
    list-style: none;
    & li {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, .8fr);
        gap: .3rem .8rem;
        align-items: baseline;
        padding-block: .45rem;
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & li + li {
        border-block-start: 1px solid ${token.color.border.subtle};
    }
    & li div {
        display: grid;
        gap: .15rem;
    }
    & li div > span {
        color: ${token.color.text.secondary};
        font-size: .75rem;
    }
    @container (max-width: 24rem) {
        & li {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const fieldWorkflowSubmission = css`
    min-block-size: 1.25rem;
`;

export const fieldWorkflowError = css`
    display: grid;
    gap: .2rem;
    padding: .6rem .75rem;
    border: 1px solid ${token.color.feedback.error.border};
    border-radius: .5rem;
    color: ${token.color.feedback.error.text};
    background: ${token.color.feedback.error.background};
    overflow-wrap: anywhere;
    font-size: .875rem;
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const fieldWorkflowRecord = css`
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: .45rem .85rem;
    margin: 0;
    & {
        font-size: .875rem;
    }
    & dt {
        color: ${token.color.text.secondary};
    }
    & dd {
        margin: 0;
        overflow-wrap: anywhere;
    }
`;
