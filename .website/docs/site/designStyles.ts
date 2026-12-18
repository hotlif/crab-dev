import { css } from "@crab-dev/css";
import { token, globalToken } from "../_build/style-tokens.mjs";
import { TokenVars as buttonVars } from "@crab-dev/rc-button";

// Only site-owned surfaces are styled here. Live demos inherit public themes
// through their Provider; no selector reaches into a component preview.
export const navigation = css`
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
        --button-root-border-radius-active: ${token.navigation.item.radius};
        border-radius: ${token.navigation.item.radius};
    }
    & .crab-docs-nav-page[aria-current="page"]:is(:active,:focus-visible) {
        background: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.pressed} * 100%), ${token.navigation.item["selected-background"]});
    }
    & .crab-docs-nav-page[aria-current="page"] {
        background: ${token.navigation.item["selected-background"]};
        color: ${token.navigation.item["selected-color"]};
        ${buttonVars['text.background-color-hover']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.hover} * 100%), ${token.navigation.item["selected-background"]});
        ${buttonVars['text.background-color-focus']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.focus} * 100%), ${token.navigation.item["selected-background"]});
        ${buttonVars['text.background-color-active']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.pressed} * 100%), ${token.navigation.item["selected-background"]});
    }
    @media (forced-colors: none) {
        & .crab-docs-nav-page[aria-current="page"]:focus-visible {
            outline-color: ${token.navigation.item["selected-color"]};
        }
    }
    & :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
        padding-inline: ${token.space["stack-gap"]};
        border-radius: ${token.shape.control};
    }
    @media (forced-colors: active) {
        & .crab-docs-nav-page[aria-current="page"] {
            outline: ${globalToken.space["0-5"]} solid Highlight;
            outline-offset: -${globalToken.space["0-5"]};
        }
    }
`;

export const themeOptions = css`
    & button {
        border-radius: ${token.navigation.item.radius};
        min-height: ${token.size.navigation};
    }
    & button[aria-checked="true"] {
        background: ${token.navigation.item["selected-background"]};
        color: ${token.navigation.item["selected-color"]};
        ${buttonVars['text.background-color-hover']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.hover} * 100%), ${token.navigation.item["selected-background"]});
        ${buttonVars['text.background-color-focus']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.focus} * 100%), ${token.navigation.item["selected-background"]});
        ${buttonVars['text.background-color-active']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.pressed} * 100%), ${token.navigation.item["selected-background"]});
    }
    @media (forced-colors: none) {
        & button[aria-checked="true"]:focus-visible {
            outline-color: ${token.navigation.item["selected-color"]};
        }
    }
    @media (pointer: coarse) {
        & button {
            min-height: ${token.size["touch-target"]};
        }
    }
    @media (forced-colors: active) {
        & button[aria-checked="true"] {
            outline: ${globalToken.space["0-5"]} solid Highlight;
            outline-offset: -${globalToken.space["0-5"]};
        }
    }
`;

export const docsRoot = css`
    --component-preview-card-box-shadow: none;
    --component-preview-card-box-shadow-hover: none;
    --component-preview-card-border-color: ${token.color.border.subtle};
    --component-preview-card-border-color-hover: ${token.color.border.default};
    --component-preview-meta-info-background-color: ${token.color.surface.content};
    & .crab-docs-layout .crab-docs-sidebar {
        background: var(--docs-paper, ${token.color.surface.canvas});
        border-inline-end: 1px solid ${token.color.border.subtle};
    }
    & .crab-docs-section-pages {
        gap: ${globalToken.space["0-5"]};
    }
    & .crab-docs-design-label {
        font-size: ${token.typography.label.medium["font-size"]};
        font-weight: ${token.font.weight.label};
        color: ${token.color.text.secondary};
    }
    & .crab-docs-layout .crab-docs-rail-search {
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.control};
        background: ${token.color.surface.low};
    }
    @media (pointer: coarse) {
        &[data-crab-design] .crab-docs-sidebar .crab-docs-nav-page, &[data-crab-design] .crab-docs-sidebar .crab-docs-section-toggle {
            min-height: ${token.size["touch-target"]};
        }
    }
    @media (forced-colors: active) {
        &[data-crab-design] .crab-docs-layout .crab-docs-topbar, &[data-crab-design] .crab-docs-layout .crab-docs-sidebar {
            background: Canvas;
            background-image: none;
            backdrop-filter: none;
            border-color: CanvasText;
        }
        &[data-crab-design] .crab-docs-layout .crab-docs-page-heading {
            border: 1px solid CanvasText;
        }
        &[data-crab-design] .crab-docs-page-sections a[aria-current="location"] {
            outline: 2px solid Highlight;
            outline-offset: -2px;
        }
    }
`;
