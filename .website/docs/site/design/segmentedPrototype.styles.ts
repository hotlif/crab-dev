import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    max-inline-size: 54rem;
    margin-inline: auto;
    & .crab-design-hero {
        min-height: auto;
        padding: .75rem clamp(.5rem, 2vw, 1.65rem) 0;
        border: 0;
        background: transparent;
    }
    & .crab-design-hero > div:first-child {
        max-width: 100%;
    }
    & :is(.crab-design-hero-art, .crab-design-status) {
        display: none;
    }
    & .crab-design-jump-links {
        display: flex;
        flex-wrap: wrap;
        gap: .4rem 1rem;
        margin-block-start: .65rem;
        font-size: .875rem;
    }
    & .crab-design-body {
        container-type: inline-size;
    }
    & #segmented-trend, & #segmented-overflow, & #segmented-rules {
        scroll-margin-block-start: 5rem;
    }
    & .crab-segmented-chart {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        gap: clamp(.18rem, 1cqi, .6rem);
        margin: 0;
        padding: 0;
        list-style: none;
        text-align: center;
    }
    & .crab-segmented-long-control {
        inline-size: max-content;
        max-inline-size: none;
    }
    &[data-prototype-design="crab"] .crab-segmented-panel {
        border-color: transparent;
        border-radius: 1.35rem;
        background: ${token.color.surface.low};
    }
    &[data-prototype-design="crab"] .crab-segmented-toolbar {
        border-color: transparent;
        border-start-start-radius: inherit;
        border-start-end-radius: inherit;
        background: ${token.color.surface.container};
    }
    &[data-prototype-design="crab"] .crab-segmented-data {
        padding: 1rem clamp(.65rem, 3cqi, 1.4rem);
    }
    &[data-prototype-design="crab"] .crab-segmented-period {
        min-inline-size: min(100%, 12rem);
    }
    @container (max-width: 24rem) {
        & .crab-segmented-toolbar {
            padding: .7rem;
        }
    }
    @media (forced-colors: active) {
        & .crab-segmented-bar {
            forced-color-adjust: none;
            background: CanvasText;
        }
    }
`;

export const segmentedPanel = css`
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
`;

export const segmentedToolbar = css`
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: .75rem 1rem;
    padding: .9rem 1rem;
    border-block-end: 1px solid ${token.color.border.subtle};
`;

export const segmentedData = css`
    display: grid;
    gap: .8rem;
    padding: 1rem;
`;

export const segmentedStats = css`
    display: grid;
    gap: .2rem;
    & strong {
        font-size: 1.45rem;
        font-variant-numeric: tabular-nums;
    }
`;

export const segmentedDetail = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    line-height: 1.45;
    overflow-wrap: anywhere;
`;

export const segmentedRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        line-height: 1.45;
        overflow-wrap: anywhere;
    }
    & {
        padding: .85rem 1rem;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .5rem 1rem;
        margin-block: .8rem 0;
    }
    & dt {
        font-size: .875rem;
        font-weight: 650;
    }
    & dd {
        margin: 0;
    }
    @container (max-width: 24rem) {
        & dl {
            grid-template-columns: minmax(0, 1fr);
            gap: .24rem;
        }
        & dd + dt {
            margin-block-start: .35rem;
        }
    }
`;

export const segmentedChart = css`
    & li {
        display: grid;
        grid-template-rows: auto clamp(5rem, 15cqi, 8rem) auto;
        gap: .25rem;
        min-inline-size: 0;
    }
`;

export const segmentedCount = css`
    font-size: .75rem;
    font-variant-numeric: tabular-nums;
    & {
        grid-row: 1;
        font-weight: 650;
    }
`;

export const segmentedTick = css`
    font-size: .75rem;
    font-variant-numeric: tabular-nums;
    & {
        grid-row: 3;
        color: ${token.color.text.secondary};
        overflow-wrap: anywhere;
    }
`;

export const segmentedPlot = css`
    grid-row: 2;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    border-block-end: 1px solid ${token.color.border.subtle};
`;

export const segmentedBar = css`
    inline-size: clamp(.45rem, 55%, 2.4rem);
    border-start-start-radius: .3rem;
    border-start-end-radius: .3rem;
    background: ${token.color.brand.primary};
`;

export const segmentedOverflowPanel = css`
    padding: .85rem 1rem;
    & {
        display: grid;
        gap: .5rem;
    }
    & strong {
        color: ${token.color.text.primary};
    }
`;

export const segmentedOverflowScroll = css`
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scroll-padding-inline: .5rem;
    padding: .7rem .5rem;
    margin-inline: -.5rem;
`;

export const segmentedPeriod = css`
    @container (max-width: 24rem) {
        & {
            inline-size: 100%;
        }
    }
`;
