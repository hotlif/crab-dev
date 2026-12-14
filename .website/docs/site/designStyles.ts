import { globalStyle } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";
import { TokenVars as buttonVars } from "@crab-dev/rc-button";

// Only site-owned surfaces are styled here. Live demos inherit public themes
// through their Provider; no selector reaches into a component preview.
globalStyle`
.crab-docs-navigation :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
    --button-root-border-radius-active: ${token.navigation.item.radius};
    border-radius: ${token.navigation.item.radius};
}
.crab-docs-navigation .crab-docs-nav-page[aria-current="page"]:is(:active,:focus-visible) {
    background: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.pressed} * 100%), ${token.navigation.item["selected-background"]});
}
.crab-docs-theme-options button {
    border-radius: ${token.navigation.item.radius};
    min-height: ${token.size.navigation};
}
.crab-docs-navigation .crab-docs-nav-page[aria-current="page"],
.crab-docs-theme-options button[aria-checked="true"] {
    background: ${token.navigation.item["selected-background"]};
    color: ${token.navigation.item["selected-color"]};
    ${buttonVars['text.background-color-hover']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.hover} * 100%), ${token.navigation.item["selected-background"]});
    ${buttonVars['text.background-color-focus']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.focus} * 100%), ${token.navigation.item["selected-background"]});
    ${buttonVars['text.background-color-active']}: color-mix(in oklch, ${token.navigation.item["selected-color"]} calc(${token.state.opacity.pressed} * 100%), ${token.navigation.item["selected-background"]});
}
@media (forced-colors: none) {
    .crab-docs-navigation .crab-docs-nav-page[aria-current="page"]:focus-visible,
    .crab-docs-theme-options button[aria-checked="true"]:focus-visible { outline-color: ${token.navigation.item["selected-color"]}; }
}
.crab-docs {
    --component-preview-card-box-shadow: none;
    --component-preview-card-box-shadow-hover: none;
    --component-preview-card-border-color: ${token.color.border.subtle};
    --component-preview-card-border-color-hover: ${token.color.border.default};
    --component-preview-meta-info-background-color: ${token.color.surface.content};
}
.crab-docs .crab-docs-layout .crab-docs-sidebar {
    background: var(--docs-paper, ${token.color.surface.canvas});
    border-inline-end: 1px solid ${token.color.border.subtle};
}
.crab-docs-navigation :is(.crab-docs-nav-page, .crab-docs-section-toggle) {
    padding-inline: ${token.space["stack-gap"]}; border-radius: ${token.shape.control};
}
.crab-docs .crab-docs-section-pages { gap: ${globalToken.space["0-5"]}; }
.crab-docs .crab-docs-design-label {
    font-size: ${token.typography.label.medium["font-size"]};
    font-weight: ${token.font.weight.label};
    color: ${token.color.text.secondary};
}
.crab-docs .crab-docs-layout .crab-docs-rail-search {
    border: 1px solid ${token.color.border.subtle}; border-radius: ${token.shape.control}; background: ${token.color.surface.low};
}
@media (pointer: coarse) {
    .crab-docs-theme-options button { min-height: ${token.size["touch-target"]}; }
    .crab-docs[data-crab-design] .crab-docs-sidebar .crab-docs-nav-page,
    .crab-docs[data-crab-design] .crab-docs-sidebar .crab-docs-section-toggle { min-height: ${token.size["touch-target"]}; }
}
@media (forced-colors: active) {
    .crab-docs[data-crab-design] .crab-docs-layout .crab-docs-topbar,
    .crab-docs[data-crab-design] .crab-docs-layout .crab-docs-sidebar {
        background: Canvas; background-image: none; backdrop-filter: none; border-color: CanvasText;
    }
    .crab-docs[data-crab-design] .crab-docs-layout .crab-docs-page-heading { border: 1px solid CanvasText; }
    .crab-docs[data-crab-design] .crab-docs-page-sections a[aria-current="location"] { outline: 2px solid Highlight; outline-offset: -2px; }
    .crab-docs-navigation .crab-docs-nav-page[aria-current="page"],
    .crab-docs-theme-options button[aria-checked="true"] { outline: ${globalToken.space["0-5"]} solid Highlight; outline-offset: -${globalToken.space["0-5"]}; }
}
`;
