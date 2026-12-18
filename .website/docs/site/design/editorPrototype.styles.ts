import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const editorPrototype = css`
    max-inline-size: 71rem;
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
    &[data-prototype-design="crab"] .crab-editor-stage {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-editor-stage {
            border-color: CanvasText;
        }
    }
`;

export const editorStage = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: .8rem;
    min-inline-size: 0;
    padding: clamp(.75rem, 2.3cqi, 1.25rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & > :is(button, a) {
        justify-self: start;
    }
`;

export const editorActions = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .45rem .65rem;
`;

export const editorStatus = css`
    margin: 0;
    color: ${token.color.text.secondary};
    font-size: .875rem;
    overflow-wrap: anywhere;
    & {
        min-block-size: 1.45rem;
    }
`;

export const editorRules = css`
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

export const editorHint = css`
    margin: 0;
    color: ${token.color.text.secondary};
    font-size: .875rem;
    overflow-wrap: anywhere;
`;

export const editorViewport = css`
    box-sizing: border-box;
    display: grid;
    width: 100%;
    min-height: 15rem;
    min-width: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.radius.md};
    background: ${token.color.surface.content};
    overflow: hidden;
    position: relative;
    & > canvas {
        display: block;
    }
    &:focus-visible {
        outline: 2px solid ${token.color.border.focus};
        outline-offset: 3px;
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
        &:focus-visible {
            outline-color: Highlight;
        }
    }
`;

export const editorNode = css`
    &:focus-visible {
        outline: 2px solid ${token.color.border.focus};
        outline-offset: 3px;
    }
    @media (forced-colors: active) {
        &:focus-visible {
            outline-color: Highlight;
        }
    }
`;

export const editorPlaceholder = css`
    min-block-size: 16rem;
    display: grid;
    align-items: center;
    padding: .8rem;
`;

export const editorModebar = css`
    display: flex;
    flex-wrap: wrap;
    gap: .45rem .65rem;
    align-items: center;
`;

export const editorPdfEditor = css`
    block-size: 31rem;
    min-inline-size: 0;
    max-inline-size: 100%;
    @container (max-width: 24rem) {
        & {
            block-size: 24rem;
        }
    }
`;

export const editorPdfShell = css`
    min-inline-size: 0;
`;

export const editorViewStatus = css`
    font-variant-numeric: tabular-nums;
`;
