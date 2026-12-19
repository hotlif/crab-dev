import { css } from '@crab-dev/css';
import { TokenVars as buttonVars } from '@crab-dev/rc-button';
import semantic from '@crab-dev/rc-token-semantic';
import token from '../token.js';

export const frame = css`
    display: flex;
    flex-direction: column;
`;

export const content = css`
    display: flex;
    flex-direction: column;
    min-height: 0;
`;

export const body = css`
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
`;

export const panel = css`
    display: flex;
    flex-direction: column;
    min-height: 0;
    color: ${semantic.color.text.primary};
    font-size: ${token.panel['font-size']};
    width: calc(14 * ${token.cell.content.width} + ${semantic.space['section-gap']});
    max-width: ${token.panel['max-width']};
    @media (pointer: coarse) { width: calc(14 * ${token.cell.touch.width} + ${semantic.space['section-gap']}); }
    &[data-compact] { width: calc(7 * ${token.cell.content.width} + ${semantic.space['section-gap']}); }
    @media (pointer: coarse) { &[data-compact] { width: calc(7 * ${token.cell.touch.width}); } }
`;

export const calendar = css`
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    column-gap: ${semantic.space['section-gap']};
`;

export const heading = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-align: center;
    gap: ${semantic.space['inline-gap']};
    margin-block-start: ${semantic.space['component-gap']};
    font-weight: ${semantic.font.weight.heading};
    line-height: ${token.header['line-height']};
`;

export const presets = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${semantic.space['inline-gap']};
    &:empty { display: none; }
`;

export const day = css`
    && {
        width: 100%;
        min-width: 0;
        padding: 0;
        /* Seven contiguous touch targets share a row. An oversized hit box
           would steal presses from the adjoining day on a narrow screen. */
        ${buttonVars['root.touch.min-width']}: 100%;
        ${buttonVars['root.outline-offset-focus']}: calc(-1 * var(${buttonVars['root.outline-width-focus']}, 3px));
    }
    &&[data-in-range]:not([aria-pressed="true"]) {
        color: ${semantic.color.brand['on-container']};
        background-color: ${semantic.color.brand.container};
        border-radius: 0;
        @media (forced-colors: active) { text-decoration: underline; }
    }
`;

export const footer = css`
    flex-shrink: 0;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    flex-wrap: wrap;
    gap: ${token.action.bar.gap};
    margin-block-start: ${token.action.bar['margin-top']};
`;

export const summary = css`
    margin-inline-end: auto;
    font-size: ${semantic.font.size.caption};
    color: ${semantic.color.text.secondary};
    font-variant-numeric: tabular-nums;
    line-height: ${token.header['line-height']};
`;

export const times = css`
    margin-block-start: ${semantic.space['component-gap']};
    display: grid;
    gap: ${semantic.space['component-gap']};
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
    align-items: start;
`;

export const field = css`
    & > input { text-overflow: ellipsis; }
`;
