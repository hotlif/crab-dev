import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const loadingPrototype = css`
    max-inline-size: 59rem;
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
    &[data-prototype-design="crab"] .crab-loading-stage {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-loading-stage {
            border-color: CanvasText;
        }
    }
`;

export const loadingStage = css`
    display: grid;
    gap: .8rem;
    padding: clamp(.8rem, 2.4cqi, 1.3rem);
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & > :is(button, a) {
        justify-self: start;
    }
    & :is(h3, p) {
        margin: 0;
        overflow-wrap: anywhere;
    }
`;

export const loadingActions = css`
    display: flex;
    flex-wrap: wrap;
    gap: .45rem .65rem;
    align-items: center;
`;

export const loadingSupport = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
`;

export const loadingRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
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
    & dd {
        margin: 0;
        overflow-wrap: anywhere;
    }
    @container (max-width: 24rem) {
        & > div {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const loadingSurface = css`
    display: grid;
    gap: .55rem;
    min-inline-size: 0;
    padding: .7rem;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    & > :is(button, a) {
        justify-self: start;
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const loadingContent = css`
    display: grid;
    gap: .65rem;
    & :focus-visible {
        outline-offset: 3px;
    }
`;

export const loadingList = css`
    display: grid;
    margin: 0;
    padding: 0;
    min-inline-size: 0;
    list-style: none;
    & li {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: .65rem;
        min-block-size: 3.45rem;
        padding: .4rem 0;
        overflow-wrap: anywhere;
    }
    & li + li {
        border-block-start: 1px solid ${token.color.border.subtle};
    }
    & li strong {
        display: block;
        line-height: 1.35;
    }
`;

export const loadingListSurface = css`
    min-block-size: 11.8rem;
    align-content: start;
`;

export const loadingSkeletonLabel = css`
    display: grid;
    gap: .5rem;
`;

export const loadingTypeIcon = css`
    display: grid;
    place-items: center;
    inline-size: 2.2rem;
    block-size: 2.2rem;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.radius.md};
    background: ${token.color.surface.low};
    color: ${token.color.text.primary};
    font-size: .74rem;
`;

export const loadingStatus = css`
    min-block-size: 1.5rem;
`;
