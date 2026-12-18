import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const layoutPrototype = css`
    margin-inline: auto;
    max-inline-size: 62rem;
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
    &[data-prototype-design="crab"] .crab-layout-stage {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-layout-stage {
            border-color: CanvasText;
        }
    }
`;

export const layoutPage = css`
    container-type: inline-size;
    & {
        display: grid;
        gap: .75rem;
        min-inline-size: 0;
        padding: .7rem;
    }
`;

export const layoutStage = css`
    display: grid;
    align-content: start;
    gap: .65rem;
    min-inline-size: 0;
    padding: clamp(.85rem, 2.2cqi, 1.25rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & > :is(button, a) {
        justify-self: start;
    }
    & :is(h3, h4, p) {
        margin: 0;
    }
`;

export const layoutDetail = css`
    display: grid;
    align-content: start;
    gap: .65rem;
    min-inline-size: 0;
    padding: clamp(.85rem, 2.2cqi, 1.25rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & {
        gap: .45rem;
        padding: .65rem;
        border-radius: ${token.radius.lg};
        overflow-wrap: anywhere;
    }
`;

export const layoutSnapshot = css`
    display: grid;
    align-content: start;
    gap: .65rem;
    min-inline-size: 0;
    padding: clamp(.85rem, 2.2cqi, 1.25rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & {
        gap: .45rem;
        padding: .65rem;
        border-radius: ${token.radius.lg};
        overflow-wrap: anywhere;
    }
    & {
        padding: 0 0 .45rem;
        overflow: hidden;
    }
    & > :is(h3, p, button) {
        margin-inline: .6rem;
    }
    & > button {
        justify-self: start;
    }
`;

export const layoutRules = css`
    display: grid;
    gap: .55rem;
    margin: 0;
    & > div {
        display: grid;
        grid-template-columns: 6rem minmax(0, 1fr);
        gap: .35rem .75rem;
    }
    & dd {
        margin: 0;
        color: ${token.color.text.secondary};
        overflow-wrap: anywhere;
        font-size: .875rem;
    }
    @container (max-width: 25rem) {
        & > div {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const layoutSecondary = css`
    margin: 0;
    color: ${token.color.text.secondary};
    overflow-wrap: anywhere;
    font-size: .875rem;
`;

export const layoutWorkspace = css`
    block-size: clamp(29rem, 74svh, 37rem);
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    overflow: hidden;
`;

export const layoutWorkspaceColumns = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(10rem, .75fr);
    gap: .65rem;
    @container (max-width: 32rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const layoutList = css`
    list-style: none;
    padding: 0;
    margin: 0;
    & > li {
        padding-block: .25rem;
        overflow-wrap: anywhere;
    }
`;

export const layoutActions = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .35rem .6rem;
`;

export const layoutSplitScope = css`
    display: grid;
    gap: .6rem;
    min-inline-size: 0;
    & .crab-layout-actions {
        justify-content: space-between;
    }
    & .crab-layout-split-frame {
        block-size: 18rem;
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.radius.lg};
    }
    &[data-split-direction="vertical"] .crab-layout-split-frame {
        block-size: 24rem;
    }
`;

export const layoutSnapshotToolbar = css`
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    & > button {
        min-inline-size: min(100%, 11rem);
        justify-self: start;
    }
    & > p {
        min-block-size: 1.5rem;
        overflow-wrap: anywhere;
    }
    @container (max-width: 27rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const layoutSnapshotImage = css`
    position: relative;
    aspect-ratio: 1;
    overflow: hidden;
    background-color: ${token.color.surface.low};
    background-size: 200% 200%;
    background-repeat: no-repeat;
    @media (forced-colors: active) {
        & {
            border-block-end: 1px solid CanvasText;
        }
    }
`;
