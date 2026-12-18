import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";
import { docs } from "./metrics.js";

export const layout = css`
    padding-block-start: ${docs.header};
    &[data-navigation-open="true"] {
        --docs-gutter: max(0px, (100% - ${docs.max}) / 2);
        padding-inline: calc(var(--docs-gutter) + ${docs.drawer}) var(--docs-gutter);
    }
    & .crab-docs-topbar {
        position: fixed;
        inset: 0 0 auto;
        height: ${docs.header};
        z-index: 30;
        background: ${token.color.surface.canvas};
        border-bottom: ${globalToken.space.px} solid ${token.color.border.subtle};
    }
    & .crab-docs-header.crab-docs-rail {
        display: flex;
        align-items: center;
        gap: ${globalToken.space[4]};
        max-width: ${docs.max};
        height: ${docs.header};
        margin-inline: auto;
        padding-inline: ${globalToken.space[6]};
    }
    &[data-home="true"] {
        display:flex;
        flex-direction:column;
        min-height:100dvh;
    }
    &[data-home="true"] .crab-docs-grid {
        flex:1;
        width:100%;
    }
    & :is(.crab-docs-header-links,.crab-docs-header-tools) {
        display: flex;
        align-items: center;
        flex: none;
        gap: ${globalToken.space[1]};
    }
    & .crab-docs-menu-trigger {
        display: none;
    }
    & .crab-docs-grid, &:is([data-home="true"],[data-catalog="true"]) .crab-docs-grid {
        display: block;
        max-width: ${docs.max};
        margin-inline: auto;
    }
    & .crab-docs-sidebar {
        display: none;
        position: fixed;
        inset-block: ${docs.header} 0;
        inset-inline: var(--docs-gutter) auto;
        width: ${docs.drawer};
        height: calc(100dvh - ${docs.header});
        max-height: none;
        align-self: stretch;
        padding: 0;
        overflow: hidden;
        z-index: 25;
        background: ${token.color.surface.canvas};
        border-inline-end: ${globalToken.space.px} solid ${token.color.border.subtle};
    }
    &[data-navigation-open="true"] .crab-docs-sidebar {
        display: flex;
        flex-direction: column;
    }
    & .crab-docs-directory {
        display: none;
    }
    &:is([data-home="true"],[data-catalog="true"]) .crab-docs-grid {
        max-width: 1280px;
    }
    &:is([data-home="true"],[data-catalog="true"]) .crab-docs-sidebar {
        display: none;
    }
    & :is(.crab-docs-page, .crab-docs-page-placeholder) {
        min-height: calc(100dvh - ${docs.header});
        padding: ${globalToken.space[6]};
        border-radius: 0;
        background: ${token.color.surface.content};
    }
    & .crab-docs-page[data-reading="true"] {
        padding: ${globalToken.space[6]};
    }
    &:is([data-home="true"],[data-catalog="true"]) .crab-docs-page {
        padding: ${globalToken.space[6]} ${globalToken.space[8]};
        background: transparent;
    }
    @media (max-width: 1279px) {
        &[data-navigation-open="true"] {
            padding-inline: 0;
        }
        & .crab-docs-header.crab-docs-rail {
            gap: ${globalToken.space[3]};
            padding-inline: ${globalToken.space[4]};
        }
        &[data-navigation-open="true"] .crab-docs-sidebar {
            display: none;
        }
        & .crab-docs-menu-trigger {
            display: inline-flex;
        }
    }
    @media (max-width: 899px) {
        & .crab-docs-header-links {
            display: none;
        }
    }
    @media (max-width: 599px) {
        & .crab-docs-header.crab-docs-rail {
            gap: ${globalToken.space[1]};
        }
        & :is(.crab-docs-page, .crab-docs-page-placeholder), & .crab-docs-page[data-reading="true"] {
            padding: ${globalToken.space[3]};
        }
        &:is([data-home="true"],[data-catalog="true"]) .crab-docs-page {
            padding: ${globalToken.space[4]};
        }
    }
    @media (max-width: 359px) {
        & .crab-docs-header.crab-docs-rail {
            gap: ${globalToken.space[1]};
            padding-inline: ${globalToken.space[2]};
        }
        & .crab-docs-header-tools {
            gap: 0;
        }
    }
    @media (min-width: 1280px) {
        & .crab-docs-header.crab-docs-rail {
            gap: ${globalToken.space[6]};
        }
    }
    @media (max-width: 599px) {
        &:has(.crab-docs-view-frame) .crab-docs-topbar {
            position: absolute;
        }
    }
    @media (forced-colors: active) {
        & .crab-docs-topbar, & .crab-docs-sidebar {
            border-inline-end: ${globalToken.space.px} solid CanvasText;
        }
    }
`;

export const header = css`
    & .crab-docs-brand {
        --button-text-background-color-hover: transparent;
        --button-text-background-color-active: transparent;
        display: flex;
        flex: none;
        gap: ${globalToken.space[2]};
        padding: 0;
        margin-inline-end: auto;
        font-size: 1.25rem;
        font-weight: ${token.font.weight.strong};
        color: ${token.color.text.primary};
    }
    & .crab-docs-rail-indicator {
        display: grid;
        place-items: center;
        flex: none;
        width: ${globalToken.space[8]};
        aspect-ratio: 1;
        border-radius: ${globalToken.space["2-5"]};
        color: ${token.color.text["on-brand"]};
        background: ${token.color.brand.primary};
    }
    @media (max-width: 379px) {
        & .crab-docs-brand-desktop {
            display: none;
        }
    }
    & .crab-docs-rail-item {
        min-height: ${token.size[36]};
        height: ${token.size[36]};
        padding-inline: ${globalToken.space[4]};
        font-size: ${token.font.size.body};
        font-weight: ${token.font.weight.label};
        color: ${token.color.text.secondary};
        border-radius: ${globalToken.space[2]};
    }
    & .crab-docs-rail-search {
        flex: 0 1 21rem;
        min-width: 9rem;
        min-height: ${token.size[36]};
        height: ${token.size[36]};
        padding-inline: ${globalToken.space[3]} ${globalToken.space[2]};
        justify-content: start;
        border: ${globalToken.space.px} solid ${token.color.border.subtle};
        border-radius: ${globalToken.space[2]};
        background: ${token.color.surface.low};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.body};
        font-weight: ${token.font.weight.body};
    }
    & .crab-docs-search-hint {
        margin-inline-start: auto;
        padding: 1px ${globalToken.space["1-5"]};
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${globalToken.space["1-5"]};
        background: ${token.color.surface.content};
        color: ${token.color.text.secondary};
        white-space: nowrap;
    }
    & :is(.crab-docs-repository-link,.crab-docs-theme-trigger,.crab-docs-menu-trigger) {
        width: ${token.size[40]};
        height: ${token.size[40]};
        padding: 0;
        border-radius: ${globalToken.space[2]};
        color: ${token.color.text.secondary};
    }
    & .crab-docs-theme-switch {
        width: auto;
    }
    @media (max-width: 899px) {
        & .crab-docs-repository-link {
            display: none;
        }
    }
    @media (max-width: 599px) {
        & .crab-docs-rail-search {
            flex: none;
            min-width: 0;
            width: ${token.size[40]};
            height: ${token.size[40]};
            padding: 0;
            justify-content: center;
            border: 0;
            background: transparent;
        }
        & .crab-docs-brand {
            font-size: 1.125rem;
        }
    }
    @media (pointer: coarse) {
        & :is(.crab-docs-rail-search,.crab-docs-theme-trigger,.crab-docs-menu-trigger,.crab-docs-repository-link,.crab-docs-rail-item) {
            min-height: ${token.size["touch-target"]};
            min-width: ${token.size["touch-target"]};
        }
    }
    @media (min-width: 1280px) {
        & .crab-docs-rail-item {
            font-size: ${token.font.size.subhead};
        }
    }
    & .crab-docs-rail-indicator {
        background: linear-gradient(145deg, ${token.color.brand.primary}, color-mix(in oklch, ${token.color.brand.primary} 72%, ${token.color.text.primary}));
        box-shadow: inset 0 1px 0 color-mix(in oklch, ${token.color.surface.canvas} 30%, transparent);
    }
    & .crab-docs-rail-search:hover {
        border-color: ${token.color.brand.primary};
    }
`;

export const brand = css`
    @media (hover: hover) {
        &:hover .crab-docs-rail-indicator {
            filter: brightness(1.08);
        }
    }
    @media (prefers-reduced-motion: no-preference) {
        & .crab-docs-rail-indicator {
            transition: filter 150ms ease;
        }
    }
    & > span {
        display: flex;
        gap: ${globalToken.space[2]};
        align-items: center;
    }
    & .crab-mark {
        display: block;
        width: ${globalToken.space[6]};
    }
    & .crab-docs-alpha {
        padding: ${globalToken.space["0-5"]} ${globalToken.space["1-5"]};
        border-radius: ${globalToken.space[1]};
        color: ${token.color.feedback.warning.text};
        background: ${token.color.feedback.warning.background};
        font-size: .6875rem;
        font-weight: ${token.font.weight.strong};
        line-height: 1.4;
        letter-spacing: .06em;
    }
`;

export const alphaNote = css`
    position: sticky;
    bottom: 0;
    z-index: 24;
    padding-block-end: calc(${globalToken.space[2]} + env(safe-area-inset-bottom));
    display: flex;
    align-items: flex-start;
    justify-content: center;
    gap: ${globalToken.space[2]};
    padding-block-start: ${globalToken.space[2]};
    padding-inline: ${globalToken.space[4]};
    color: ${token.color.feedback.warning.text};
    background: ${token.color.feedback.warning.background};
    font-size: .875rem;
    line-height: 1.5;
    & svg {
        flex: none;
        margin-block-start: .125em;
        color: ${token.color.feedback.warning.icon};
    }
    & strong {
        margin-inline-end: ${globalToken.space[2]};
        white-space: nowrap;
    }
`;

export const brandDesktop = css`
    letter-spacing: -.035em;
    & span {
        color: ${token.color.brand.primary};
    }
`;

export const siteIcon = css`
    display: block;
    width: ${globalToken.space[5]};
    height: ${globalToken.space[5]};
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
`;

export const headerLinks = css`
    & .crab-docs-rail-item[data-active="true"] {
        background: ${token.color.background.selected};
        color: ${token.color.selection.foreground};
        font-weight: ${token.font.weight.strong};
    }
`;

export const railSearch = css`
    & > span:not([aria-hidden="true"]) {
        display: flex;
        width: 100%;
        align-items: center;
        gap: ${globalToken.space[2]};
    }
    @media (max-width: 599px) {
        & > span:not([aria-hidden="true"]) {
            display: none;
        }
    }
`;

export const headerTools = css`
    &::before {
        content: "";
        height: ${globalToken.space[5]};
        width: 1px;
        margin-inline-end: ${globalToken.space[2]};
        background: ${token.color.border.subtle};
    }
    @media (max-width: 599px) {
        &::before {
            display: none;
        }
    }
`;

export const githubIcon = css`
    display: block;
    width: ${globalToken.space[5]};
    height: ${globalToken.space[5]};
`;

export const sidebarScroll = css`
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: ${token.color.border.subtle} transparent;
    padding: ${globalToken.space[5]} ${globalToken.space[3]} ${globalToken.space[6]};
    &:has(.crab-docs-finder) {
        padding-block-start: 0;
        scroll-padding-block-start: ${globalToken.space[16]};
    }
    &:has(.crab-docs-filter-field:not([hidden])) {
        scroll-padding-block-start: calc(${globalToken.space[16]} + ${globalToken.space[12]});
    }
`;

export const sidebar = css`
    & .crab-docs-navigation :is(.crab-docs-nav-page,.crab-docs-section-toggle) {
        min-height: ${token.size[36]};
        height: auto;
        padding-block: ${globalToken.space["1-5"]};
    }
    @media (pointer: coarse) {
        & .crab-docs-navigation :is(.crab-docs-nav-page,.crab-docs-section-toggle) {
            min-height: ${token.size["touch-target"]};
        }
    }
`;

export const content = css`
    container-type: inline-size;
`;

export const viewFrame = css`
    @media (max-width: 599px) {
        & {
            --docs-sticky-header: 0px;
            --docs-view-height: ${globalToken.space[12]};
        }
    }
`;

export const railItem = css`
    @media (forced-colors: active) {
        &[data-active="true"] {
            outline: ${globalToken.space["0-5"]} solid Highlight;
            outline-offset: -${globalToken.space[1]};
        }
    }
`;
