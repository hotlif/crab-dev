import { css, keyframes } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

const statusInFrames = keyframes`
    from { opacity:0; } to { opacity:1; }
`;

const pieceFloatFrames = keyframes`
    from { translate:calc(-3px * var(--side)) calc(-1 * var(--lift)); rotate:-1deg; }
    to { translate:calc(3px * var(--side)) var(--lift); rotate:1deg; }
`;

const barsGrowFrames = keyframes`
    from { transform:scaleY(0); }
`;

const chartRevealFrames = keyframes`
    from { clip-path:inset(0 100% 0 0); } to { clip-path:inset(0); }
`;

const popFrames = keyframes`
    from { scale:.86; } 70% { scale:1.025; } to { scale:1; }
`;

const countdownFrames = keyframes`
    from { stroke-dashoffset:63; } to { stroke-dashoffset:0; }
`;

export const buildPlaceholder = css`
    min-height:370px;
`;

export const buildAvatar = css`
    display:inline-grid;
    place-items:center;
    width:24px;
    height:24px;
    border-radius:50%;
    background:${token.color.surface.low};
    color:${token.color.text.primary};
    font-weight:600;
`;

export const buildTag = css`
    display:inline-block;
    padding:0 8px;
    line-height:24px;
    border-radius:6px;
    white-space:nowrap;
    color:${token.color.feedback.success.text};
    background:${token.color.feedback.success.background};
    &[data-tone=warning] {
        color:${token.color.feedback.warning.text};
        background:${token.color.feedback.warning.background};
    }
`;

export const buildInput = css`
    border:1px solid ${token.color.border.subtle};
    border-radius:${token.shape.control};
    background:${token.color.surface.content};
    font-size:16px;
    line-height:38px;
    text-align:start;
    padding-inline:12px;
    & span {
        display:block;
        position:absolute;
        top:-22px;
        line-height:20px;
        font-size:14px;
    }
`;

export const buildSwitch = css`
    min-height:41px;
    &::after {
        content:"";
        width:40px;
        height:24px;
        border-radius:12px;
        background:radial-gradient(circle at 28px 50%,var(--build-paper) 9px,transparent 10px),var(--build-accent);
    }
`;

export const buildTabs = css`
    padding:2px 14px 2px 2px;
    line-height:28px;
    background:var(--build-edge);
    border-radius:8px;
    & b {
        display:inline-block;
        color:var(--build-accent);
        background:var(--build-paper);
        padding-inline:14px;
        margin-inline-end:14px;
        border-radius:6px;
    }
`;

export const heroPreview = css`
    --build-accent: ${token.color.brand.primary};
    --build-paper: var(--docs-paper, ${token.color.surface.content});
    --build-edge: color-mix(in srgb, var(--build-accent) 16%, transparent);
    --build-muted: ${token.color.text.secondary};
    & {
        overflow:clip;
    }
    &[data-cycle="1"] {
        --spread:3px;
        --turn:1.5deg;
    }
    &[data-cycle="2"] {
        --spread:-2px;
        --turn:-1.5deg;
    }
    @media (prefers-reduced-motion:no-preference) {
        &[data-phase=pool] .crab-home-ornaments {
            opacity:.55;
        }
    }
`;

export const buildControls = css`
    position:relative;
    isolation:isolate;
    display:flex;
    align-items:center;
    gap:2px;
    max-width:100%;
    padding:3px;
    background:var(--build-edge);
    border-radius:12px;
    & button {
        --button-text-background-color-hover: transparent;
        --button-text-background-color-active: transparent;
        min-width:28px;
        height:32px;
        border:0;
        border-radius:9px;
        background:transparent;
        color:inherit;
        font:inherit;
        font-size:12px;
        cursor:pointer;
        padding:0 clamp(5px,1vw,12px);
        white-space:nowrap;
    }
    & button:hover {
        color:var(--build-accent);
    }
    & button[aria-pressed=true] {
        color:var(--build-accent);
    }
    &::before {
        content:"";
        position:absolute;
        z-index:-1;
        inset-block:3px;
        left:0;
        transform:translateX(var(--tab-left,3px));
        width:var(--tab-width,0px);
        border-radius:9px;
        background:var(--build-paper);
        box-shadow:0 1px 4px #0001;
    }
    & button:last-child {
        position:relative;
        flex:0 0 32px;
        width:32px;
        padding:0;
    }
    & button:last-child svg {
        position:absolute;
        inset:0;
        margin:auto;
        pointer-events:none;
    }
    @media (prefers-reduced-motion:no-preference) {
        &::before {
            transition:transform .42s cubic-bezier(.25,.8,.25,1.08), width .38s ease;
        }
        & button {
            transition:color .24s ease;
        }
        &[data-phase=page] .crab-clock {
            stroke-dasharray:63;
            animation:${countdownFrames} var(--scene-duration) linear both;
        }
        &[data-playing=yes] .crab-clock {
            opacity:.62;
        }
        &[data-playing=no] .crab-clock {
            animation-play-state:paused;
        }
    }
`;

export const clock = css`
    transform:rotate(-90deg);
    opacity:0;
    & {
        transition:opacity .25s;
    }
`;

export const build = css`
    position:relative;
    width:min(100%,28rem);
    min-height:370px;
    container-type:inline-size;
    font-size:12px;
    line-height:1.4;
    isolation:isolate;
    &[data-phase=page] .crab-build-frame {
        opacity:1;
        transform:none;
    }
    &[data-phase=pick] .crab-piece[data-picked=yes] > div {
        box-shadow:0 0 0 1px var(--build-edge),0 8px 25px var(--build-edge);
    }
    &:not([data-phase=pool]) .crab-piece[data-picked=no] {
        opacity:0;
        pointer-events:none;
        translate:calc(var(--px) + var(--entry-x)) 0;
        transform:translate(-50%,calc(var(--py) - 50% + var(--entry-y))) rotate(var(--tilt)) scale(calc(var(--size) * .72));
    }
    &[data-phase=page] .crab-piece[data-picked=yes], & .crab-piece[data-shared=yes] {
        translate:var(--dock-x) 0;
        opacity:1;
        transform:translate(-50%,calc(var(--dock-y) - 50%)) rotate(0deg) scale(1);
    }
    &[data-phase=page] .crab-piece[data-picked=yes] > div, &[data-phase] .crab-piece[data-shared=yes] > div {
        box-shadow:none;
    }
    & .crab-home-preview-option {
        text-align:start;
        width:100%;
    }
    & .crab-home-preview-note {
        padding:6px;
        gap:4px;
        justify-content:center;
        box-shadow:none;
    }
    & .crab-home-preview-note > span {
        max-width:100%;
        overflow:hidden;
        text-overflow:ellipsis;
        white-space:nowrap;
    }
    & > div:last-child {
        padding-block:255px 20px;
    }
    & .crab-piece:has(.crab-home-preview-status) {
        position:relative;
        top:-255px;
    }
    &[data-phase=page] .crab-piece[data-picked=yes]:has(.crab-home-preview-status) {
        transform:translate(-50%,var(--dock-y));
    }
    & .crab-home-preview-status {
        padding-block:2px 8px;
        font-size:11px;
    }
    &[data-phase] .crab-piece[data-bare=yes] > div, &[data-phase] .crab-piece:has(button) > div {
        background:transparent;
        box-shadow:none;
    }
    &[data-phase] .crab-piece[data-shared=yes] > div {
        box-shadow:none;
    }
    & .crab-task {
        display:grid;
        justify-items:center;
        justify-content:stretch;
        gap:9px;
        padding:12px 3px;
        text-align:center;
    }
    & .crab-task strong {
        margin:0;
    }
    & .crab-task progress {
        width:82%;
        min-width:0;
        height:7px;
    }
    & .crab-task > span:first-child {
        color:var(--build-accent);
        font-weight:600;
    }
    &[data-scene="2"] .crab-build-stat {
        height:54px;
        padding-block:3px;
    }
    &[data-scene="2"] .crab-build-stat strong {
        font-size:17px;
    }
    &:not([data-phase=pool]) .crab-piece:has(.crab-task) {
        --px:var(--dock-x);
        --py:245px;
        --size:.73 !important;
    }
    &:not([data-phase=pool]) .crab-piece:has(.crab-build-row:not(.crab-task),.crab-order-search,.crab-build-trend) {
        --py:var(--dock-y);
    }
    &:not([data-phase=pool]) .crab-piece:has(.crab-task,.crab-build-row,.crab-order-search) {
        --entry-y:12px !important;
    }
    @container (max-width:310px) {
        & .crab-home-preview-note {
            font-size:10px;
        }
    }
    @media (prefers-reduced-motion:no-preference) {
        &[data-phase=pool] .crab-piece[data-picked=no] {
            transition-delay:calc(.17s + var(--delay));
            transition-duration:.65s,.68s,.5s;
        }
        &[data-phase=pick] .crab-piece[data-picked=no] {
            transition-duration:.54s,.54s,.4s;
        }
        &[data-phase=pick] .crab-piece[data-picked=yes][data-shared=no] {
            transition-duration:.57s,.58s,.42s;
            transition-delay:calc(var(--delay) * .45);
        }
        &[data-phase=pick] .crab-piece[data-shared=yes] {
            transform:translate(-50%,calc(var(--dock-y) - 50% - 5px)) rotate(0deg) scale(.965);
            transition-duration:.38s;
        }
        &[data-phase=pick] .crab-piece[data-shared=yes] > div {
            animation:${statusInFrames} .36s ease-out;
        }
        &[data-phase=page] .crab-home-preview-status {
            animation:${statusInFrames} .4s .9s backwards;
        }
        &[data-phase=page] .crab-piece[data-picked=yes] {
            transition-delay:var(--delay);
        }
        &[data-phase=pool] .crab-piece > div, &[data-phase=pick] .crab-piece[data-picked=yes][data-shared=no] > div {
            animation:${pieceFloatFrames} var(--float-time) ease-in-out var(--drift) infinite alternate;
        }
        &[data-phase=page] .crab-piece > div {
            transition:translate .52s ease-out,rotate .52s ease-out,box-shadow .6s ease;
        }
        & :is(.crab-build-stat strong,.crab-build-stat svg,.crab-task progress,.crab-task > span:last-child) {
            transition:opacity .17s ease;
        }
        &:is([data-phase=pick],[data-revealing=yes]) :is(.crab-build-stat strong,.crab-build-stat svg,.crab-task progress,.crab-task > span:last-child) {
            opacity:0;
            transition:none;
        }
        &[data-phase=page] .crab-piece[data-picked=yes] .crab-build-stat svg {
            transform-origin:center bottom;
            animation:${barsGrowFrames} .78s .62s cubic-bezier(.3333,1,.6667,1) backwards;
        }
        &[data-phase=page] .crab-piece[data-picked=yes] .crab-build-trend > svg {
            animation:${chartRevealFrames} .78s .62s ease-out backwards;
        }
        &[data-phase=page] .crab-piece[data-picked=yes] .crab-build-row > :is(svg,span:nth-child(2)) {
            animation:${popFrames} .4s calc(.65s + var(--delay)) ease-out backwards;
        }
    }
`;

export const buildFrame = css`
    position:absolute;
    inset:0 3% 4px;
    text-align:center;
    font:11px/32px monospace;
    background:var(--build-paper);
    border-radius:16px;
    color:var(--build-muted);
    box-shadow:0 0 0 1px var(--build-edge),0 15px 30px var(--build-edge);
    opacity:0;
    transform:scale(.94);
    &::after {
        content:"";
        display:block;
        height:1px;
        margin:0 12px;
        background:var(--build-edge);
    }
    & i {
        position:absolute;
        left:15px;
        top:14px;
        width:6px;
        height:6px;
        border-radius:50%;
        background:var(--build-accent);
        box-shadow:10px 0 var(--build-edge),20px 0 var(--build-edge);
    }
    @media (prefers-reduced-motion:no-preference) {
        & {
            transition:opacity .46s,transform .65s cubic-bezier(.32,0,.22,1);
        }
    }
`;

export const piece = css`
    position:absolute;
    left:0;
    top:0;
    z-index:2;
    --px:calc(var(--x) + var(--side) * var(--spread,0px));
    --py:var(--y);
    translate:var(--px) 0;
    opacity:var(--depth);
    transform:translate(-50%,calc(var(--py) - 50%)) rotate(calc(var(--tilt) + var(--turn,0deg))) scale(var(--size));
    text-align:center;
    & > div {
        background:var(--build-paper);
        border-radius:12px;
        box-shadow:0 0 0 1px var(--build-edge),0 10px 20px var(--build-edge);
    }
    @media (prefers-reduced-motion:no-preference) {
        & {
            transition:translate .76s cubic-bezier(.22,.65,.28,1),transform .82s cubic-bezier(.38,0,.2,1.035),opacity .48s ease;
        }
        & > div {
            transition:box-shadow .55s;
        }
        &[data-shared=yes] > div {
            transition:opacity .24s ease, box-shadow .45s;
        }
    }
`;

export const buildStat = css`
    & strong {
        font-variant-numeric:tabular-nums;
    }
    & {
        border:1px solid var(--build-edge);
        border-radius:12px;
        padding:8px 10px;
        text-align:start;
    }
    & {
        position:relative;
        display:grid;
        align-content:center;
        height:70px;
    }
    & strong {
        font-size:clamp(16px,6cqw,23px);
        letter-spacing:-.03em;
    }
    & svg {
        width:25%;
        position:absolute;
        right:8px;
        bottom:16px;
        color:var(--build-accent);
    }
    & span {
        color:var(--build-muted);
    }
    @container (max-width:310px) {
        & svg {
            display:none;
        }
    }
`;

export const buildTitle = css`
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:6px;
    & {
        justify-content:start;
        font-size:clamp(12px,4cqw,16px);
        padding-block:7px;
        white-space:nowrap;
    }
    & svg {
        width:18px;
        color:var(--build-accent);
    }
`;

export const buildRow = css`
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:6px;
    & {
        border:1px solid var(--build-edge);
        border-radius:12px;
        padding:8px 10px;
        text-align:start;
    }
    & span:not([class]) {
        color:var(--build-muted);
    }
    & svg {
        width:32px;
        color:var(--build-accent);
    }
    & strong {
        margin-inline-end:auto;
    }
    & progress {
        width:30%;
        accent-color:var(--build-accent);
    }
    & small {
        display:block;
        color:var(--build-muted);
        font-weight:400;
    }
    @container (max-width:310px) {
        & progress {
            width:20%;
        }
        & {
            padding-inline:5px;
            gap:3px;
        }
    }
`;

export const buildTrend = css`
    & > div {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:6px;
    }
    & {
        border:1px solid var(--build-edge);
        border-radius:12px;
        padding:8px 10px;
        text-align:start;
    }
    & span:not([class]) {
        color:var(--build-muted);
    }
    & > svg {
        width:100%;
        height:108px;
        display:block;
        color:var(--build-accent);
    }
    & span:not([class]) {
        font-size:10px;
    }
`;

export const orderSearch = css`
    display:flex;
    align-items:center;
    gap:7px;
    height:30px;
    padding-inline:10px;
    border:1px solid var(--build-edge);
    border-radius:8px;
    color:var(--build-muted);
`;

export const previewOption = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${globalToken.space[3]};
    & strong {
        font-size: ${token.font.size.body};
        font-weight: ${token.font.weight.strong};
    }
    & > span > span {
        display: block;
        margin-top: ${globalToken.space[1]};
        font-size: ${token.font.size.caption};
        color: ${token.color.text.secondary};
    }
    @container (max-width:310px) {
        & strong + span {
            display:none;
        }
    }
`;

export const ornaments = css`
    pointer-events: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    color: ${token.color.brand.primary};
    z-index: -1;
    @media (forced-colors: active) {
        & {
            display: none;
        }
    }
    @media (prefers-reduced-motion:no-preference) {
        & {
            transition:opacity .85s ease;
        }
    }
`;

export const previewNote = css`
    background: var(--docs-paper, ${token.color.surface.content});
    border: 1px solid color-mix(in srgb, ${token.color.brand.primary} 18%, transparent);
    border-radius: ${token.shape.card};
    box-shadow: 0 12px 36px -12px color-mix(in srgb, ${token.color.brand.primary} 17%, transparent);
    & {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${globalToken.space[3]};
    }
    & {
        padding: ${globalToken.space[3]} ${globalToken.space[4]};
        flex-wrap: wrap;
        font-size: ${token.font.size.caption};
        color: ${token.color.text.secondary};
    }
    & > span {
        overflow-wrap: anywhere;
    }
    @media (max-width: 599px) {
        & {
            padding-inline: ${globalToken.space[3]};
        }
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;



export const previewStatus = css`
    min-height: 1.5em;
    text-align: center;
    font-size: ${token.font.size.caption};
    line-height: 1.5;
    color: ${token.color.text.secondary};
    overflow-wrap: anywhere;
`;
