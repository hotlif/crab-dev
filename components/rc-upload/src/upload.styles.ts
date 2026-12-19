import { css } from '@crab-dev/css';
import token from './token.js';

export const rootStyle = css`
    box-sizing: border-box;
    inline-size: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.root.gap};
    min-inline-size: 0;
    color: ${token.root.color};
    font-size: ${token.root['font-size']};
    line-height: ${token.root['line-height']};
    overflow-wrap: anywhere;
`;

export const dropStyle = css`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${token.root.gap};
    padding: ${token.drop.padding};
    border: 1px dashed ${token.drop['border-color']};
    border-radius: ${token.drop['border-radius']};
    background: ${token.drop['background-color']};
    text-align: center;
    transition: background-color ${token.drop.transition}, border-color ${token.drop.transition};
    &:focus-within { border-color: ${token.drop['border-color-focus']}; }
    &[data-dragging] {
        border-color: ${token.drop['border-color-focus']};
        border-style: solid;
        background: ${token.drop['background-color-active']};
    }
    @media (forced-colors: active) { &[data-dragging] { border-color: Highlight; } }
    @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const hintStyle = css`
    color: ${token.hint.color};
    font-size: ${token.hint['font-size']};
    font-variant-numeric: tabular-nums;
`;

export const listStyle = css`
    list-style: none;
    padding: 0;
    margin: 0;
    &:empty { display: none; }
`;

export const rowStyle = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: ${token.root.gap};
    padding-block: ${token.row.padding};
    & + li { border-block-start: 1px solid ${token.row['border-color']}; }
`;

export const contentStyle = css`
    flex: 1 1 9rem;
    min-inline-size: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.root.gap};
`;

export const actionsStyle = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${token.root.gap};
    margin-inline-start: auto;
`;

export const previewStyle = css`
    inline-size: ${token.preview.width};
    block-size: ${token.preview.width};
    object-fit: cover;
    border-radius: ${token.preview['border-radius']};
`;

export const errorStyle = css`
    color: ${token.row['color-error']};
`;

export const successStyle = css`
    color: ${token.success.color};
`;
