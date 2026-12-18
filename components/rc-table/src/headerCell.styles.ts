import { css } from "@crab-dev/css";
import token from "./token.js";

export const draggableStyle = css`
    cursor: grab;
    touch-action: pan-y;
    user-select: none;
    &:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
    &[data-picked] { opacity: ${token['column-drag']['opacity-dragging']}; }
    &:active {
        cursor: grabbing;
    }
`;

export const sortableRootStyle = css`
    cursor: ${token.sort.header.cursor};
    user-select: none;
`;

export const titleInnerBaseStyle = css`
    display: inline-flex;
    align-items: center;
    width: 100%;
    height: 100%;
    gap: ${token.header.gap};
    padding-inline: ${token.cell['padding-inline']};
    box-sizing: border-box;
    overflow: hidden;
`;

export const sortTitleInnerStyle = css`
    cursor: pointer;
    /* Reserve room for five glyphs and the sort controls before expanding the gutters. */
    &[role="button"] {
        padding-inline: min(${token.cell['padding-inline']}, max(${token['resize-handle'].width}, 50% - 2.5em - 16px));
    }
    &:dir(rtl) { flex-direction: row-reverse; }
    &:focus-visible {
        outline: ${token.root["outline-width-focus"]} solid ${token.root["outline-color-focus"]};
        outline-offset: calc(-1 * ${token.root["outline-width-focus"]});
    }
`;

export const sortIconWrapStyle = css`
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    gap: 2px;
`;

export const sortIconIdleStyle = css`
    color: ${token.sort.icon.color};
`;

export const sortIconActiveStyle = css`
    stroke: ${token.sort.icon['color-active']};
`;

export const sortBadgeStyle = css`
    font-size: ${token.sort.badge['font-size']};
    color: ${token.sort.badge.color};
    line-height: 1;
    font-variant-numeric: tabular-nums;
`;

export const fixedRightSpanStyle = css`
    box-shadow: inset 0 1px 0 ${token.root["border-color"]}, inset 1px 0 0 ${token.cell.separator["border-color"]};
`;

export const fixedRightSpanWithBottomStyle = css`
    box-shadow: inset 0 1px 0 ${token.root["border-color"]}, inset 1px 0 0 ${token.cell.separator["border-color"]}, inset 0 -1px 0 ${token.root["border-color"]};
`;

export const skipCellStyle = css`
    pointer-events: none;
`;

export const dropLineBaseStyle = css`
    position: absolute;
    top: 0;
    bottom: 0;
    width: ${token['column-drag'].indicator.width};
    background-color: ${token['column-drag'].indicator["background-color"]};
    pointer-events: none;
    z-index: 19;
`;

export const columnPreviewStyle = css`
    position: absolute;
    pointer-events: none;
    z-index: 20;
    padding: 0.375rem ${token.cell["padding-inline"]};
    white-space: nowrap;
    max-width: 60%;
    text-overflow: ellipsis;
    overflow: hidden;
    border-radius: ${token["row-edit"].card["border-radius"]};
    border: 1px solid ${token['column-drag'].indicator["background-color"]};
    background: ${token.header["background-color"]};
    box-shadow: ${token["row-edit"].card["box-shadow"]};
    &[data-invalid] { opacity: .6; border-color: currentColor; }
`;
