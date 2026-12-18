import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const feedbackPrototype = css`
    max-inline-size: 60rem;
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
    &[data-prototype-design="crab"] .crab-feedback-panel {
        background: ${token.color.surface.low};
        border-color: transparent;
    }
    &[data-prototype-design="crab"] .crab-feedback-toast-location {
        justify-items: center;
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-feedback-panel {
            border-color: CanvasText;
        }
    }
`;

export const feedbackPanel = css`
    display: grid;
    gap: .85rem;
    padding: clamp(.8rem, 2.4cqi, 1.35rem);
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

export const feedbackForm = css`
    display: grid;
    gap: .65rem;
`;

export const feedbackNoticeList = css`
    display: grid;
    justify-items: start;
    gap: .18rem;
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const feedbackNoticeActions = css`
    margin-block-start: .45rem;
`;

export const feedbackMessagePreview = css`
    grid-template-rows: auto 1fr;
    align-items: end;
`;

export const feedbackActions = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .45rem .65rem;
`;

export const feedbackToastContent = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .45rem .65rem;
`;

export const feedbackSupport = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    overflow-wrap: anywhere;
`;

export const feedbackRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & {
        display: grid;
        gap: .48rem;
        margin: 0;
    }
    & > div {
        display: grid;
        grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr);
        align-items: baseline;
        gap: .22rem .8rem;
    }
    & dd {
        margin: 0;
    }
    @container (max-width: 24rem) {
        & > div {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const feedbackVisibleStatus = css`
    padding-block: .65rem 0;
    border-block-start: 1px solid ${token.color.border.subtle};
    font-size: .875rem;
    overflow-wrap: anywhere;
`;

export const feedbackSr = css`
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    clip-path: inset(50%);
    overflow: hidden;
    white-space: nowrap;
`;

export const feedbackTwoCol = css`
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(12rem, 1fr);
    align-items: start;
    gap: .8rem;
    @container (max-width: 37rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const feedbackPreview = css`
    display: grid;
    align-items: start;
    gap: .6rem;
    min-inline-size: 0;
    min-block-size: 7rem;
    padding: .65rem;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const feedbackNoticeStack = css`
    display: grid;
    justify-items: start;
    min-inline-size: 0;
    padding-block-end: .65rem;
`;

export const feedbackToastLocation = css`
    display: grid;
    justify-items: start;
    min-inline-size: 0;
    padding-block-end: .65rem;
`;

export const feedbackTruncated = css`
    display: block;
    inline-size: 100%;
    max-inline-size: 15rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: start;
    font-family: monospace;
`;

export const feedbackPathButton = css`
    min-inline-size: 0;
    max-inline-size: 100%;
    justify-self: start;
`;

export const feedbackFullPath = css`
    margin: 0;
    padding: .5rem;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.radius.md};
    font-family: monospace;
    overflow-wrap: anywhere;
`;
