import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const navigationPrototype = css`
    max-inline-size: 61rem;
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
    &[data-prototype-design="crab"] .crab-navigation-stage {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-navigation-stage {
            border-color: CanvasText;
        }
    }
`;

export const navigationStage = css`
    display: grid;
    gap: .75rem;
    min-inline-size: 0;
    padding: clamp(.9rem, 2.5cqi, 1.35rem);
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

export const navigationHeading = css`
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    align-items: center;
    gap: .55rem;
    & > span {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
`;

export const navigationStatus = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    overflow-wrap: anywhere;
    &:focus-visible {
        outline: 2px solid ${token.color.border.focus};
        outline-offset: 3px;
        border-radius: .22rem;
    }
    @media (forced-colors: active) {
        &:focus-visible {
            outline-color: Highlight;
        }
    }
`;

export const navigationRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & {
        display: grid;
        gap: .55rem;
        margin: 0;
    }
    & > div {
        display: grid;
        grid-template-columns: 6rem minmax(0, 1fr);
        gap: .4rem .75rem;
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

export const navigationTabBody = css`
    display: grid;
    align-content: start;
    gap: .65rem;
    padding: clamp(.75rem, 1.8cqi, 1rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: .55rem;
    overflow-wrap: anywhere;
    min-inline-size: 0;
    & > button {
        justify-self: start;
    }
    & h3:focus-visible {
        outline: 2px solid ${token.color.border.focus};
        outline-offset: 3px;
        border-radius: .22rem;
    }
    @media (forced-colors: active) {
        & h3:focus-visible {
            outline-color: Highlight;
        }
    }
`;

export const navigationWrapLabel = css`
    white-space: normal;
    overflow-wrap: anywhere;
    text-align: start;
`;

export const navigationList = css`
    display: grid;
    gap: .28rem;
    list-style: none;
    padding: 0;
    margin: 0;
    & > li {
        padding: .32rem 0;
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & > li + li {
        border-block-start: 1px solid ${token.color.border.subtle};
    }
`;

export const navigationResults = css`
    max-block-size: 18rem;
    overflow-y: auto;
    & > li {
        display: grid;
        grid-template-columns: 4rem minmax(0, 1fr);
        gap: .65rem;
    }
    & li > span {
        color: ${token.color.text.secondary};
        font-variant-numeric: tabular-nums;
    }
`;

export const navigationTree = css`
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(12rem, 1fr);
    align-items: start;
    gap: .8rem;
    @container (max-width: 35rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const navigationTreeControl = css`
    display: grid;
    min-inline-size: 0;
    gap: .65rem;
`;

export const navigationTreeView = css`
    block-size: 17rem;
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: .45rem;
    overflow: hidden;
    & > p {
        padding: .75rem;
    }
`;
