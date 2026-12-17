import { css, keyframes } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";
import { docs } from "./metrics.js";

// Keep heading geometry stable before the lazy document stylesheet arrives.
const docsPageProgressFrames = keyframes`
    from { transform: translateX(-100%); }
    to { transform: translateX(315%); }
`;

export const pageHero = css`
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: ${token.space["stack-gap"]};
    :is(.crab-docs-page[data-reading="true"], .crab-docs-page-placeholder) & {
        max-width: ${docs.article};
        margin-inline: auto;
        padding-inline: ${globalToken.space[6]};
    }
    @media (max-width: 599px) {
        :is(.crab-docs-page[data-reading="true"], .crab-docs-page-placeholder) & {
            padding-inline: ${globalToken.space[3]};
        }
    }
`;

export const layout = css`
    & .crab-docs-page-heading {
        display: grid;
        grid-template-columns: minmax(0,1fr);
        padding-block: ${globalToken.space[4]} ${globalToken.space[3]};
        gap: ${globalToken.space[2]};
        margin: 0;
    }
    & .crab-docs-page-heading h1 {
        margin: 0;
        font-size: clamp(1.875rem,2.6vw,2.375rem);
        line-height: 1.24;
        font-weight: ${token.font.weight.strong};
        letter-spacing: -.025em;
        text-wrap: balance;
        overflow-wrap: anywhere;
    }
    & .crab-docs-page-heading > p {
        margin: 0;
        max-width: 64ch;
        font-size: ${token.typography.body.large["font-size"]};
        line-height: ${token.typography.body.large["line-height"]};
        color: ${token.color.text.secondary};
        text-wrap: pretty;
    }
    @media (max-width: 599px) {
        & .crab-docs-page-heading {
            padding-block: ${globalToken.space[4]};
        }
        & .crab-docs-page-heading h1 {
            font-size: ${token.typography.headline.medium["font-size"]};
            line-height: ${token.typography.headline.medium["line-height"]};
        }
    }
`;

export const pagePlaceholder = css`
    position: relative;
    min-width: 0;
    &[data-component="false"] .crab-docs-page-heading::before {
        content: "";
        font-size: ${token.typography.label.medium["font-size"]};
        block-size: max(1rem, 1lh);
    }
    &[data-stage="waiting"] :is(.crab-docs-page-load-body,.crab-docs-page-load-progress,.crab-docs-page-load-artwork) {
        visibility: hidden;
    }
    &[data-stage="waiting"] .crab-docs-page-load-progress > span {
        animation: none;
    }
`;

export const pageLoadProgress = css`
    position: absolute;
    inset: 0 0 auto;
    height: ${globalToken.space["0-5"]};
    overflow: hidden;
    background: ${token.color.border.subtle};
    & > span {
        display: block;
        height: 100%;
        width: 32%;
        background: ${token.color.brand.primary};
        animation: ${docsPageProgressFrames} 1.6s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
        & > span {
            animation: none;
            width: 100%;
        }
    }
    @media (forced-colors: active) {
        & {
            background: Canvas;
        }
        & > span {
            background: Highlight;
        }
    }
`;

export const pageLoadBody = css`
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: ${globalToken.space[6]};
    max-width: ${docs.article};
    margin: ${globalToken.space[6]} auto 0;
    padding: 0 ${globalToken.space[6]} ${globalToken.space[8]};
    @media (min-width: 1280px) {
        &[data-outline="true"] {
            max-width: calc(${docs.article} + ${globalToken.space[24]});
            grid-template-columns: minmax(0,1fr) ${docs.outline};
        }
    }
    @media (max-width: 599px) {
        & {
            padding-inline: ${globalToken.space[4]};
        }
    }
`;

export const pageLoadCopy = css`
    display: grid;
    min-width: 0;
    gap: ${globalToken.space[6]};
    align-content: start;
`;

export const pageLoadExample = css`
    display: grid;
    gap: ${globalToken.space[6]};
    padding: ${globalToken.space[6]};
    border: ${globalToken.space.px} solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const pageLoadOutline = css`
    display: none;
    min-width: 0;
    align-content: start;
    gap: ${globalToken.space[6]};
    @media (min-width: 1280px) {
        & {
            display: grid;
        }
    }
`;

export const pageLoadArtwork = css`
    height: calc(${globalToken.space[24]} + ${globalToken.space[6]});
    margin-inline: ${globalToken.space[6]};
    overflow: hidden;
    border-radius: ${token.shape.card};
`;

export const pageLoadMessage = css`
    grid-column: 1 / -1;
    max-width: ${docs.measure};
    margin: 0;
    min-height: 3lh;
    font-size: ${token.font.size.body};
    line-height: 1.7;
    color: ${token.color.text.secondary};
    overflow-wrap: anywhere;
`;

export const pageLoadStatus = css`
    position: absolute;
    width: ${globalToken.space.px};
    height: ${globalToken.space.px};
    overflow: hidden;
    clip-path: inset(50%);
    margin: 0;
    white-space: nowrap;
`;
