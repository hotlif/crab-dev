import { globalStyle } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

globalStyle`
.crab-home-demo-surface { min-width: 0; padding: ${globalToken.space[6]}; border: 1px solid ${token.color.border.subtle}; border-radius: ${token.shape.card}; background: ${token.color.surface.low}; color: ${token.color.text.primary}; box-shadow: none; }
.crab-home-demo .crab-home-demo-surface[data-theme="dark"] { background: ${token.color.surface.canvas}; }
.crab-home-component-wall { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); align-items: start; gap: ${token.space["section-gap"]}; }
.crab-home-component-column { display: grid; min-width: 0; gap: ${token.space["section-gap"]}; }
.crab-home-component-column > * { min-width: 0; }
.crab-home-control-stack { display: grid; gap: ${token.space["section-gap"]}; }
.crab-home-field { display: grid; min-width: 0; gap: ${token.space["component-gap"]}; color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; }
.crab-home-field > :last-child { width: 100%; }
.crab-home-inline-fields { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: end; gap: ${token.space["stack-gap"]}; }
.crab-home-color-field { justify-items: start; }
.crab-home-fieldset { display: grid; gap: ${token.space["component-gap"]}; min-width: 0; padding: 0; border: 0; }
.crab-home-fieldset legend { padding: 0; margin-bottom: ${token.space["component-gap"]}; color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; }
.crab-home-fieldset > div { display: flex; flex-wrap: wrap; gap: ${token.space["stack-gap"]}; }
.crab-home-team-row, .crab-home-status-row, .crab-home-switch-row { display: flex; align-items: center; justify-content: space-between; gap: ${token.space["stack-gap"]}; }
.crab-home-team-row > span, .crab-home-status-row { color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; }
.crab-home-switch-row > span { display: grid; }
.crab-home-switch-row small { color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; }
.crab-home-status-dot { display: inline-block; width: ${globalToken.space[2]}; height: ${globalToken.space[2]}; margin-inline-end: ${token.space["component-gap"]}; border-radius: ${token.radius.pill}; background: ${token.color.feedback.success.text}; }
.crab-home-account-card { text-align: center; }
.crab-home-account-card > div { display: grid; justify-items: stretch; gap: ${token.space["section-gap"]}; }
.crab-home-account-card h3 { font-size: ${token.font.size.heading}; font-weight: ${token.typography.title.large.emphasized['font-weight']}; }
.crab-home-account-card p { color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; line-height: 1.7; }
.crab-home-account-mark { display: grid; place-items: center; justify-self: center; width: ${globalToken.space[12]}; aspect-ratio: 1; border-radius: ${token.shape.card}; background: ${token.color.surface.low}; color: ${token.color.text.primary}; font-size: ${token.font.size.heading}; font-weight: ${token.typography.title.large.emphasized['font-weight']}; }
.crab-home-divider { position: relative; display: grid; place-items: center; color: ${token.color.text.tertiary}; font-size: ${token.font.size.caption}; }
.crab-home-divider::before { content: ""; position: absolute; inset-inline: 0; border-top: 1px solid ${token.color.border.subtle}; }
.crab-home-divider span { position: relative; padding-inline: ${token.space["stack-gap"]}; background: ${token.color.background.elevated}; }
.crab-home-tag-row, .crab-home-button-row { display: flex; flex-wrap: wrap; gap: ${token.space["component-gap"]}; }
.crab-home-demo-feedback { display: block; min-height: ${globalToken.space[8]}; margin-top: ${token.space["section-gap"]}; padding: ${token.space["stack-gap"]} ${token.space["section-gap"]}; border-radius: ${token.radius.md}; background: ${token.color.background.surface}; color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; }

.crab-home-showcase [data-live-example] { border-radius: ${token.radius.lg}; overflow: visible; }
@media (max-width: 1199px) {
    .crab-home-component-wall { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@media (max-width: 767px) {
    .crab-home-component-wall { grid-template-columns: minmax(0,1fr); }
    .crab-home-demo-surface { padding: ${token.space["stack-gap"]}; }
}
@media (max-width: 359px) {
    .crab-home-inline-fields { grid-template-columns: minmax(0,1fr); }
    .crab-home-color-field { justify-items: stretch; }
}
@media (forced-colors: active) {
    .crab-home-demo-surface { border: 1px solid CanvasText; }
    .crab-home-status-dot { forced-color-adjust: none; background: Highlight; }
}
`;
