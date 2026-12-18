import { css } from "@crab-dev/css";
import { TokenVars as buttonVars } from "@crab-dev/rc-button";
import token from "@crab-dev/rc-token-semantic";

export const matrix = css`
    min-width: 0;
    container: button-matrix / inline-size;
    scroll-margin-block-start: 5rem;
    & .crab-design-states .crab-design-swatch:is([data-state="hover"], [data-state="press"]) button {
        --crab-sample-layer: color-mix(in srgb, var(--crab-sample-ink, currentColor) var(--crab-sample-tint), transparent);
        background-image: linear-gradient(var(--crab-sample-layer), var(--crab-sample-layer));
    }
    @media (forced-colors: active) {
        & .crab-design-states .crab-design-swatch[data-state] button {
            background-image: none;
        }
        & .crab-design-swatch[data-state="focus"] button {
            outline-color: Highlight;
        }
    }
`;

export const states = css`
    width: 100%;
    margin: 0;
    border-spacing: 0;
    background: ${token.color.surface.content};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    overflow: hidden;
    font-size: .85rem;
    & :is(th, td) {
        padding: .7rem .35rem;
        text-align: center;
        vertical-align: middle;
    }
    & tr > :first-child {
        padding-inline-start: 1rem;
        text-align: start;
    }
    & thead {
        color: ${token.color.text.secondary};
        background: ${token.color.surface.low};
    }
    & thead th {
        font-size: .78rem;
        font-weight: 550;
    }
    & tbody :is(td, th) {
        border-block-start: 1px solid ${token.color.border.subtle};
    }
    & tbody th {
        font-weight: 600;
    }
    & th small {
        display: block;
        font-size: .72rem;
        font-weight: 400;
    }
    @container button-matrix (max-width: 55rem) {
        &, & tbody {
            display: grid;
        }
        & {
            border: 0;
            border-radius: 0;
            background: transparent;
            overflow: visible;
        }
        & tbody {
            gap: .65rem;
        }
        & thead {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
        }
        & tbody tr {
            display: grid;
            grid-template-columns: repeat(6,minmax(0,1fr));
            border: 1px solid ${token.color.border.subtle};
            border-radius: ${token.shape.card};
            background: ${token.color.surface.content};
            overflow: hidden;
        }
        & tbody th {
            grid-column: 1/-1;
            padding-block: .55rem;
            border: 0;
            background: ${token.color.surface.low};
        }
        & th small {
            display: inline;
            margin-inline-start: .5rem;
        }
        & td {
            display: grid;
            justify-items: center;
            align-items: center;
            gap: .55rem;
            padding-block: .65rem .85rem;
        }
    }
    @container button-matrix (max-width: 40rem) {
        & tbody tr {
            grid-template-columns: repeat(3,minmax(0,1fr));
        }
    }
    @container button-matrix (max-width: 20rem) {
        & tbody tr {
            grid-template-columns: repeat(2,minmax(0,1fr));
        }
    }
`;

export const cellLabel = css`
    display: none;
    @container button-matrix (max-width: 55rem) {
        & {
            display: block;
            color: ${token.color.text.secondary};
            font-size: .72rem;
        }
    }
`;

export const swatch = css`
    &, & > span {
        display: inline-flex;
        vertical-align: middle;
    }
    & {
        pointer-events: none;
    }
    &[data-state="hover"] {
        --crab-sample-tint: calc(var(${buttonVars["state-layer.opacity-hover"]}, ${token.state.opacity.hover}) * 100%);
    }
    &[data-state="press"] {
        --crab-sample-tint: calc(var(${buttonVars["state-layer.opacity-active"]}, var(--crab-sample-active)) * 100%);
    }
    &[data-state="focus"] button {
        outline: var(${buttonVars["root.outline-width-focus"]}, 3px) solid var(${buttonVars["root.outline-color-focus"]}, ${token.color.secondary.primary});
        outline-offset: var(${buttonVars["root.outline-offset-focus"]}, 2px);
    }
    [data-prototype-design="crab"] &[data-state="focus"] button {
        --crab-sample-tint: calc(var(${buttonVars["state-layer.opacity-focus"]}, var(--crab-sample-focus)) * 100%);
    }
    @media (forced-colors: active) {
        &[data-state="press"] button {
            outline: 1px solid Highlight;
            outline-offset: -3px;
        }
    }
`;

export const workspace = css`
    &[data-prototype-design="crab"] .crab-design-swatch[data-state="focus"] button {
        --crab-sample-layer: color-mix(in srgb, var(--crab-sample-ink, currentColor) var(--crab-sample-tint), transparent);
        background-image: linear-gradient(var(--crab-sample-layer), var(--crab-sample-layer));
    }
    & .crab-design-swatch-note {
        border-inline: 1px solid var(--crab-prototype-rule);
        padding: .75rem 1rem;
        background: var(--crab-prototype-paper);
        color: ${token.color.text.secondary};
        font-size: .82rem;
    }
`;
