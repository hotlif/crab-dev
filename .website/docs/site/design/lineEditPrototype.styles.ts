import { css } from "@crab-dev/css";
import { TokenVars as field } from "@crab-dev/rc-line-edit";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    & .crab-design-body {
        container-type: inline-size;
    }
    & [data-field-control]:not([aria-disabled="true"]) {
        cursor: text;
    }
    & [data-field-control] > [data-field-suffix] > .crab-line-edit-clear {
        padding: 0;
        min-inline-size: var(${field["action.min-width"]});
        block-size: var(${field["action.height"]});
        color: ${token.color.text.secondary};
    }
    @media (pointer: coarse) {
        & [data-field-control] > [data-field-suffix] > .crab-line-edit-clear {
            min-inline-size: ${token.size["touch-target"]};
            block-size: ${token.size["touch-target"]};
        }
    }
    & #line-edit-placeholder {
        scroll-margin-block-start: 5rem;
    }
    & .crab-line-edit-samples h3 {
        font-size: .95rem;
    }
`;

export const lineEditBoard = css`
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(13rem, 1fr);
    align-items: stretch;
    gap: 1rem;
    @container (max-width: 40rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const lineEditForm = css`
    background: ${token.color.surface.content};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    min-inline-size: 0;
    overflow-wrap: anywhere;
    & {
        display: grid;
        align-content: start;
        gap: 1rem;
        padding: clamp(.9rem, 2.2cqi, 1.5rem);
    }
`;

export const lineEditControls = css`
    background: ${token.color.surface.content};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    min-inline-size: 0;
    overflow-wrap: anywhere;
    & {
        display: grid;
        align-content: start;
        gap: 1rem;
        padding: clamp(.9rem, 2.2cqi, 1.5rem);
    }
    & {
        background: ${token.color.surface.low};
    }
    & .crab-design-actions {
        gap: .55rem;
    }
`;

export const lineEditSamples = css`
    & > div {
        background: ${token.color.surface.content};
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        min-inline-size: 0;
        overflow-wrap: anywhere;
    }
    & {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: .8rem;
    }
    & > div {
        display: grid;
        align-content: start;
        gap: .85rem;
        padding: 1rem;
    }
    @container (max-width: 48rem) {
        & {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }
    @container (max-width: 28rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const lineEditRules = css`
    background: ${token.color.surface.content};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    min-inline-size: 0;
    overflow-wrap: anywhere;
    & {
        padding: clamp(.9rem, 2.2cqi, 1.5rem);
    }
    & dl {
        display: grid;
        grid-template-columns: minmax(6rem, .18fr) minmax(0, 1fr);
        row-gap: .65rem;
        column-gap: 1rem;
        margin-block-end: 0;
        font-size: .875rem;
    }
    & dt {
        font-weight: 650;
    }
    & dd {
        margin: 0;
        color: ${token.color.text.secondary};
    }
    @container (max-width: 28rem) {
        & dl {
            grid-template-columns: minmax(0, 1fr);
        }
        & dl {
            row-gap: .3rem;
        }
        & dd + dt {
            margin-block-start: .45rem;
        }
    }
`;

export const lineEditFields = css`
    display: grid;
    align-items: start;
    gap: 1rem;
    min-inline-size: 0;
`;

export const lineEditCounted = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: .5rem;
    row-gap: ${token.field.layout['row-gap']};
    min-inline-size: 0;
    & > [data-field-root] {
        grid-column: 1 / -1;
        grid-row: 1 / 4;
        grid-template-columns: subgrid;
        grid-template-rows: subgrid;
    }
    & > [data-field-root] > [data-field-control] {
        grid-column: 1 / -1;
    }
`;

export const lineEditFieldSupport = css`
    grid-column: 2;
    grid-row: 3;
    font-size: ${token.typography.body.small["font-size"]};
    line-height: ${token.typography.body.small["line-height"]};
    color: ${token.color.text.secondary};
    font-variant-numeric: tabular-nums;
`;

export const lineEditCount = css`
    white-space: nowrap;
`;

export const lineEditFooter = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .75rem;
    border-block-start: 1px solid ${token.color.border.subtle};
    padding-block-start: .85rem;
    & p {
        flex: 1 1 7rem;
        min-block-size: 1.3em;
        color: ${token.color.feedback.success.text};
        font-size: .875rem;
    }
    & > .crab-design-actions {
        margin-inline-start: auto;
    }
`;

export const lineEditReadout = css`
    margin: 0;
    border-block-start: 1px solid ${token.color.border.subtle};
    padding-block-start: .8rem;
    & dt {
        color: ${token.color.text.secondary};
        font-size: .8125rem;
    }
    & dd {
        margin: .25rem 0 0;
        font-weight: 600;
    }
`;

export const lineEditAffix = css`
    color: ${token.color.text.secondary};
    font-size: .8125rem;
`;
