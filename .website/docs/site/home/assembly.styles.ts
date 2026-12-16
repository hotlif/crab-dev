import { globalStyle } from "@crab-dev/css";
import { token } from "../../_build/style-tokens.mjs";

globalStyle`
.crab-build-placeholder { min-height:370px; }
.crab-build-avatar {
    display:inline-grid; place-items:center; width:24px; height:24px; border-radius:50%;
    background:${token.color.surface.low}; color:${token.color.text.primary}; font-weight:600;
}
.crab-build-tag {
    display:inline-block; padding:0 8px; line-height:24px; border-radius:6px; white-space:nowrap;
    color:${token.color.feedback.success.text}; background:${token.color.feedback.success.background};
}
.crab-build-tag[data-tone=warning] {
    color:${token.color.feedback.warning.text}; background:${token.color.feedback.warning.background};
}
.crab-build-input {
    border:1px solid ${token.color.border.subtle}; border-radius:${token.shape.control};
    background:${token.color.surface.content}; font-size:16px; line-height:38px; text-align:start; padding-inline:12px;
}
.crab-build-input span { display:block; position:absolute; top:-22px; line-height:20px; font-size:14px; }
.crab-build-switch { min-height:41px; }
.crab-build-switch::after {
    content:""; width:40px; height:24px; border-radius:12px;
    background:radial-gradient(circle at 28px 50%,var(--build-paper) 9px,transparent 10px),var(--build-accent);
}
.crab-build-tabs { padding:2px 14px 2px 2px; line-height:28px; background:var(--build-edge); border-radius:8px; }
.crab-build-tabs b {
    display:inline-block; color:var(--build-accent); background:var(--build-paper);
    padding-inline:14px; margin-inline-end:14px; border-radius:6px;
}
.crab-home-hero-preview {
    --build-accent: ${token.color.brand.primary};
    --build-paper: var(--docs-paper, ${token.color.surface.content});
    --build-edge: color-mix(in srgb, var(--build-accent) 16%, transparent);
    --build-muted: ${token.color.text.secondary};
}
.crab-build-controls {
    position:relative; isolation:isolate; display:flex; align-items:center; gap:2px; max-width:100%; padding:3px;
    background:var(--build-edge); border-radius:12px;
}
.crab-build-controls button {
    --button-text-background-color-hover: transparent; --button-text-background-color-active: transparent;
    min-width:28px; height:32px; border:0; border-radius:9px;
    background:transparent; color:inherit; font:inherit; font-size:12px; cursor:pointer;
    padding:0 clamp(5px,1vw,12px); white-space:nowrap;
}
.crab-build-controls button:hover { color:var(--build-accent); }
.crab-build-controls button[aria-pressed=true] {
    color:var(--build-accent);
}
.crab-build-controls::before {
    content:""; position:absolute; z-index:-1; inset-block:3px; left:0;
    transform:translateX(var(--tab-left,3px)); width:var(--tab-width,0px);
    border-radius:9px; background:var(--build-paper); box-shadow:0 1px 4px #0001;
}
.crab-home-hero-preview { overflow:clip; }
.crab-build-controls button:last-child { position:relative; flex:0 0 32px; width:32px; padding:0; }
.crab-build-controls button:last-child svg { position:absolute; inset:0; margin:auto; pointer-events:none; }
.crab-clock { transform:rotate(-90deg); opacity:0; }
.crab-build {
    position:relative; width:min(100%,28rem); min-height:370px; container-type:inline-size;
    font-size:12px; line-height:1.4; isolation:isolate;
}
.crab-build-frame {
    position:absolute; inset:0 3% 4px; text-align:center; font:11px/32px monospace;
    background:var(--build-paper); border-radius:16px; color:var(--build-muted);
    box-shadow:0 0 0 1px var(--build-edge),0 15px 30px var(--build-edge);
    opacity:0; transform:scale(.94);
}
.crab-build-frame::after {
    content:""; display:block; height:1px; margin:0 12px; background:var(--build-edge);
}
.crab-build-frame i {
    position:absolute; left:15px; top:14px; width:6px; height:6px; border-radius:50%;
    background:var(--build-accent); box-shadow:10px 0 var(--build-edge),20px 0 var(--build-edge);
}
.crab-build[data-phase=page] .crab-build-frame { opacity:1; transform:none; }
.crab-piece {
    position:absolute; left:0; top:0; z-index:2;
    --px:calc(var(--x) + var(--side) * var(--spread,0px));
    --py:var(--y);
    translate:var(--px) 0;
    opacity:var(--depth);
    transform:translate(-50%,calc(var(--py) - 50%)) rotate(calc(var(--tilt) + var(--turn,0deg))) scale(var(--size));
    text-align:center;
}
.crab-piece > div {
    background:var(--build-paper); border-radius:12px;
    box-shadow:0 0 0 1px var(--build-edge),0 10px 20px var(--build-edge);
}
.crab-build[data-phase=pick] .crab-piece[data-picked=yes] > div {
    box-shadow:0 0 0 1px var(--build-edge),0 8px 25px var(--build-edge);
}
.crab-build:not([data-phase=pool]) .crab-piece[data-picked=no] {
    opacity:0; pointer-events:none;
    translate:calc(var(--px) + var(--entry-x)) 0;
    transform:translate(-50%,calc(var(--py) - 50% + var(--entry-y))) rotate(var(--tilt)) scale(calc(var(--size) * .72));
}
.crab-home-hero-preview[data-cycle="1"] { --spread:3px; --turn:1.5deg; }
.crab-home-hero-preview[data-cycle="2"] { --spread:-2px; --turn:-1.5deg; }
.crab-build[data-phase=page] .crab-piece[data-picked=yes],
.crab-build .crab-piece[data-shared=yes] {
    translate:var(--dock-x) 0; opacity:1;
    transform:translate(-50%,calc(var(--dock-y) - 50%)) rotate(0deg) scale(1);
}
.crab-build[data-phase=page] .crab-piece[data-picked=yes] > div,
.crab-build[data-phase] .crab-piece[data-shared=yes] > div { box-shadow:none; }
.crab-build-stat strong { font-variant-numeric:tabular-nums; }
.crab-build-title, .crab-build-row, .crab-build-trend > div {
    display:flex; align-items:center; justify-content:space-between; gap:6px;
}
.crab-build-title { justify-content:start; font-size:clamp(12px,4cqw,16px); padding-block:7px; white-space:nowrap; }
.crab-build-title svg { width:18px; color:var(--build-accent); }
.crab-build-stat, .crab-build-row, .crab-build-trend {
    border:1px solid var(--build-edge); border-radius:12px; padding:8px 10px; text-align:start;
}
.crab-build-stat { position:relative; display:grid; align-content:center; height:70px; }
.crab-build-stat strong { font-size:clamp(16px,6cqw,23px); letter-spacing:-.03em; }
.crab-build-stat svg { width:25%; position:absolute; right:8px; bottom:16px; color:var(--build-accent); }
.crab-build-stat span, .crab-build-row span:not([class]), .crab-build-trend span:not([class]) { color:var(--build-muted); }
.crab-build-row svg { width:32px; color:var(--build-accent); }
.crab-build-row strong { margin-inline-end:auto; }
.crab-build-row progress { width:30%; accent-color:var(--build-accent); }
.crab-build-trend > svg { width:100%; height:108px; display:block; color:var(--build-accent); }
.crab-build-trend span:not([class]) { font-size:10px; }
.crab-build .crab-home-preview-option { text-align:start; width:100%; }
.crab-build .crab-home-preview-note { padding:6px; gap:4px; justify-content:center; box-shadow:none; }
.crab-build .crab-home-preview-note > span { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
/* Reserve the fixed controls above the footer, then let the status and tabs grow together. */
.crab-build > div:last-child { padding-block:255px 20px; }
.crab-build .crab-piece:has(.crab-home-preview-status) { position:relative; top:-255px; }
.crab-build[data-phase=page] .crab-piece[data-picked=yes]:has(.crab-home-preview-status) {
    transform:translate(-50%,var(--dock-y));
}
.crab-build .crab-home-preview-status { padding-block:2px 8px; font-size:11px; }
.crab-build[data-phase] .crab-piece[data-bare=yes] > div, .crab-build[data-phase] .crab-piece:has(button) > div { background:transparent; box-shadow:none; }
.crab-build[data-phase] .crab-piece[data-shared=yes] > div { box-shadow:none; }
.crab-build .crab-task {
    display:grid; justify-items:center; justify-content:stretch; gap:9px;
    padding:12px 3px; text-align:center;
}
.crab-build .crab-task strong { margin:0; }
.crab-build .crab-task progress { width:82%; min-width:0; height:7px; }
.crab-build .crab-task > span:first-child { color:var(--build-accent); font-weight:600; }
.crab-build-row small { display:block; color:var(--build-muted); font-weight:400; }
.crab-build[data-scene="2"] .crab-build-stat { height:54px; padding-block:3px; }
.crab-build[data-scene="2"] .crab-build-stat strong { font-size:17px; }
.crab-order-search {
    display:flex; align-items:center; gap:7px; height:30px; padding-inline:10px;
    border:1px solid var(--build-edge); border-radius:8px; color:var(--build-muted);
}
/* Keep landing lanes below the metrics, with separate columns for the board. */
.crab-build:not([data-phase=pool]) .crab-piece:has(.crab-task) {
    --px:var(--dock-x); --py:245px; --size:.73 !important;
}
.crab-build:not([data-phase=pool]) .crab-piece:has(.crab-build-row:not(.crab-task),.crab-order-search,.crab-build-trend) {
    --py:var(--dock-y);
}
.crab-build:not([data-phase=pool]) .crab-piece:has(.crab-task,.crab-build-row,.crab-order-search) {
    --entry-y:12px !important;
}
.crab-clock { transition:opacity .25s; }
@container (max-width:310px) {
    .crab-build-stat svg, .crab-home-preview-option strong + span { display:none; }
    .crab-build-row progress { width:20%; }
    .crab-build-row { padding-inline:5px; gap:3px; }
    .crab-build .crab-home-preview-note { font-size:10px; }
}
@keyframes crab-status-in { from { opacity:0; } to { opacity:1; } }
@keyframes crab-piece-float {
    from { translate:calc(-3px * var(--side)) calc(-1 * var(--lift)); rotate:-1deg; }
    to { translate:calc(3px * var(--side)) var(--lift); rotate:1deg; }
}
@keyframes crab-bars-grow { from { transform:scaleY(0); } }
@keyframes crab-chart-reveal { from { clip-path:inset(0 100% 0 0); } to { clip-path:inset(0); } }
@keyframes crab-pop { from { scale:.86; } 70% { scale:1.025; } to { scale:1; } }
@keyframes crab-countdown { from { stroke-dashoffset:63; } to { stroke-dashoffset:0; } }
@media (prefers-reduced-motion:no-preference) {
    .crab-build-controls::before { transition:transform .42s cubic-bezier(.25,.8,.25,1.08), width .38s ease; }
    .crab-build-controls button { transition:color .24s ease; }
    .crab-build-controls[data-phase=page] .crab-clock {
        stroke-dasharray:63; animation:crab-countdown var(--scene-duration) linear both;
    }
    .crab-build-controls[data-playing=yes] .crab-clock { opacity:.62; }
    .crab-build-controls[data-playing=no] .crab-clock { animation-play-state:paused; }
    .crab-build-frame { transition:opacity .46s,transform .65s cubic-bezier(.32,0,.22,1); }
    /* Separate horizontal and vertical easing bends the flight without animating layout. */
    .crab-piece {
        transition:translate .76s cubic-bezier(.22,.65,.28,1),transform .82s cubic-bezier(.38,0,.2,1.035),opacity .48s ease;
    }
    .crab-piece > div { transition:box-shadow .55s; }
    /* Return the page first, then bring the rest of the pool in from the perimeter. */
    .crab-build[data-phase=pool] .crab-piece[data-picked=no] {
        transition-delay:calc(.17s + var(--delay));
        transition-duration:.65s,.68s,.5s;
    }
    .crab-build[data-phase=pick] .crab-piece[data-picked=no] {
        transition-duration:.54s,.54s,.4s;
    }
    .crab-build[data-phase=pick] .crab-piece[data-picked=yes][data-shared=no] {
        transition-duration:.57s,.58s,.42s;
        transition-delay:calc(var(--delay) * .45);
    }
    .crab-build[data-phase=pick] .crab-piece[data-shared=yes] {
        transform:translate(-50%,calc(var(--dock-y) - 50% - 5px)) rotate(0deg) scale(.965);
        transition-duration:.38s;
    }
    .crab-build[data-phase=pick] .crab-piece[data-shared=yes] > div {
        animation:crab-status-in .36s ease-out;
    }
    .crab-home-ornaments { transition:opacity .85s ease; }
    .crab-home-hero-preview[data-phase=pool] .crab-home-ornaments { opacity:.55; }
    .crab-build[data-phase=page] .crab-home-preview-status { animation:crab-status-in .4s .9s backwards; }
    .crab-build[data-phase=page] .crab-piece[data-picked=yes] { transition-delay:var(--delay); }
    .crab-build[data-phase=pool] .crab-piece > div,
    .crab-build[data-phase=pick] .crab-piece[data-picked=yes][data-shared=no] > div {
        animation:crab-piece-float var(--float-time) ease-in-out var(--drift) infinite alternate;
    }
    .crab-piece[data-shared=yes] > div { transition:opacity .24s ease, box-shadow .45s; }
    .crab-build[data-phase=page] .crab-piece > div {
        transition:translate .52s ease-out,rotate .52s ease-out,box-shadow .6s ease;
    }
    .crab-build :is(.crab-build-stat strong,.crab-build-stat svg,.crab-task progress,.crab-task > span:last-child) {
        transition:opacity .17s ease;
    }
    .crab-build:is([data-phase=pick],[data-revealing=yes]) :is(.crab-build-stat strong,.crab-build-stat svg,.crab-task progress,.crab-task > span:last-child) {
        /* Hide the new target before the browser paints its first count-up frame. */
        opacity:0;
        transition:none;
    }
    .crab-build[data-phase=page] .crab-piece[data-picked=yes] .crab-build-stat svg {
        transform-origin:center bottom;
        animation:crab-bars-grow .78s .62s cubic-bezier(.3333,1,.6667,1) backwards;
    }
    .crab-build[data-phase=page] .crab-piece[data-picked=yes] .crab-build-trend > svg { animation:crab-chart-reveal .78s .62s ease-out backwards; }
    .crab-build[data-phase=page] .crab-piece[data-picked=yes] .crab-build-row > :is(svg,span:nth-child(2)) {
        animation:crab-pop .4s calc(.65s + var(--delay)) ease-out backwards;
    }

}
`;
