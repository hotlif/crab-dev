import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";
import { docs } from "./metrics.js";

export const documentState = css`
    min-width: 0;
    min-height: calc(100dvh - ${docs.header});
    padding: ${globalToken.space[8]} ${globalToken.space[6]};
    background: ${token.color.surface.content};
    @media (max-width: 599px) {
        & {
            padding: ${globalToken.space[4]};
        }
    }
`;

export const documentStatePanel = css`
    display: grid;
    gap: ${globalToken.space[6]};
    width: 100%;
    max-width: 48rem;
    margin: clamp(${globalToken.space[4]}, 8dvh, ${globalToken.space[20]}) auto;
    padding: ${globalToken.space[8]};
    border: ${globalToken.space.px} solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    @media (max-width: 599px) {
        & {
            margin-block: ${globalToken.space[4]};
            padding: ${globalToken.space[6]};
        }
        & .crab-docs-feedback-actions {
            align-items: stretch;
            flex-direction: column;
        }
        & .crab-docs-feedback-actions :is(a,button) {
            width: 100%;
            justify-content: center;
        }
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const documentStateMessage = css`
    display: grid;
    gap: ${globalToken.space[4]};
    & h1 {
        margin: 0;
        color: ${token.color.text.primary};
        font-size: ${token.typography.headline.medium["font-size"]};
        line-height: ${token.typography.headline.medium["line-height"]};
        font-weight: ${token.typography.headline.medium["font-weight"]};
        overflow-wrap: anywhere;
    }
    & p {
        max-width: 60ch;
        margin: 0;
        color: ${token.color.text.secondary};
        font-size: ${token.typography.body.large["font-size"]};
        line-height: ${token.typography.body.large["line-height"]};
        overflow-wrap: anywhere;
    }
`;

export const documentStateLabel = css`
    font-size: ${token.typography.label.large["font-size"]};
    line-height: ${token.typography.label.large["line-height"]};
    color: ${token.color.text.secondary};
`;

export const feedback = css`
    display: grid;
    min-width: 0;
    gap: ${globalToken.space[4]};
    margin-block: ${globalToken.space[4]};
`;

export const feedbackActions = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${globalToken.space[3]};
    min-width: 0;
    & :is(a,button) {
        max-width: 100%;
        height: auto;
        min-height: ${token.size.control};
        white-space: normal;
        text-align: start;
    }
    @media (pointer: coarse) {
        & :is(a,button) {
            min-height: ${token.size["touch-target"]};
        }
    }
`;

export const emptyFeedback = css`
    min-width: 0;
    padding: ${globalToken.space[6]};
    margin-block: ${globalToken.space[4]};
    border: ${globalToken.space.px} solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & .crab-docs-feedback-actions {
        justify-content: center;
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const errorDetails = css`
    min-width: 0;
    max-width: 100%;
    border: ${globalToken.space.px} solid ${token.color.border.subtle};
    border-radius: ${token.shape.control};
    color: ${token.color.text.secondary};
    & > summary {
        display: flex;
        align-items: center;
        min-height: ${token.size.control};
        padding: ${globalToken.space[2]} ${globalToken.space[3]};
        cursor: pointer;
        font-size: ${token.font.size.caption};
        font-weight: ${token.font.weight.body};
    }
    &[open] .crab-docs-error-details-marker::before {
        content: "−";
    }
    & > pre {
        margin: 0;
        max-height: 16rem;
        padding: ${globalToken.space[3]};
        border-top: ${globalToken.space.px} solid ${token.color.border.subtle};
        overflow: auto;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: ${token.font.size.caption}/1.7 ${globalToken.font.family.mono};
    }
    @media (pointer: coarse) {
        & > summary {
            min-height: ${token.size["touch-target"]};
        }
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const errorDetailsMarker = css`
    margin-inline-end: ${globalToken.space[2]};
    &::before {
        content: "+";
    }
`;

export const copyFeedback = css`
    margin-block: ${globalToken.space[3]};
    font-size: ${token.font.size.body};
    line-height: 1.7;
    color: ${token.color.text.secondary};
    overflow-wrap: anywhere;
`;

export const searchScroll = css`
    & > .crab-docs-empty-feedback {
        margin: ${globalToken.space[2]} 0;
        padding: ${globalToken.space[6]} ${globalToken.space[4]};
    }
`;
