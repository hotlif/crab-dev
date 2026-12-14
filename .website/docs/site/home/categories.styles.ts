import { globalStyle } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

globalStyle`
.crab-home-categories-section { container: home-categories / inline-size; }
.crab-home-categories-section > .crab-home-section-heading,
.crab-home-demo > .crab-home-demo-heading {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: ${globalToken.space[2]};
    margin-bottom: ${globalToken.space[4]};
}
.crab-home-categories-section .crab-home-section-heading h2,
.crab-home-demo .crab-home-demo-heading h2 {
    margin: 0;
    font-size: ${token.typography.headline.small["font-size"]};
    line-height: ${token.typography.headline.small["line-height"]};
}
.crab-home-categories {
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: 1px;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.border.subtle};
    overflow: clip;
}
.crab-home-category {
    min-width: 0;
    container: category / inline-size;
    background: var(--docs-paper, ${token.color.surface.content});
}
.crab-home-category-panel {
    padding: ${globalToken.space[5]} ${globalToken.space[6]} ${globalToken.space[4]};
    display: grid;
    gap: ${globalToken.space[2]};
}
.crab-home-category-panel h3 {
    display: flex;
    gap: ${globalToken.space[3]};
    align-items: center;
    font-size: ${token.typography.title.medium["font-size"]};
    line-height: ${token.typography.title.medium["line-height"]};
    font-weight: ${token.font.weight.strong};
    color: ${token.color.text.primary};
}
.crab-home-category-panel h3 svg { color: ${token.color.brand.primary}; flex: none; }
.crab-home-component-links {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0 ${globalToken.space[1]};
    margin-inline: calc(-1 * ${globalToken.space[2]});
}
.crab-home-component-links .crab-home-category-link {
    display: inline-flex;
    align-items: center;
    padding-inline: ${globalToken.space[2]};
    min-height: ${token.size[32]};
    border-radius: ${token.shape.control};
    font-size: ${token.font.size.body};
    color: ${token.color.text.secondary};
    text-decoration: none;
}
.crab-home-component-links .crab-home-category-link:is(:hover,:focus-visible) {
    color: ${token.color.text.link};
    background: ${token.color.background["hover-subtle"]};
}
.crab-home-component-links .crab-home-category-link:focus-visible {
    outline: ${globalToken.space["0-5"]} solid ${token.color.focus.ring};
    outline-offset: -${globalToken.space["0-5"]};
}
@container home-categories (min-width: 40rem) {
    .crab-home-categories { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@container home-categories (min-width: 64rem) {
    .crab-home-categories { grid-template-columns: repeat(3,minmax(0,1fr)); }
}
@container category (max-width: 23rem) {
    .crab-home-category-panel { padding: ${globalToken.space[4]}; }
    .crab-home-component-links { column-gap: 0; }
}
@container category (max-width: 18rem) {
    .crab-home-component-links { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (pointer: coarse) {
    .crab-home-component-links .crab-home-category-link { min-height: ${token.size["touch-target"]}; }
}
@media (forced-colors: active) {
    .crab-home-categories { border-color: CanvasText; background: CanvasText; }
    .crab-home-component-links .crab-home-category-link:focus-visible { outline-color: Highlight; }
}
`;
