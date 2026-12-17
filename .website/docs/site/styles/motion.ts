import { css, keyframes } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

const siteRiseFrames = keyframes`
    from { transform: translateY(12px); } to { transform: none; }
`;

const siteFadeFrames = keyframes`
    from { opacity: 0; } to { opacity: 1; }
`;

const homeReadyFrames = keyframes`
    from { opacity:.82; }
`;

export const catalogIntro = css`
    & ~ .crab-catalog-section[data-site-reveal="entered"] {
        animation: ${siteRiseFrames} ${token.motion.spatial.default} backwards, ${siteFadeFrames} ${token.motion.effects.default} backwards;
    }
    & ~ .crab-catalog-section[data-site-reveal="pending"] {
        opacity: 0;
        transform: translateY(12px);
    }
    & ~ .crab-catalog-section[data-site-reveal="pending"]:focus-within {
        opacity: 1;
        transform: none;
    }
    @media (prefers-reduced-motion: reduce) {
        & ~ .crab-catalog-section[data-site-reveal] {
            animation: none;
            opacity: 1;
            transform: none;
        }
    }
`;

export const siteReveal = css`
    &[data-site-reveal="entered"] {
        animation: ${siteRiseFrames} ${token.motion.spatial.default} backwards, ${siteFadeFrames} ${token.motion.effects.default} backwards;
    }
    &[data-site-reveal="pending"] {
        opacity: 0;
        transform: translateY(12px);
    }
    &[data-site-reveal="pending"]:focus-within {
        opacity: 1;
        transform: none;
    }
    & {
        min-width: 0;
    }
    @media (prefers-reduced-motion: reduce) {
        &[data-site-reveal] {
            animation: none;
            opacity: 1;
            transform: none;
        }
    }
`;

export const siteEnter = css`
    animation: ${homeReadyFrames} ${token.motion.effects.fast};
    @media (prefers-reduced-motion: reduce) {
        & {
            animation: none;
            opacity: 1;
            transform: none;
        }
    }
`;

export const docsRoot = css`
    & :is(.crab-home-hero-preview, .crab-home-preview-note, .crab-home-design-picker, .crab-catalog-artwork, .crab-docs-page-heading, .crab-docs-topbar, .crab-docs-sidebar) {
        transition: background-color ${token.motion.effects.default}, border-color ${token.motion.effects.fast}, color ${token.motion.effects.fast}, border-radius ${token.motion.spatial.fast}, box-shadow ${token.motion.effects.default};
    }
    & .crab-catalog-grid .crab-catalog-item {
        transition: transform ${token.motion.spatial.fast}, background-color ${token.motion.effects.fast}, border-color ${token.motion.effects.fast}, box-shadow ${token.motion.effects.fast};
    }
    @media (hover: hover) and (pointer: fine) {
        & .crab-catalog-grid .crab-catalog-item:hover {
            transform: translateY(-2px);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        & :is(.crab-home-hero-preview, .crab-home-preview-note, .crab-home-design-picker, .crab-catalog-artwork, .crab-docs-page-heading, .crab-docs-topbar, .crab-docs-sidebar), & .crab-catalog-grid .crab-catalog-item {
            transition: none;
        }
        & .crab-catalog-grid .crab-catalog-item:hover, & .crab-catalog-item:hover .crab-catalog-arrow {
            transform: none;
        }
    }
`;

export const catalogArrow = css`
    transition: transform ${token.motion.spatial.fast};
    @media (prefers-reduced-motion: reduce) {
        & {
            transition: none;
        }
    }
`;

export const results = css`
    & button {
        transition: background-color ${token.motion.effects.fast}, border-color ${token.motion.effects.fast};
    }
    @media (prefers-reduced-motion: reduce) {
        & button {
            transition: none;
        }
    }
`;

export const catalogItem = css`
    @media (hover: hover) and (pointer: fine) {
        &:hover .crab-catalog-arrow {
            transform: translateX(${globalToken.space["0-5"]});
        }
        [dir="rtl"] &:hover .crab-catalog-arrow {
            transform: translateX(-${globalToken.space["0-5"]});
        }
    }
`;
