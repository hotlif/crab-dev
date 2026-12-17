import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    --crab-slider-surface: ${token.color.surface.content};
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
    &[data-prototype-design="crab"] {
        --crab-slider-surface: ${token.color.surface.low};
    }
    &[data-prototype-design="crab"] .crab-slider-panel {
        border-color: transparent;
    }
`;

export const sliderLayout = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
    gap: .8rem;
    align-items: start;
    @container (max-width: 41rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const sliderPanel = css`
    display: grid;
    gap: .85rem;
    min-inline-size: 0;
    padding: clamp(.9rem, 2.5cqi, 1.4rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: var(--crab-slider-surface);
`;

export const sliderHeading = css`
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: .25rem .75rem;
    align-items: baseline;
`;

export const sliderCurrent = css`
    font-size: 1.5rem;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
`;

export const sliderControl = css`
    & p {
        font-size: .875rem;
        color: ${token.color.text.secondary};
    }
    & > button {
        justify-self: start;
    }
`;

export const sliderChart = css`
    & p {
        font-size: .875rem;
        color: ${token.color.text.secondary};
    }
`;

export const sliderRules = css`
    & dd {
        font-size: .875rem;
        color: ${token.color.text.secondary};
    }
    & > a {
        justify-self: start;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .5rem 1rem;
        margin: 0;
    }
    & dd {
        margin: 0;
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

export const sliderTrackArea = css`
    margin-inline: .45rem;
`;

export const sliderDisabled = css`
    & > [role="slider"] {
        margin-inline: .45rem;
    }
    & {
        max-inline-size: 31rem;
    }
`;

export const sliderScale = css`
    color: ${token.color.text.secondary};
    font-size: .75rem;
    font-variant-numeric: tabular-nums;
    & {
        display: flex;
        justify-content: space-between;
    }
`;

export const sliderAxis = css`
    color: ${token.color.text.secondary};
    font-size: .75rem;
    font-variant-numeric: tabular-nums;
    & {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        text-align: end;
    }
`;

export const sliderGraph = css`
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: .55rem;
    margin-block-end: 1.35rem;
`;

export const sliderPlot = css`
    position: relative;
    block-size: clamp(7.5rem, 24cqi, 10.5rem);
    border-block-end: 1px solid ${token.color.border.subtle};
`;

export const sliderThresholdLine = css`
    position: absolute;
    z-index: 2;
    inset-inline: 0;
    border-block-start: 1px dashed ${token.color.feedback.error.text};
    pointer-events: none;
`;

export const sliderBars = css`
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: clamp(.15rem, 1cqi, .65rem);
    block-size: 100%;
    padding: 0;
    margin: 0;
    list-style: none;
    text-align: center;
    & li {
        position: relative;
        display: grid;
        justify-items: center;
        align-items: end;
        min-inline-size: 0;
    }
    & [data-threshold-crossed="true"] .crab-slider-bar {
        background: ${token.color.feedback.error.text};
    }
`;

export const sliderBar = css`
    position: relative;
    inline-size: min(70%, 2.35rem);
    background: ${token.color.brand.primary};
    border-start-start-radius: .24rem;
    border-start-end-radius: .24rem;
    & > span {
        font-size: .69rem;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }
    & > span {
        position: absolute;
        z-index: 3;
        inset-inline: 0;
        inset-block-start: -1.2em;
        font-weight: 650;
        background: var(--crab-slider-surface);
    }
`;

export const sliderTime = css`
    font-size: .69rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    & {
        position: absolute;
        inset-block-start: calc(100% + .25rem);
        color: ${token.color.text.secondary};
    }
`;

export const sliderLegend = css`
    display: flex;
    align-items: baseline;
    gap: .45rem;
    & span {
        flex: 0 0 1rem;
        border-block-start: 1px dashed ${token.color.feedback.error.text};
    }
`;
