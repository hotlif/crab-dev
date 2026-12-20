import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

export const prose = css`
    @media (max-width: 1279px) {
        & > :is(h2,h3,h4) {
            scroll-margin-top: ${globalToken.space[24]};
        }
    }
`;

export const page = css`
    @media (max-width: 1279px) {
        & [id] {
            scroll-margin-top: ${globalToken.space[24]};
        }
    }
`;

export const pageHeading = css`
    @media (max-width: 1279px) {
        & h1 {
            font-size: ${token.typography.headline.large["font-size"]};
            line-height: ${token.typography.headline.large["line-height"]};
        }
    }
`;

export const properties = css`
    @media (max-width: 1279px) {
        & > div {
            grid-template-columns: minmax(0,1fr);
            gap: ${token["space"]["component-gap"]};
        }
    }
    @media (forced-colors: active) {
        & > div {
            border-color: CanvasText;
        }
    }
`;

export const mobilePrimary = css`
    @media (max-width: 1279px) {
        & {
            display: flex;
            flex-wrap: wrap;
            gap: ${token.space["component-gap"]};
            padding-bottom: ${token.space["group-gap"]};
        }
        & a {
            min-height: ${token.size.control};
        }
    }
`;

export const mobileNavigation = css`
    @media (max-width: 1279px) {
        & :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
            min-height: ${token.size.control};
        }
    }
`;

export const navigation = css`
    @media (pointer: coarse) {
        & :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
            min-height: ${token.size['touch-target']};
        }
    }
`;

export const themeOptions = css`
    /* Keep the touch target larger than the desktop navigation height regardless of chunk order. */
    @media (pointer: coarse) {
        && button {
            min-height: ${token.size['touch-target']};
        }
    }
`;

export const docsRoot = css`
    @media (prefers-reduced-motion: reduce) {
        & * {
            scroll-behavior: auto;
        }
    }
    @media (forced-colors: active) {
        & :focus-visible, & [aria-current], & [aria-pressed="true"] {
            outline: 2px solid Highlight;
        }
    }
`;

export const dialog = css`
    @media (prefers-reduced-motion: reduce) {
        & * {
            scroll-behavior: auto;
        }
    }
    @media (forced-colors: active) {
        & :focus-visible {
            outline: 2px solid Highlight;
        }
    }
`;

export const sectionCollapse = css`
    @media (prefers-reduced-motion: reduce) {
        & {
            transition: none;
        }
    }
`;

export const sectionChevron = css`
    @media (prefers-reduced-motion: reduce) {
        & {
            transition: none;
        }
    }
`;

export const outlineToggle = css`
    @media (prefers-reduced-motion: reduce) {
        & svg {
            transition: none;
        }
    }
`;

export const code = css`
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const topbar = css`
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;
