import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const pickerPrototype = css`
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
    &[data-prototype-design="crab"] .crab-picker-panel {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-picker-panel {
            border-color: CanvasText;
        }
    }
`;

export const pickerLayout = css`
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(15rem, 1fr);
    align-items: start;
    gap: .8rem;
    & .crab-picker-heading {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: .55rem .75rem;
    }
    @container (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const pickerPanel = css`
    display: grid;
    gap: .85rem;
    padding: clamp(.85rem, 2.3cqi, 1.35rem);
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & > :is(button, a) {
        justify-self: start;
    }
    & :is(h3, p) {
        margin: 0;
    }
`;

export const pickerActions = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .55rem .75rem;
`;

export const pickerHeading = css`
    justify-content: space-between;
`;

export const pickerSupport = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
`;

export const pickerRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
    }
    & {
        display: grid;
        gap: .42rem;
        margin: 0;
    }
    & > div {
        display: grid;
        grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr);
        gap: .25rem .75rem;
        align-items: baseline;
    }
    & dd {
        margin: 0;
        overflow-wrap: anywhere;
    }
`;

export const pickerRange = css`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: .55rem;
    @container (max-width: 26rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const pickerManual = css`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: .55rem;
    & {
        grid-template-columns: minmax(0, 1fr) auto;
    }
    @container (max-width: 26rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
        & > button {
            justify-self: start;
        }
    }
`;

export const pickerColorPreviews = css`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: .45rem;
`;

export const pickerChart = css`
    margin: 0;
    min-inline-size: 0;
    padding: .5rem;
    border: 1px solid ${token.color.border.subtle};
    border-radius: .55rem;
    background: Canvas;
    color: CanvasText;
    color-scheme: light;
    &[data-chart-mode="dark"] {
        color-scheme: dark;
    }
    & figcaption {
        font-size: .78rem;
    }
    & ul {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: .18rem;
        block-size: 7rem;
        margin: .5rem 0 0;
        padding: 0;
        list-style: none;
    }
    & li {
        display: grid;
        grid-template-rows: 1rem minmax(0, 1fr) 1rem;
        align-items: end;
        justify-items: center;
        min-inline-size: 0;
        font-size: .65rem;
        font-variant-numeric: tabular-nums;
    }
    & li i {
        inline-size: min(80%, 1.55rem);
        border-start-start-radius: .2rem;
        border-start-end-radius: .2rem;
    }
    @media (forced-colors: active) {
        & li i {
            border: 1px solid CanvasText;
        }
    }
`;

export const pickerOccurrences = css`
    margin: 0;
    padding-inline-start: 1.3rem;
    & > li {
        padding-block: .3rem;
        font-variant-numeric: tabular-nums;
    }
    & > li + li {
        border-block-start: 1px solid ${token.color.border.subtle};
    }
`;

export const pickerReadonly = css`
    border-block-start: 1px solid ${token.color.border.subtle};
    & {
        display: grid;
        gap: .65rem;
        padding-block-start: .7rem;
    }
`;
