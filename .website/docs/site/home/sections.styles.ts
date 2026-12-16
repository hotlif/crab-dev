import { globalStyle } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

globalStyle`
.crab-home-section, .crab-home-demo { padding: ${globalToken.space[10]} ${globalToken.space[6]}; }
.crab-home-section-heading { display: flex; align-items: end; justify-content: space-between; gap: ${token.space["group-gap"]}; margin-bottom: ${globalToken.space[6]}; }
.crab-home-section-heading > div:first-child { min-width: 0; }
.crab-home-section-heading h2 { margin-top: ${token.space["component-gap"]}; font-size: ${token.typography.headline.large["font-size"]}; line-height: ${token.typography.headline.large["line-height"]}; letter-spacing: 0; font-weight: ${token.typography.headline.large["font-weight"]}; text-wrap: balance; }
.crab-home-section-note, .crab-home-secondary { color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; line-height: 1.7; }
.crab-home-section-note { max-width: 44rem; margin-top: ${token.space["stack-gap"]}; }
.crab-home-secondary { max-width: 26rem; }
.crab-home-catalog-action { flex: none; min-height: ${token.size.control}; }

.crab-home-demo { container: preview-settings / inline-size; position:relative; scroll-margin-top:64px; }
.crab-home-demo[aria-busy] { min-height: 52rem; }
@media (max-width: 959px) { .crab-home-demo[aria-busy] { min-height: 112rem; } }
.crab-home-footer { content-visibility:auto; contain-intrinsic-block-size:auto 136px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: ${token.space["section-gap"]}; padding-block: ${globalToken.space[12]}; border-top: 1px solid ${token.color.border.subtle}; color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; }
.crab-home-footer strong { color: ${token.color.text.primary}; }
.crab-home-footer nav { display: flex; flex-wrap: wrap; gap: ${token.space["component-gap"]}; }
.crab-home-footer a { min-height: ${token.size.control}; }

@media (max-width: 959px) {
    .crab-home-section-heading, .crab-home-demo-heading { align-items: start; flex-direction: column; }
}
@media (max-width: 767px) {
    .crab-home-section, .crab-home-demo { padding: ${globalToken.space[10]} ${globalToken.space[4]}; }
    .crab-home-lead { font-size: ${token.typography.body.large["font-size"]}; line-height: ${token.typography.body.large["line-height"]}; }
    .crab-home-section-heading h2 { font-size: ${token.typography.headline.small["font-size"]}; }
}
@media (max-width: 359px) {
    .crab-home-actions { width: 100%; }
    .crab-home-actions > a { width: 100%; }
}
`;
