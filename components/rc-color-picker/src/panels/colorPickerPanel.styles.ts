import { css } from '@crab-dev/css';
import { CanonicalTokenVars as TokenVars } from '@crab-dev/rc-slider';
import token from '../token.js';

export const sliderContainerStyle = css`
    display: grid;
    grid-template-columns: ${token.panel.slider.label.width} minmax(0, 1fr);
    align-items: center;
    gap: ${token.panel.slider.container.gap};
    > label {
        font-size: ${token.panel.slider.label['font-size']};
        font-weight: ${token.panel.slider.label['font-weight']};
        line-height: ${token.panel.slider.label['line-height']};
        overflow-wrap: anywhere;
    }
    > div {
        min-width: 0;
    }
`;

export const commonSliderStyle = css`
    --color-picker-gradient-direction: to right;
    &:dir(rtl) {
        --color-picker-gradient-direction: to left;
    }
    ${TokenVars['rail.height']}: ${token.panel.rail.height};
    ${TokenVars['thumb.stroke-color']}: ${token.slider.thumb['stroke-color']};
    ${TokenVars['rail.fill-active']}: transparent;
    ${TokenVars['thumb.fill']}: transparent;
    > [data-slot='slider-rail'] {
        inset-inline: 0;
        border-radius: var(${TokenVars['rail.border-radius']});
    }
`;

export const rootStyle = css`
    container-type: inline-size;
    color: ${token.panel.text.color};
    font-size: ${token.swatch.group.label['font-size']};
    min-width: min(${token.panel['min-width']}, 100%);
    width: ${token.panel['min-width']};
    max-width: 100%;
    display: flex;
    flex-direction: column;
    gap: ${token.panel.gap};
`;

export const comparisonStyle = css`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(max-content, 1.15fr);
    align-items: end;
    margin-inline: calc(${token.panel.plane.marker.width} / 2);
    margin-block: ${token.panel.gap};
    color: ${token.panel.muted.color};
    line-height: 1.4;
    > span:nth-child(2) > span:last-child {
        border-start-end-radius: ${token.swatch['border-radius']};
        border-end-end-radius: ${token.swatch['border-radius']};
    }
`;

export const restoreStyle = css`
    && {
        width: 100%;
        height: auto;
        padding: 0;
        border-radius: ${token.swatch['border-radius']};
        font: inherit;
    }
    && > span:last-child {
        width: 100%;
    }
    &:focus-visible {
        z-index: 1;
    }
`;

export const sampleStyle = css`
    display: grid;
    gap: ${token.panel.gap};
    > span:first-child {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: ${token.panel.gap};
    }
    > span:last-child {
        background: repeating-conic-gradient(
                ${token.panel.checker.color} 0% 25%,
                transparent 0% 50%
            )
            top left / 8px 8px;
    }
    button & > span:last-child {
        border-start-start-radius: ${token.swatch['border-radius']};
        border-end-start-radius: ${token.swatch['border-radius']};
    }
`;

export const previewStyle = css`
    display: block;
    forced-color-adjust: none;
    width: ${token.panel.preview.width};
    height: ${token.panel.preview.height};
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px
        color-mix(in oklab, ${token.panel.preview['border-color']} 40%, transparent);
    margin-top: ${token.panel.preview['margin-top']};
`;

export const contrastStyle = css`
    display: grid;
    justify-items: end;
    gap: ${token.panel.gap};
    padding-inline-start: ${token.panel.slider.container.gap};
    > span {
        display: inline-flex;
        align-items: center;
        gap: ${token.panel.gap};
        > span {
            width: 0.8em;
            height: 0.8em;
            border-radius: 50%;
            border: 1px solid ${token.panel.preview['border-color']};
            forced-color-adjust: none;
        }
    }
    > bdi {
        font-size: 1.125em;
        font-variant-numeric: tabular-nums;
        line-height: ${token.panel.preview.height};
    }
`;

export const channelsStyle = css`
    display: grid;
    gap: 0;
    &:lang(zh) > div {
        grid-template-columns: 3.5em minmax(0, 1fr);
    }
`;
