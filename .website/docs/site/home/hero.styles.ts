import { globalStyle } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

globalStyle`
.crab-home { min-width: 0; max-width: 80rem; margin-inline: auto; color: ${token.color.text.primary}; }
.crab-home :where(h1,h2,h3,p,fieldset) { margin: 0; }
.crab-home section { scroll-margin-top: ${globalToken.space[24]}; }
.crab-home-eyebrow { font-size: ${token.font.size.caption}; line-height: 1.5; font-weight: ${token.font.weight.label}; color: ${token.color.text.link}; }

.crab-home-hero { display: grid; grid-template-columns: minmax(0,1fr); gap: ${globalToken.space[8]}; padding-block: ${globalToken.space[6]} ${globalToken.space[12]}; align-items: center; border-bottom: 1px solid ${token.color.border.subtle}; }
.crab-home-intro { display: grid; min-width: 0; justify-items: start; gap: ${globalToken.space[6]}; }
.crab-home-title-group, .crab-home-intro-actions { display: grid; min-width: 0; justify-items: start; gap: ${globalToken.space[4]}; }
.crab-home-title-group .crab-home-eyebrow { display: flex; align-items: center; gap: ${globalToken.space[2]}; font-size: ${token.font.size.body}; font-weight: ${token.font.weight.strong}; }
.crab-home-title-group .crab-home-eyebrow::before { content: ""; width: ${globalToken.space[6]}; height: 3px; background: currentColor; }
.crab-home-intro h1 { font-size: clamp(3.75rem, 6.7vw, 5.75rem); line-height: 1.02; font-weight: ${token.font.weight.strong}; letter-spacing: -.045em; }
.crab-home-intro h1::after { content: ""; display: inline-block; width: .135em; height: .135em; margin-inline-start: .07em; border-radius: .03em; background: ${token.color.brand.primary}; }
.crab-home-headline { font-size: clamp(1.5rem, 2.35vw, 2rem); line-height: 1.35; font-weight: ${token.font.weight.strong}; letter-spacing: -.035em; text-wrap: balance; }
.crab-home-lead { max-width: 28em; font-size: ${token.typography.body.large["font-size"]}; line-height: 1.8; color: ${token.color.text.secondary}; text-wrap: pretty; }
.crab-home-actions, .crab-home-quick-links { display: flex; flex-wrap: wrap; gap: ${globalToken.space[3]}; }
.crab-home-actions > a { min-height: ${token.size[48]}; padding-inline: ${globalToken.space[6]}; font-size: ${token.font.size.body}; }
.crab-home-quick-links a { min-height: ${token.size[40]}; color: ${token.color.text.secondary}; padding-inline: ${globalToken.space[2]}; }
.crab-home-stage { min-width: 0; }
.crab-home-examples {
    display: flex; flex-wrap: wrap; gap: ${globalToken.space[3]}; align-items: center;
    font-size: ${token.font.size.body}; color: ${token.color.text.secondary};
}
.crab-home-examples a { color: ${token.color.text.link}; text-decoration: underline; text-underline-offset: .25em; }
.crab-home-examples a:hover { color: ${token.color.brand.primary}; }
@media (max-width: 479px) { .crab-home-examples span { flex-basis: 100%; } }
.crab-home-hero-preview {
    position: relative; isolation: isolate; display: grid; justify-items: center; min-width: 0;
    padding: clamp(2rem, 4vw, 4rem) ${globalToken.space[8]};
    border-radius: ${token.shape.overlay};
    background: linear-gradient(120deg, color-mix(in srgb, ${token.color.brand.primary} 4%, ${token.color.surface.content}), color-mix(in srgb, ${token.color.brand.primary} 12%, ${token.color.surface.content}));
}
.crab-home-ornaments { pointer-events: none; position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; color: ${token.color.brand.primary}; z-index: -1; }
.crab-home-specimen { position: relative; width: min(100%, 24rem); min-width: 0; display: grid; grid-template-columns: minmax(0,1fr); gap: ${globalToken.space[3]}; }
.crab-home-specimen .crab-home-sample-card, .crab-home-preview-note {
    background: var(--docs-paper, ${token.color.surface.content}); border: 1px solid color-mix(in srgb, ${token.color.brand.primary} 18%, transparent);
    border-radius: ${token.shape.card}; box-shadow: 0 12px 36px -12px color-mix(in srgb, ${token.color.brand.primary} 17%, transparent);
}
.crab-home-preview-form { display: grid; min-width: 0; gap: ${globalToken.space[4]}; padding-top: ${globalToken.space[2]}; }
.crab-home-preview-option, .crab-home-preview-note { display: flex; align-items: center; justify-content: space-between; gap: ${globalToken.space[3]}; }
.crab-home-preview-note { padding: ${globalToken.space[3]} ${globalToken.space[4]}; flex-wrap: wrap; font-size: ${token.font.size.caption}; color: ${token.color.text.secondary}; }
.crab-home-preview-note > span { overflow-wrap: anywhere; }
.crab-home-preview-option strong { font-size: ${token.font.size.body}; font-weight: ${token.font.weight.strong}; }
.crab-home-preview-form .crab-home-preview-option { width: 100%; text-align: start; }
.crab-home-preview-option > span > span { display: block; margin-top: ${globalToken.space[1]}; font-size: ${token.font.size.caption}; color: ${token.color.text.secondary}; }
.crab-home-preview-status { min-height: 1.5em; text-align: center; font-size: ${token.font.size.caption}; line-height: 1.5; color: ${token.color.text.secondary}; overflow-wrap: anywhere; }
.crab-home-section, .crab-home-demo { padding-inline: 0; padding-block: ${globalToken.space[10]}; }
.crab-home-section-heading h2 { font-size: ${token.typography.headline.medium["font-size"]}; font-weight: ${token.font.weight.strong}; }
@container (min-width: 900px) {
    .crab-home-hero { grid-template-columns: minmax(0,1fr) minmax(0,1.12fr); gap: ${globalToken.space[10]}; padding-block: ${globalToken.space[8]} ${globalToken.space[12]}; }
}
@media (max-width: 599px) {
    .crab-home-hero { padding-block: ${globalToken.space[4]} ${globalToken.space[8]}; gap: ${globalToken.space[5]}; }
    .crab-home-title-group, .crab-home-intro-actions { gap: ${globalToken.space[3]}; }
    .crab-home-intro { gap: ${globalToken.space[4]}; }
    .crab-home-hero-preview { padding: 1rem ${globalToken.space[3]} ${globalToken.space[3]}; }
    .crab-home-preview-note { padding-inline: ${globalToken.space[3]}; }
    .crab-home-section, .crab-home-demo { padding-block: ${globalToken.space[8]}; }
}
@media (forced-colors: active) {
    .crab-home-ornaments { display: none; }
    .crab-home-specimen .crab-home-sample-card, .crab-home-preview-note { border-color: CanvasText; }
}
`;
