import { css, keyframes } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

const tourTypeFrames = keyframes`
    to { scale:.6; opacity:.5; }
`;

const tourPressFrames = keyframes`
    32% { transform:scale(.74); } 72% { transform:scale(1.07); }
`;

const tourClickFrames = keyframes`
    from { scale:.25; opacity:1; } to { scale:1.6; opacity:0; }
`;

export const tourControls = css`
    position:sticky;
    top:72px;
    z-index:20;
    width:fit-content;
    max-width:100%;
    margin:-58px auto 20px;
    padding:5px 7px 5px 14px;
    display:flex;
    align-items:center;
    gap:4px;
    border-radius:999px;
    border:1px solid ${token.color.border.subtle};
    background:color-mix(in srgb, ${token.color.background.elevated} 92%, transparent);
    backdrop-filter:blur(18px);
    box-shadow:0 4px 18px rgb(15 30 48 / .09), 0 1px 3px rgb(15 30 48 / .05);
    & [role=status] {
        display:flex;
        align-items:center;
        gap:8px;
        margin-right:8px;
        font-size:13px;
        white-space:nowrap;
    }
    & [role=status]::before {
        content:"";
        width:7px;
        height:7px;
        border-radius:50%;
        background:#16aa74;
        box-shadow:0 0 0 4px rgb(22 170 116 / .12);
    }
    [data-tour=manual] & [role=status]::before {
        background:#4087fb;
        box-shadow:0 0 0 4px rgb(64 135 251 / .13);
    }
    [data-tour=paused] & [role=status]::before {
        background:currentColor;
        opacity:.55;
        box-shadow:none;
    }
    & button {
        border-radius:999px;
        min-height:30px;
    }
    & button[aria-label] {
        width:30px;
        min-width:30px;
        padding:0;
    }
    @container preview-settings (max-width: 36rem) {
        & {
            margin:0 auto 16px;
            gap:2px;
            padding-inline:10px 4px;
        }
        & [role=status] {
            margin-right:3px;
            font-size:12px;
        }
    }
`;

export const fieldsPlaceholder = css`
    min-height: 40rem;
    @media (max-width: 959px) {
        & {
            min-height: 96rem;
        }
    }
`;

export const tourBoundary = css`
    display:contents;
`;

export const tourOverlay = css`
    position:absolute;
    inset:0;
    overflow:clip;
    z-index:1500;
    pointer-events:none;
`;

export const tourPointer = css`
    position:absolute;
    top:-3px;
    left:-3px;
    opacity:0;
    transition:opacity .22s ease, scale .28s ease;
    transform-origin:3px 3px;
    color:#3277ff;
    &[data-visible] {
        opacity:1;
    }
    & svg {
        display:block;
        transform-origin:3px 3px;
        transition:transform .18s ease;
        filter:drop-shadow(0 2px 2px rgb(12 34 83 / .35)) drop-shadow(0 4px 9px rgb(49 107 255 / .32));
    }
    &::after, &::before {
        content:"";
        position:absolute;
        border-radius:50%;
        pointer-events:none;
    }
    &::after {
        left:-21px;
        top:-21px;
        width:48px;
        height:48px;
        z-index:-1;
        background:radial-gradient(circle, rgb(71 135 255 / .25), transparent 70%);
    }
    &[data-pressed] svg {
        animation:${tourPressFrames} .36s ease;
    }
    &[data-action=drag][data-pressed] svg {
        animation:none;
        transform:scale(.83) rotate(-9deg);
    }
    &[data-action=type] svg {
        transform:translate(4px,3px) scale(.86);
    }
    &[data-action=type]::after {
        animation:${tourTypeFrames} .5s ease-in-out infinite alternate;
    }
    &[data-pressed]::before {
        width:30px;
        height:30px;
        top:-12px;
        left:-12px;
        box-sizing:border-box;
        border:2px solid currentColor;
        background:rgb(68 123 255 / .2);
        animation:${tourClickFrames} .44s ease-out forwards;
    }
    @media (prefers-reduced-motion:reduce) {
        &, & svg, &::before, &::after {
            transition:none !important;
            animation:none !important;
        }
    }
`;

export const themeControls = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${globalToken.space[4]};
    margin-bottom: ${globalToken.space[5]};
    & > div {
        min-width: 0;
        display: grid;
        grid-template-columns: minmax(0,1fr);
        align-items: center;
        gap: ${globalToken.space[2]};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
    }
    @container preview-settings (min-width: 36rem) {
        & {
            grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        }
        & > div:last-child {
            grid-column: 1 / -1;
        }
    }
    @container preview-settings (min-width: 54rem) {
        & {
            grid-template-columns: minmax(0, 3fr) minmax(0, 2fr) minmax(0, 4fr);
            gap: ${globalToken.space[6]};
        }
        & > div:last-child {
            grid-column: auto;
        }
    }
    @container preview-settings (min-width: 66rem) {
        & > div {
            grid-template-columns: auto minmax(0,1fr);
            gap: ${globalToken.space[3]};
            font-size: ${token.font.size.body};
        }
    }
`;

export const swatchLabel = css`
    display: inline-flex;
    align-items: center;
    gap: ${globalToken.space['1-5']};
`;

export const swatch = css`
    display: inline-block;
    height: ${globalToken.space['2-5']};
    width: ${globalToken.space['2-5']};
    background-color: ${token.color.brand.primary};
    border-radius: ${token.radius.pill};
    box-shadow: inset 0 0 0 1px color-mix(in srgb, ${token.color.text.primary} 12%, transparent);
    @container preview-settings (max-width: 22rem) {
        & {
            display: none;
        }
    }
`;
