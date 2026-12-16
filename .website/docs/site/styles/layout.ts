import { globalStyle } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";
import { docs } from "./metrics.js";

globalStyle`
.crab-docs-layout { padding-block-start: ${docs.header}; }
.crab-docs-layout[data-navigation-open="true"] { --docs-gutter: max(0px, (100% - ${docs.max}) / 2); padding-inline: calc(var(--docs-gutter) + ${docs.drawer}) var(--docs-gutter); }
.crab-docs-layout .crab-docs-topbar { position: fixed; inset: 0 0 auto; height: ${docs.header}; z-index: 30; background: ${token.color.surface.canvas}; border-bottom: ${globalToken.space.px} solid ${token.color.border.subtle}; }
.crab-docs-layout .crab-docs-header.crab-docs-rail {
    display: flex;
    align-items: center;
    gap: ${globalToken.space[4]};
    max-width: ${docs.max};
    height: ${docs.header};
    margin-inline: auto;
    padding-inline: ${globalToken.space[6]};
}
.crab-docs-header .crab-docs-brand {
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
@media (hover: hover) {
    .crab-docs-brand:hover .crab-docs-rail-indicator { filter: brightness(1.08); }
}
@media (prefers-reduced-motion: no-preference) {
    .crab-docs-brand .crab-docs-rail-indicator { transition: filter 150ms ease; }
}
.crab-docs-brand > span { display: flex; gap: ${globalToken.space[2]}; align-items: center; }
.crab-docs-header .crab-docs-rail-indicator {
    display: grid;
    place-items: center;
    flex: none;
    width: ${globalToken.space[8]};
    aspect-ratio: 1;
    border-radius: ${globalToken.space["2-5"]};
    color: ${token.color.text["on-brand"]};
    background: ${token.color.brand.primary};
}
.crab-docs-brand .crab-mark { display: block; width: ${globalToken.space[6]}; }
.crab-docs-brand .crab-docs-alpha {
    padding: ${globalToken.space["0-5"]} ${globalToken.space["1-5"]};
    border-radius: ${globalToken.space[1]};
    color: ${token.color.feedback.warning.text};
    background: ${token.color.feedback.warning.background};
    font-size: .6875rem;
    font-weight: ${token.font.weight.strong};
    line-height: 1.4;
    letter-spacing: .06em;
}
/* Keep the sticky notice at the viewport edge while the home chunk loads. */
.crab-docs-layout[data-home="true"] { display:flex; flex-direction:column; min-height:100dvh; }
.crab-docs-layout[data-home="true"] .crab-docs-grid { flex:1; width:100%; }
.crab-docs-alpha-note {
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
}
.crab-docs-alpha-note svg {
    flex: none;
    margin-block-start: .125em;
    color: ${token.color.feedback.warning.icon};
}
.crab-docs-alpha-note strong { margin-inline-end: ${globalToken.space[2]}; white-space: nowrap; }
@media (max-width: 379px) {
    .crab-docs-header .crab-docs-brand-desktop { display: none; }
}
.crab-docs-brand-desktop { letter-spacing: -.035em; }
.crab-docs-brand-desktop span { color: ${token.color.brand.primary}; }
.crab-docs-site-icon { display: block; width: ${globalToken.space[5]}; height: ${globalToken.space[5]}; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.crab-docs-layout :is(.crab-docs-header-links,.crab-docs-header-tools) {
    display: flex;
    align-items: center;
    flex: none;
    gap: ${globalToken.space[1]};
}
.crab-docs-header .crab-docs-rail-item {
    min-height: ${token.size[36]};
    height: ${token.size[36]};
    padding-inline: ${globalToken.space[4]};
    font-size: ${token.font.size.body};
    font-weight: ${token.font.weight.label};
    color: ${token.color.text.secondary};
    border-radius: ${globalToken.space[2]};
}
.crab-docs-header-links .crab-docs-rail-item[data-active="true"] {
    background: ${token.color.background.selected};
    color: ${token.color.selection.foreground};
    font-weight: ${token.font.weight.strong};
}
.crab-docs-header .crab-docs-rail-search {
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
.crab-docs-rail-search > span:not([aria-hidden="true"]) { display: flex; width: 100%; align-items: center; gap: ${globalToken.space[2]}; }
.crab-docs-header .crab-docs-search-hint {
    margin-inline-start: auto;
    padding: 1px ${globalToken.space["1-5"]};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${globalToken.space["1-5"]};
    background: ${token.color.surface.content};
    color: ${token.color.text.secondary};
    white-space: nowrap;
}
.crab-docs-header-tools::before {
    content: "";
    height: ${globalToken.space[5]};
    width: 1px;
    margin-inline-end: ${globalToken.space[2]};
    background: ${token.color.border.subtle};
}
.crab-docs-header :is(.crab-docs-repository-link,.crab-docs-theme-trigger,.crab-docs-menu-trigger) {
    width: ${token.size[40]};
    height: ${token.size[40]};
    padding: 0;
    border-radius: ${globalToken.space[2]};
    color: ${token.color.text.secondary};
}
.crab-docs-github-icon { display: block; width: ${globalToken.space[5]}; height: ${globalToken.space[5]}; }
.crab-docs-layout .crab-docs-menu-trigger { display: none; }
.crab-docs-header .crab-docs-theme-switch { width: auto; }
.crab-docs-layout .crab-docs-grid, .crab-docs-layout:is([data-home="true"],[data-catalog="true"]) .crab-docs-grid { display: block; max-width: ${docs.max}; margin-inline: auto; }
.crab-docs-layout .crab-docs-sidebar { display: none; position: fixed; inset-block: ${docs.header} 0; inset-inline: var(--docs-gutter) auto; width: ${docs.drawer}; height: calc(100dvh - ${docs.header}); max-height: none; align-self: stretch; padding: 0; overflow: hidden; z-index: 25; background: ${token.color.surface.canvas}; border-inline-end: ${globalToken.space.px} solid ${token.color.border.subtle}; }
.crab-docs-layout[data-navigation-open="true"] .crab-docs-sidebar { display: flex; flex-direction: column; }
.crab-docs-sidebar-scroll { min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: ${token.color.border.subtle} transparent; padding: ${globalToken.space[5]} ${globalToken.space[3]} ${globalToken.space[6]}; }
.crab-docs-sidebar .crab-docs-navigation :is(.crab-docs-nav-page,.crab-docs-section-toggle) { min-height: ${token.size[36]}; height: auto; padding-block: ${globalToken.space["1-5"]}; }
.crab-docs-layout .crab-docs-directory { display: none; }
.crab-docs-content { container-type: inline-size; }
.crab-docs-layout:is([data-home="true"],[data-catalog="true"]) .crab-docs-grid { max-width: 1280px; }
.crab-docs-layout:is([data-home="true"],[data-catalog="true"]) .crab-docs-sidebar { display: none; }
.crab-docs-layout :is(.crab-docs-page, .crab-docs-page-placeholder) { min-height: calc(100dvh - ${docs.header}); padding: ${globalToken.space[6]}; border-radius: 0; background: ${token.color.surface.content}; }
.crab-docs-layout .crab-docs-page[data-reading="true"] { padding: ${globalToken.space[6]}; }
.crab-docs-layout:is([data-home="true"],[data-catalog="true"]) .crab-docs-page { padding: ${globalToken.space[6]} ${globalToken.space[8]}; background: transparent; }
@media (max-width: 1279px) {
    .crab-docs-layout[data-navigation-open="true"] { padding-inline: 0; }
    .crab-docs-layout .crab-docs-header.crab-docs-rail { gap: ${globalToken.space[3]}; padding-inline: ${globalToken.space[4]}; }
    .crab-docs-layout[data-navigation-open="true"] .crab-docs-sidebar { display: none; }
    .crab-docs-layout .crab-docs-menu-trigger { display: inline-flex; }
}
@media (max-width: 899px) {
    .crab-docs-layout .crab-docs-header-links { display: none; }
    .crab-docs-header .crab-docs-repository-link { display: none; }
}
@media (max-width: 599px) {
    .crab-docs-layout .crab-docs-header.crab-docs-rail { gap: ${globalToken.space[1]}; }
    .crab-docs-header .crab-docs-rail-search {
        flex: none;
        min-width: 0;
        width: ${token.size[40]};
        height: ${token.size[40]};
        padding: 0;
        justify-content: center;
        border: 0;
        background: transparent;
    }
    .crab-docs-header-tools::before, .crab-docs-rail-search > span:not([aria-hidden="true"]) { display: none; }
    .crab-docs-layout :is(.crab-docs-page, .crab-docs-page-placeholder), .crab-docs-layout .crab-docs-page[data-reading="true"] { padding: ${globalToken.space[3]}; }
    .crab-docs-layout:is([data-home="true"],[data-catalog="true"]) .crab-docs-page { padding: ${globalToken.space[4]}; }
    .crab-docs-header .crab-docs-brand { font-size: 1.125rem; }
}
@media (max-width: 359px) {
    .crab-docs-layout .crab-docs-header.crab-docs-rail { gap: ${globalToken.space[1]}; padding-inline: ${globalToken.space[2]}; }
    .crab-docs-layout .crab-docs-header-tools { gap: 0; }
}
@media (pointer: coarse) {
    .crab-docs-header :is(.crab-docs-rail-search,.crab-docs-theme-trigger,.crab-docs-menu-trigger,.crab-docs-repository-link,.crab-docs-rail-item) { min-height: ${token.size["touch-target"]}; min-width: ${token.size["touch-target"]}; }
    .crab-docs-sidebar .crab-docs-navigation :is(.crab-docs-nav-page,.crab-docs-section-toggle) { min-height: ${token.size["touch-target"]}; }
}

@media (min-width: 1280px) {
    .crab-docs-layout .crab-docs-header.crab-docs-rail { gap: ${globalToken.space[6]}; }
    .crab-docs-header .crab-docs-rail-item { font-size: ${token.font.size.subhead}; }
}
.crab-docs-header .crab-docs-rail-indicator {
    background: linear-gradient(145deg, ${token.color.brand.primary}, color-mix(in oklch, ${token.color.brand.primary} 72%, ${token.color.text.primary}));
    box-shadow: inset 0 1px 0 color-mix(in oklch, ${token.color.surface.canvas} 30%, transparent);
}
.crab-docs-header .crab-docs-rail-search:hover { border-color: ${token.color.brand.primary}; }
@media (max-width: 599px) {
    .crab-docs-layout:has(.crab-docs-view-frame) .crab-docs-topbar { position: absolute; }
    .crab-docs-view-frame { --docs-sticky-header: 0px; --docs-view-height: ${globalToken.space[12]}; }
}

`;
