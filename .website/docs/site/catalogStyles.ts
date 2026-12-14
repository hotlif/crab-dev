import { defineTokens, globalStyle } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

// Documentation-only layout candidates; future L3 catalog presentation tokens.
const catalogToken = defineTokens({
    artworkWidth: "240px",
    artworkHeight: "112px",
});

// eslint-disable-next-line @typescript-eslint/no-unused-expressions
globalStyle`
.crab-catalog-intro { margin-bottom: ${globalToken.space[6]}; }
.crab-catalog-actions { display: flex; align-items: center; flex-wrap: wrap; gap: ${globalToken.space[2]}; margin-bottom: ${globalToken.space[4]}; }
.crab-catalog-filter { flex: 1 1 18rem; min-width: 0; max-width: 32rem; }
.crab-catalog-result { margin-inline-end: auto; color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; }
.crab-catalog-section[hidden], .crab-catalog-categories:empty { display: none; }
.crab-catalog-grid .crab-catalog-item[hidden] { display: none; }
.crab-catalog-actions a { min-height: ${globalToken.space[10]}; font-size: ${token.font.size.body}; }
.crab-catalog-arrow { width: ${globalToken.space[5]}; height: ${globalToken.space[5]}; flex: none; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.crab-catalog-categories { display: grid; grid-template-columns: repeat(auto-fill,minmax(min(100%,10.5rem),1fr)); gap: ${globalToken.space[2]}; }
.crab-catalog-categories a { width: 100%; height: auto; min-height: ${token.size.control}; padding: ${token.space["component-gap"]} ${token.space["stack-gap"]}; color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; border-radius: ${token.shape.control}; background: var(--docs-paper, ${token.color.surface.content}); border: 1px solid ${token.color.border.subtle}; }
.crab-catalog-categories a > span { display: flex; width: 100%; gap: ${token.space["stack-gap"]}; align-items: center; justify-content: space-between; }
.crab-catalog-category-count { font-size: ${token.font.size.caption}; font-variant-numeric: tabular-nums; color: ${token.color.text.secondary}; }
.crab-catalog-categories a:hover { background: ${token.color.background["hover-subtle"]}; color: ${token.color.text.primary}; }
.crab-catalog-section { margin-bottom: ${globalToken.space[12]}; scroll-margin-top: ${globalToken.space[24]}; }
.crab-catalog-section-heading { display: flex; align-items: center; gap: ${token.space["stack-gap"]}; margin-bottom: ${token.space["section-gap"]}; }
.crab-catalog-section-heading h2 { margin: 0; font-size: ${token.typography.headline.small["font-size"]}; font-weight: ${token.font.weight.strong}; line-height: ${token.typography.headline.small["line-height"]}; letter-spacing: 0; }
.crab-catalog-section-heading h2 > a { display: none; }
.crab-catalog-count { padding: ${globalToken.space[1]} ${globalToken.space[2]}; border-radius: ${token.radius.sm}; background: ${token.color.surface.low}; font-size: ${token.font.size.caption}; color: ${token.color.text.secondary}; font-variant-numeric: tabular-nums; }
.crab-catalog-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: ${globalToken.space[4]}; }
.crab-catalog-grid .crab-catalog-item { display: flex; align-items: start; height: 100%; min-width: 0; width: 100%; padding: ${token.space["stack-gap"]} ${token.space["stack-gap"]} ${token.space["section-gap"]}; border: ${globalToken.space.px} solid ${token.color.border.subtle}; border-radius: ${token.shape.card}; text-align: left; white-space: normal; color: ${token.color.text.primary}; background: var(--docs-paper, ${token.color.surface.content}); box-shadow: none; transition: background ${token.motion.interaction}, border-color ${token.motion.interaction}; }
.crab-catalog-item > span { display: block; width: 100%; min-width: 0; }
.crab-catalog-item-heading { display: flex; align-items: center; justify-content: space-between; gap: ${token.space["component-gap"]}; margin: ${token.space["section-gap"]} ${token.space["stack-gap"]} ${token.space["component-gap"]}; }
.crab-catalog-item-title { display: flex; align-items: baseline; flex-wrap: wrap; gap: ${token.space["inline-gap"]} ${token.space["component-gap"]}; min-width: 0; }
.crab-catalog-item-heading strong { min-width: 0; overflow-wrap: anywhere; font-size: ${token.typography.title.medium["font-size"]}; font-weight: ${token.font.weight.strong}; line-height: ${token.typography.title.medium["line-height"]}; }
.crab-catalog-item-heading svg { color: ${token.color.text.secondary}; }
.crab-catalog-item-label { color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; font-weight: ${token.font.weight.body}; line-height: 1.5; }
.crab-catalog-artwork {
    position: relative; display: grid; place-items: center; padding-block: ${globalToken.space[3]}; border-radius: ${token.shape.control};
    background-color: ${token.color.surface.low};
    background-image: radial-gradient(color-mix(in srgb, ${token.color.brand.primary} 15%, transparent) 1px, transparent 1px);
    background-size: 16px 16px;
}
.crab-catalog-purpose { position: absolute; top: ${globalToken.space[2]}; inset-inline-start: ${globalToken.space[2]}; background: ${token.color.surface.low}; padding-inline: ${globalToken.space[1]}; color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; font-weight: ${token.font.weight.body}; }
.crab-catalog-preview { display: block; width: 100%; max-width: ${catalogToken.artworkWidth}; height: ${catalogToken.artworkHeight}; overflow: visible; }
.crab-catalog-item-description { display: block; margin-inline: ${token.space["stack-gap"]}; color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; font-weight: ${token.font.weight.body}; line-height: 1.65; overflow-wrap: anywhere; text-wrap: pretty; }
.crab-catalog-preview .cc-surface { fill: ${token.color.background.surface}; stroke: ${token.color.border.default}; stroke-width: 1; }
.crab-catalog-preview .cc-brand { fill: ${token.color.brand.primary}; stroke: ${token.color.brand.primary}; }
.crab-catalog-preview .cc-button-shape rect { rx: ${token.shape.button}; }
.crab-catalog-preview .cc-on-brand { fill: ${token.color.text["on-brand"]}; stroke: ${token.color.text["on-brand"]}; }
.crab-catalog-preview .cc-soft { fill: ${token.color.background.selected}; stroke: none; }
.crab-catalog-preview .cc-text { fill: ${token.color.text.primary}; stroke: ${token.color.text.primary}; }
.crab-catalog-preview .cc-muted { fill: ${token.color.text.secondary}; stroke: ${token.color.text.secondary}; }
.crab-catalog-preview .cc-border { fill: ${token.color.border.subtle}; stroke: ${token.color.border.subtle}; }
.crab-catalog-preview .cc-line { fill: none; stroke-width: 4; stroke-linecap: round; }
.crab-catalog-preview .cc-stroke { fill: none; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.crab-catalog-preview .cc-thick { stroke-width: 3; }
.crab-catalog-preview :is(.cc-label, .cc-small, .cc-heading) { stroke: none; font-family: ${token.font.family.body}; font-size: ${token.font.size.caption}; font-weight: ${token.font.weight.body}; }
/* SVG has no flex ordering: mirror the layout for order=1, then restore each glyph's direction. */
.crab-catalog-preview .cc-required-layout { color: ${token.color.text.primary}; transform-box: fill-box; transform-origin: center; transform: scaleX(calc(0 - ${token.field.required.order})); }
.crab-catalog-preview .cc-required-caption { transform: translateX(${token.field.required.gap}); }
.crab-catalog-preview :is(.cc-required-text, .cc-required-marker) { fill: currentColor; transform-box: fill-box; transform-origin: center; transform: scaleX(calc(0 - ${token.field.required.order})); }
.crab-catalog-preview .cc-required-marker { color: ${token.field.required.color}; }
.crab-catalog-preview .cc-form-inline { opacity: ${token.form.field.inline}; }
.crab-catalog-preview .cc-form-outlined { opacity: calc(1 - ${token.form.field.inline}); }
.crab-catalog-preview .cc-form-inline .cc-label { font-size: ${token.field.label['font-size']}; }
.crab-catalog-preview .cc-form-outlined .cc-label { font-size: ${token.field.label['font-size']}; }
.crab-catalog-preview :is(.cc-form-field, .cc-form-field-background) { fill: ${token.color.background.surface}; rx: ${token.shape.control}; }
.crab-catalog-preview .cc-form-field { stroke: ${token.color.border.default}; stroke-width: 1; }
.crab-catalog-preview .cc-form-outline { fill: none; stroke: ${token.color.border.default}; stroke-width: 1; }
.crab-catalog-preview :is(.cc-form-inline, .cc-form-outlined) .cc-form-value { fill: ${token.color.text.primary}; font-size: ${token.field.input['font-size']}; }
.crab-catalog-preview :is(.cc-form-inline, .cc-form-outlined) .cc-on-brand { font-size: ${token.font.size.body}; }
.crab-catalog-preview .cc-small { font-size: ${globalToken.font.size.xs}; }
.crab-catalog-preview .cc-heading { font-size: ${token.font.size.subhead}; font-weight: ${token.font.weight.heading}; }
.crab-catalog-grid .crab-catalog-item:hover { border-color: color-mix(in oklab, ${token.color.brand.primary} 54%, ${token.color.border.subtle}); box-shadow: ${token.shadow.card}; }
.crab-catalog-item:hover .crab-catalog-item-heading { color: ${token.color.text.link}; }
.crab-catalog-grid .crab-catalog-item:focus-visible { outline: 2px solid ${token.color.focus.ring}; outline-offset: 3px; }
@media (max-width: 1199px) { .crab-catalog-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@media (max-width: 767px) {
    .crab-catalog-grid { grid-template-columns: minmax(0,1fr); }
    .crab-catalog-intro, .crab-catalog-section { margin-bottom: ${globalToken.space[5]}; }
    .crab-catalog-filter { flex-basis: 100%; max-width: none; }
    .crab-catalog-actions { gap: ${globalToken.space[1]}; }
    .crab-catalog-result:empty { display: none; }
    .crab-catalog-result:not(:empty) { flex-basis: 55%; }
    .crab-catalog-actions a, .crab-catalog-categories a { min-height: ${token.size[48]}; }
    .crab-catalog-categories { grid-template-columns: repeat(2,minmax(0,1fr)); gap: ${token.space["inline-gap"]}; }
    .crab-catalog-categories a { padding-inline: ${token.space["component-gap"]}; }
    .crab-catalog-preview { height: ${globalToken.space[24]}; }
}
@media (prefers-reduced-motion: reduce) { .crab-catalog-grid .crab-catalog-item { transition: none; } }
@media (forced-colors: active) {
    .crab-catalog-grid .crab-catalog-item, .crab-catalog-categories { border-color: CanvasText; }
    .crab-catalog-item-heading { border-color: CanvasText; }
    .crab-catalog-preview .cc-surface { fill: Canvas; stroke: CanvasText; }
    .crab-catalog-preview :is(.cc-brand, .cc-text, .cc-muted, .cc-border) { fill: CanvasText; stroke: CanvasText; }
    .crab-catalog-preview :is(.cc-soft, .cc-on-brand) { fill: Canvas; stroke: CanvasText; }
    .crab-catalog-preview :is(.cc-line, .cc-stroke) { fill: none; }
    .crab-catalog-preview :is(.cc-label, .cc-small, .cc-heading) { stroke: none; }
    .crab-catalog-preview .cc-required-layout { color: CanvasText; }
    .crab-catalog-preview .cc-required-marker { color: inherit; }
    .crab-catalog-preview :is(.cc-form-field, .cc-form-field-background) { fill: Canvas; }
    .crab-catalog-preview :is(.cc-form-field, .cc-form-outline) { stroke: CanvasText; }
    .crab-catalog-preview :is(.cc-form-inline, .cc-form-outlined) .cc-form-value { fill: CanvasText; }
}
`;
