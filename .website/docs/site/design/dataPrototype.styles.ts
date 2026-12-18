import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const dataPrototype = css`
    max-inline-size: 72rem;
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
    &[data-prototype-design="crab"] .crab-data-stage {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-data-stage {
            border-color: CanvasText;
        }
    }
`;

export const dataStage = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: .7rem;
    min-inline-size: 0;
    padding: clamp(.75rem, 2.3cqi, 1.25rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & > :is(button, a) {
        justify-self: start;
    }
`;

export const dataActions = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .45rem .65rem;
`;

export const dataStatus = css`
    margin: 0;
    color: ${token.color.text.secondary};
    font-size: .875rem;
    overflow-wrap: anywhere;
    & {
        min-block-size: 1.45rem;
    }
`;

export const dataRules = css`
    & dd {
        margin: 0;
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & {
        display: grid;
        gap: .5rem;
        margin: 0;
    }
    & > div {
        display: grid;
        grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr);
        gap: .25rem .75rem;
        align-items: baseline;
    }
    @container (max-width: 24rem) {
        & > div {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const dataViewport = css`
    inline-size: 100%;
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.radius.md};
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const dataTablePro = css`
    inline-size: 100%;
    block-size: 31rem;
    min-inline-size: 0;
`;

export const dataTableValue = css`
    min-inline-size: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
`;

export const dataChart = css`
    padding: .6rem;
    min-inline-size: 0;
`;

export const dataChartUnit = css`
    margin: 0 0 .25rem;
    color: ${token.color.text.secondary};
    font-size: .75rem;
    text-align: end;
`;
