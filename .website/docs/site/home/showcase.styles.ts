import { globalStyle } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

globalStyle`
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
.crab-home-fields-placeholder { min-height: 40rem; }
@media (max-width: 959px) { .crab-home-fields-placeholder { min-height: 96rem; } }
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
`;
