import { docs } from "./metrics.js";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

export const mobileDrawer = css`
    .crab-docs-dialog& {
        width: 100vw;
        max-width: none;
        background: transparent;
        --drawer-root-border-radius: ${token.navigation.drawer.radius};
        --drawer-close-width: ${token.size.control};
        --drawer-close-icon-width: ${globalToken.space[6]};
    }
    & [data-placement="left"] {
        width: min(${docs.drawer}, calc(100vw - ${globalToken.space[6]}));
    }
    & [data-placement="left"] > div:last-child {
        padding: ${token.space["component-gap"]} ${token.space["stack-gap"]};
    }
`;

export const designNavSection = css`
    margin-block-start: ${token.space["section-gap"]};
    & h3 {
        margin: 0;
        padding: ${globalToken.space[1]} ${globalToken.space[3]};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
        font-weight: 600;
    }
`;

export const navigation = css`
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
        --button-root-border-radius-active: ${token.shape.full};
    }
    & section {
        margin-bottom: ${token.space["section-gap"]};
    }
    & h2 {
        margin: 0;
        min-height: ${token.size.control};
        display: flex;
        align-items: center;
        padding-inline: ${token.space["section-gap"]};
        font-size: ${token.typography.title.small["font-size"]};
        font-weight: ${token.typography.title.small["font-weight"]};
        line-height: ${token.typography.title.small["line-height"]};
        color: ${token.color.text.secondary};
    }
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
        display: flex;
        width: 100%;
        min-width: 0;
        justify-content: flex-start;
        text-align: left;
        white-space: nowrap;
        height: ${token.size.navigation};
        min-height: ${token.size.navigation};
        padding: 0 ${token.space["section-gap"]};
        font-size: ${token.typography.label.large["font-size"]};
        font-weight: ${token.typography.label.large["font-weight"]};
        line-height: ${token.typography.label.large["line-height"]};
        border: 0;
        border-radius: ${token.shape.full};
        color: ${token.color.text.secondary};
        background: transparent;
        box-shadow: none;
        gap: ${token.space["stack-gap"]};
        transition: background-color 160ms ease-out, color 160ms ease-out;
    }
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle):hover:not([aria-current="page"]) {
        transition-duration: 120ms;
    }
    & .crab-docs-section-chevron {
        transition-duration: 180ms;
    }
    & .crab-docs-section-collapse {
        transition-duration: 180ms;
    }
    & .crab-docs-section-collapse[data-expanded="true"] {
        transition-duration: 220ms;
    }
    @media (prefers-reduced-motion: reduce) {
        & :is(.crab-docs-nav-page, .crab-docs-section-toggle, .crab-docs-section-chevron, .crab-docs-section-collapse) {
            transition: none !important;
        }
    }
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle) > span {
        min-width: 0;
    }
    & .crab-docs-nav-page > span:not([aria-hidden="true"]) {
        flex: 1;
    }
    & .crab-docs-nav-page {
        scroll-margin-block: ${globalToken.space[4]};
    }
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle):hover {
        color: ${token.color.text.primary};
        background: color-mix(in srgb, ${token.color.text.primary} calc(${token.state.opacity.hover} * 100%), transparent);
        box-shadow: none;
    }
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle):is(:focus-visible,:active) {
        color: ${token.color.text.primary};
        background: color-mix(in srgb, ${token.color.text.primary} calc(${token.state.opacity.pressed} * 100%), transparent);
    }
    & .crab-docs-category {
        margin: 0;
    }
    & .crab-docs-category-heading {
        padding: 0;
    }
    & .crab-docs-category-heading > button {
        height: ${token.size.navigation};
        min-height: ${token.size.navigation};
        color: ${token.color.text.primary};
    }
    & .crab-docs-section-toggle {
        justify-content: space-between;
        height: ${token.size.control};
        min-height: ${token.size.control};
        color: ${token.color.text.secondary};
    }
    & .crab-docs-section-pages .crab-docs-nav-page {
        padding-inline-start: ${globalToken.space[2]};
        font-weight: ${token.font.weight.body};
    }
    & .crab-docs-nav-page[aria-current="page"] {
        font-weight: ${token.font.weight.strong};
        color: ${token.color.brand.primary};
        background: color-mix(in oklab, ${token.color.brand.primary} 9%, transparent);
        box-shadow: none;
    }
    & .crab-docs-nav-page[aria-current="page"]:hover {
        background: color-mix(in srgb, ${token.color.secondary["on-container"]} calc(${token.state.opacity.hover} * 100%), ${token.color.secondary.container});
    }
    & .crab-docs-nav-page[aria-current="page"]:is(:focus-visible,:active) {
        color: ${token.color.secondary["on-container"]};
        background: color-mix(in srgb, ${token.color.secondary["on-container"]} calc(${token.state.opacity.pressed} * 100%), ${token.color.secondary.container});
    }
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle):focus-visible {
        outline: 2px solid ${token.color.focus.ring};
        outline-offset: -2px;
    }
    @media (forced-colors: active) {
        & .crab-docs-nav-page[aria-current="page"] {
            outline: 2px solid Highlight;
            outline-offset: -2px;
        }
    }
`;

export const navLabel = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    gap: ${token.space["component-gap"]};
    white-space: nowrap;
    & .crab-docs-nav-translation {
        font-size: .8125rem;
    }
`;

export const navCatalog = css`
    font-weight: ${token.font.weight.strong};
    color: ${token.color.text.primary};
    .crab-docs-sidebar & {
        font-size: ${token.font.size.subhead};
    }
    & .crab-docs-site-icon {
        flex: none;
        color: ${token.color.text.secondary};
    }
    @media (forced-colors: active) {
        &, & .crab-docs-site-icon {
            color: inherit;
        }
    }
    & .crab-docs-nav-name {
        display: flex;
        align-items: center;
        gap: ${globalToken.space[2]};
    }
    & .crab-docs-site-icon {
        color: ${token.color.brand.primary};
    }
`;

export const navName = css`
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
`;

export const navTranslation = css`
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: ${token.color.text.secondary};
    font-size: ${token.typography.label.medium["font-size"]};
    line-height: ${token.typography.label.medium["line-height"]};
    font-weight: ${token.typography.body.small["font-weight"]};
    @media (forced-colors: active) {
        & {
            color: inherit;
        }
    }
`;

export const navPage = css`
    &[aria-current="page"] .crab-docs-nav-translation {
        color: inherit;
    }
    & + .crab-docs-nav-section {
        margin-block-start: ${globalToken.space["2-5"]};
        padding-block-start: ${globalToken.space["2-5"]};
        border-block-start: ${globalToken.space.px} solid ${token.color.border.subtle};
    }
    @media (forced-colors: active) {
        & + .crab-docs-nav-section {
            border-color: GrayText;
        }
    }
`;

export const sectionHeading = css`
    margin: 0;
    & .crab-docs-section-toggle {
        justify-content: flex-start;
        gap: ${globalToken.space[2]};
        font-weight: ${token.font.weight.strong};
        color: ${token.color.text.primary};
    }
    & .crab-docs-section-toggle[aria-expanded="true"] {
        color: ${token.color.brand.primary};
    }
    & .crab-docs-section-chevron {
        width: ${globalToken.space[4]};
        height: ${globalToken.space[4]};
    }
    & .crab-docs-section-toggle {
        font-weight: ${token.font.weight.strong};
        color: ${token.color.text.primary};
    }
`;

export const categoryContent = css`
    & > section {
        margin-bottom: ${token.space["component-gap"]};
    }
    & {
        padding-bottom: ${token.space["component-gap"]};
    }
    & > section > .crab-docs-nav-page {
        margin-bottom: ${token.space["component-gap"]};
    }
`;

export const navSection = css`
    & + .crab-docs-nav-section {
        margin-block-start: ${globalToken.space[1]};
    }
    & .crab-docs-nav-page {
        font-size: ${token.font.size.body};
    }
`;

export const sectionToggle = css`
    &[aria-expanded="true"] .crab-docs-section-chevron {
        transform: rotate(90deg);
    }
`;

export const sectionPages = css`
    display: grid;
    margin-block: ${globalToken.space[1]} ${globalToken.space[2]};
    margin-inline-start: ${globalToken.space[7]};
`;

export const toc = css`
    & a {
        display: flex;
        width: 100%;
        min-width: 0;
        justify-content: flex-start;
        text-align: left;
        white-space: normal;
        height: auto;
        min-height: ${token.size.control};
        line-height: ${token.typography.label.large["line-height"]};
        padding: ${token.space["component-gap"]} ${token.space["section-gap"]};
        border-radius: ${token.shape.full};
        font-size: ${token.typography.label.large["font-size"]};
        color: ${token.color.text.secondary};
    }
    & a > span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    & a:hover {
        background: var(--crab-docs-nav-hover);
        color: ${token.color.text.primary};
    }
    & a[aria-current="location"] {
        font-weight: ${token.typography.title.large.emphasized['font-weight']};
        color: ${token.color.selection.foreground};
        background: var(--crab-docs-nav-selected);
        box-shadow: none;
    }
    & {
        display: grid;
        min-width: 0;
        gap: ${token.space["component-gap"]};
        font-size: ${token.font.size.body};
    }
    & strong {
        margin-bottom: ${token.space["component-gap"]};
        font-size: ${token.font.size.caption};
        font-weight: ${token.font.weight.label};
        letter-spacing: .04em;
        color: ${token.color.text.secondary};
    }
`;

export const finder = css`
    display: grid;
    grid-template-columns: minmax(0,1fr) auto auto;
    gap: ${globalToken.space[1]};
    align-items: center;
    padding-block: ${globalToken.space[3]};
    margin-block-end: ${globalToken.space[2]};
    border-bottom: 1px solid ${token.color.border.subtle};
    .crab-docs-sidebar & {
        position: sticky;
        top: 0;
        z-index: 2;
        background: var(--docs-paper, ${token.color.surface.canvas});
    }
    & > * {
        min-width: 0;
    }
    & > .crab-docs-nav-page {
        padding-inline: ${globalToken.space[3]} ${globalToken.space[1]};
    }
    & .crab-docs-group-mode {
        grid-column: 2;
        padding-inline: ${globalToken.space[1]};
        font-size: .8125rem;
        gap: ${globalToken.space[1]};
        color: ${token.color.text.secondary};
        white-space: nowrap;
    }
    & .crab-docs-filter-toggle {
        grid-column: 3;
        width: ${token.size[36]};
        height: ${token.size[36]};
        padding: 0;
    }
    & > button:is([aria-pressed="true"],[aria-expanded="true"]) {
        background: ${token.color.background.selected};
        color: ${token.color.selection.foreground};
    }
    @media (pointer: coarse) {
        & > button {
            min-width: ${token.size["touch-target"]};
            min-height: ${token.size["touch-target"]};
        }
    }
    @media (max-width: 359px) {
        & .crab-docs-group-mode .crab-docs-site-icon {
            display: none;
        }
        & .crab-docs-nav-page {
            padding-inline: ${globalToken.space[1]};
        }
    }
`;

export const groupMode = css`
    & .crab-docs-site-icon {
        width: 1rem;
        height: 1rem;
    }
`;

export const filterField = css`
    grid-column: 1 / -1;
    margin-block-start: ${globalToken.space[1]};
    & .crab-docs-filter-input {
        box-sizing: border-box;
        width: 100%;
        min-height: ${token.size[36]};
        padding-inline: ${globalToken.space[3]} ${globalToken.space[1]};
        background: ${token.color.surface.low};
        border-radius: ${token.shape.control};
    }
`;

export const noMatches = css`
    font-size: ${token.font.size.body};
    text-align: center;
    color: ${token.color.text.secondary};
`;
