import { globalStyle } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";
import { home } from "./metrics.js";

globalStyle`
.crab-home-section, .crab-home-demo { padding: ${globalToken.space[10]} ${globalToken.space[6]}; }
.crab-home-section-heading { display: flex; align-items: end; justify-content: space-between; gap: ${token.space["group-gap"]}; margin-bottom: ${globalToken.space[6]}; }
.crab-home-section-heading > div:first-child { min-width: 0; }
.crab-home-section-heading h2 { margin-top: ${token.space["component-gap"]}; font-size: ${home.title}; line-height: ${token.typography.headline.large["line-height"]}; letter-spacing: 0; font-weight: ${token.typography.headline.large["font-weight"]}; text-wrap: balance; }
.crab-home-section-note, .crab-home-secondary { color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; line-height: 1.7; }
.crab-home-section-note { max-width: 44rem; margin-top: ${token.space["stack-gap"]}; }
.crab-home-secondary { max-width: 26rem; }
.crab-home-catalog-action { flex: none; min-height: ${home.touch}; }

.crab-home-demo { container: preview-settings / inline-size; position:relative; scroll-margin-top:64px; }
.crab-tour-controls {
    position:sticky; top:72px; z-index:20; width:fit-content; max-width:100%;
    margin:-58px auto 20px; padding:5px 7px 5px 14px; display:flex; align-items:center; gap:4px;
    border-radius:999px; border:1px solid ${token.color.border.subtle};
    background:color-mix(in srgb, ${token.color.background.elevated} 92%, transparent);
    backdrop-filter:blur(18px); box-shadow:0 4px 18px rgb(15 30 48 / .09), 0 1px 3px rgb(15 30 48 / .05);
}
.crab-tour-controls [role=status] { display:flex; align-items:center; gap:8px; margin-right:8px; font-size:13px; white-space:nowrap; }
.crab-tour-controls [role=status]::before {
    content:""; width:7px; height:7px; border-radius:50%; background:#16aa74;
    box-shadow:0 0 0 4px rgb(22 170 116 / .12);
}
[data-tour=manual] .crab-tour-controls [role=status]::before { background:#4087fb; box-shadow:0 0 0 4px rgb(64 135 251 / .13); }
[data-tour=paused] .crab-tour-controls [role=status]::before { background:currentColor; opacity:.55; box-shadow:none; }
.crab-tour-controls button { border-radius:999px; min-height:30px; }
.crab-tour-controls button[aria-label] { width:30px; min-width:30px; padding:0; }
.crab-tour-boundary { display:contents; }
@container preview-settings (max-width: 36rem) {
    .crab-tour-controls { margin:0 auto 16px; gap:2px; padding-inline:10px 4px; }
    .crab-tour-controls [role=status] { margin-right:3px; font-size:12px; }
}
.crab-tour-overlay { position:absolute; inset:0; overflow:clip; z-index:1500; pointer-events:none; }
.crab-tour-pointer {
    position:absolute; top:-3px; left:-3px; opacity:0; transition:opacity .22s ease, scale .28s ease;
    transform-origin:3px 3px; color:#3277ff;
}
.crab-tour-pointer[data-visible] { opacity:1; }
.crab-tour-pointer svg {
    display:block; transform-origin:3px 3px; transition:transform .18s ease;
    filter:drop-shadow(0 2px 2px rgb(12 34 83 / .35)) drop-shadow(0 4px 9px rgb(49 107 255 / .32));
}
.crab-tour-pointer::after, .crab-tour-pointer::before {
    content:""; position:absolute; border-radius:50%; pointer-events:none;
}
.crab-tour-pointer::after {
    left:-21px; top:-21px; width:48px; height:48px; z-index:-1;
    background:radial-gradient(circle, rgb(71 135 255 / .25), transparent 70%);
}
.crab-tour-pointer[data-pressed] svg { animation:crab-tour-press .36s ease; }
.crab-tour-pointer[data-action=drag][data-pressed] svg { animation:none; transform:scale(.83) rotate(-9deg); }
.crab-tour-pointer[data-action=type] svg { transform:translate(4px,3px) scale(.86); }
.crab-tour-pointer[data-action=type]::after { animation:crab-tour-type .5s ease-in-out infinite alternate; }
.crab-tour-pointer[data-pressed]::before {
    width:30px; height:30px; top:-12px; left:-12px; box-sizing:border-box;
    border:2px solid currentColor; background:rgb(68 123 255 / .2);
    animation:crab-tour-click .44s ease-out forwards;
}
@keyframes crab-tour-type { to { scale:.6; opacity:.5; } }
@keyframes crab-tour-press { 32% { transform:scale(.74); } 72% { transform:scale(1.07); } }
@keyframes crab-tour-click { from { scale:.25; opacity:1; } to { scale:1.6; opacity:0; } }
@media (prefers-reduced-motion:reduce) {
    .crab-tour-pointer, .crab-tour-pointer svg, .crab-tour-pointer::before, .crab-tour-pointer::after { transition:none !important; animation:none !important; }
}
.crab-home-theme-controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${globalToken.space[4]};
    margin-bottom: ${globalToken.space[5]};
}
.crab-home-theme-controls > div {
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0,1fr);
    align-items: center;
    gap: ${globalToken.space[2]};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
}
.crab-home-swatch-label { display: inline-flex; align-items: center; gap: ${globalToken.space['1-5']}; }
.crab-home-swatch {
    display: inline-block;
    height: ${globalToken.space['2-5']};
    width: ${globalToken.space['2-5']};
    background-color: ${token.color.brand.primary};
    border-radius: ${token.radius.pill};
    box-shadow: inset 0 0 0 1px color-mix(in srgb, ${token.color.text.primary} 12%, transparent);
}
@container preview-settings (min-width: 36rem) {
    .crab-home-theme-controls { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
    .crab-home-theme-controls > div:last-child { grid-column: 1 / -1; }
}
@container preview-settings (min-width: 54rem) {
    .crab-home-theme-controls {
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr) minmax(0, 4fr);
        gap: ${globalToken.space[6]};
    }
    .crab-home-theme-controls > div:last-child { grid-column: auto; }
}
@container preview-settings (min-width: 66rem) {
    .crab-home-theme-controls > div { grid-template-columns: auto minmax(0,1fr); gap: ${globalToken.space[3]}; font-size: ${token.font.size.body}; }
}
@container preview-settings (max-width: 22rem) {
    .crab-home-swatch { display: none; }
}
.crab-home-demo-surface { min-width: 0; padding: ${globalToken.space[6]}; border: 1px solid ${token.color.border.subtle}; border-radius: ${home.demoRadius}; background: ${token.color.surface.low}; color: ${token.color.text.primary}; box-shadow: none; }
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
.crab-home-footer { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: ${token.space["section-gap"]}; padding-block: ${globalToken.space[12]}; border-top: 1px solid ${token.color.border.subtle}; color: ${token.color.text.secondary}; font-size: ${token.font.size.body}; }
.crab-home-footer strong { color: ${token.color.text.primary}; }
.crab-home-footer nav { display: flex; flex-wrap: wrap; gap: ${token.space["component-gap"]}; }
.crab-home-footer a { min-height: ${home.touch}; }

@media (max-width: 1199px) {
    .crab-home-component-wall { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@media (max-width: 959px) {
    .crab-home-section-heading, .crab-home-demo-heading { align-items: start; flex-direction: column; }
}
@media (max-width: 767px) {
    .crab-home-component-wall { grid-template-columns: minmax(0,1fr); }
    .crab-home-section, .crab-home-demo { padding: ${globalToken.space[10]} ${globalToken.space[4]}; }
    .crab-home-lead { font-size: ${token.typography.body.large["font-size"]}; line-height: ${token.typography.body.large["line-height"]}; }
    .crab-home-section-heading h2 { font-size: ${home.titleSmall}; }
    .crab-home-demo-surface { padding: ${token.space["stack-gap"]}; }
}
@media (max-width: 359px) {
    .crab-home-actions { width: 100%; }
    .crab-home-actions > a { width: 100%; }
    .crab-home-inline-fields { grid-template-columns: minmax(0,1fr); }
    .crab-home-color-field { justify-items: stretch; }
}
@media (forced-colors: active) {
    .crab-home-demo-surface { border: 1px solid CanvasText; }
    .crab-home-status-dot { forced-color-adjust: none; background: Highlight; }
}
`;
