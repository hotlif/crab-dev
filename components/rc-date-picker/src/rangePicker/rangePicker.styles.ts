import { css } from '@crab-dev/css';
import { TokenVars as buttonVars } from '@crab-dev/rc-button';
import semantic from '@crab-dev/rc-token-semantic/token';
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

export const actions = css`
    display: flex;
    flex: none;
    gap: ${token.action.bar.gap};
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
    padding-block-start: ${semantic.space['component-gap']};
    border-block-start: 1px solid ${semantic.color.border.subtle};
    display: grid;
    gap: ${semantic.space['component-gap']};
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
`;

export const timeGroup = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.time.input.label.gap};
    color: ${semantic.color.text.secondary};
    font-size: ${semantic.field.label['font-size']};
    line-height: ${token.time.input.label.height};
    &:focus-within { color: ${semantic.field.label['color-focus']}; }
    &:has([data-invalid]) { color: ${token.time.input['color-error']}; }
`;

export const timeControl = css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: ${semantic.space['inline-gap']};
    padding: ${semantic.space['inline-gap']};
    border: 1px solid ${semantic.color.border.subtle};
    background-color: ${token.time.input.background};
    border-radius: ${token.time.input['border-radius']};
    transition: border-color ${semantic.motion.interaction};
    &:hover { border-color: ${semantic.color.border.hover}; }
    &:focus-within { border-color: ${token.time.input['outline-color']}; }
    &[data-invalid] { border-color: ${token.time.input['color-error']}; }
    cursor: text;
    & > svg { flex: none; }
    &[data-invalid] [data-field-control]:focus-within { outline-color: ${token.time.input['color-error']}; }
    @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const segments = css`
    display: flex;
    align-items: center;
    min-width: 0;
    color: ${token.time.input.color};
    font-size: ${semantic.font.size.subhead};
    font-weight: ${token.time.input['font-weight']};
    & [data-field-control] {
        width: ${token.time.action.width};
        border-radius: ${semantic.shape.control};
        @media (pointer: coarse) { width: ${semantic.size['touch-target']}; }
    }
    & [data-field-control]:focus-within {
        background-color: ${token.time.input['background-selected']};
        color: ${token.time.input['color-selected']};
        outline-offset: calc(-1 * ${token.time.input['outline-width']});
    }
    & input::selection {
        background-color: ${token.root['background-color-selected']};
        color: ${token.root['color-selected']};
    }
    & input {
        text-align: center;
        font-variant-numeric: tabular-nums;
        color: inherit;
        min-height: ${token.time.action.width};
        @media (pointer: coarse) { min-height: ${semantic.size['touch-target']}; }
    }
`;

export const timeError = css`
    color: ${token.time.input['color-error']};
    font-size: ${token.time.support['font-size']};
    line-height: ${token.time.support['line-height']};
`;

export const field = css`
    & > input { text-overflow: ellipsis; }
`;
