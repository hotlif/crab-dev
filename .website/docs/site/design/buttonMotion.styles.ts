import { css, keyframes } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

const prototypeRippleFrames = keyframes`
    from { transform: translate(-50%,-50%) scale(.04); opacity: .32; }
    65% { opacity: .14; }
    to { transform: translate(-50%,-50%) scale(1); opacity: 0; }
`;

const prototypeResultInFrames = keyframes`
    from { opacity: .25; } to { opacity: 1; }
`;

const designSpinFrames = keyframes`
    to { transform: rotate(360deg); }
`;

export const jumpLinks = css`
    display: flex;
    flex-wrap: wrap;
    gap: .4rem 1rem;
    margin-block-start: .65rem;
    & a {
        color: ${token.color.text.link};
        font-size: .875rem;
    }
`;

export const motionLab = css`
    scroll-margin-block-start: 5rem;
    &[data-slow="true"] {
        --crab-playback-stretch: 2;
    }
`;

export const workspace = css`
    & #button-scenario {
        scroll-margin-block-start: 5rem;
    }
    @media (prefers-reduced-motion: reduce) {
        &[data-prototype-design] :is(.crab-design-motion-pulse, .crab-design-motion-indicator, .crab-design-motion-indicator i, .crab-design-result-icon, .crab-design-result-icon path) {
            animation: none;
        }
    }
`;

export const motionBoard = css`
    display: grid;
    grid-template-columns: minmax(0,1.6fr) minmax(0,1fr);
    overflow: hidden;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    @media (max-width: 720px) {
        & {
            grid-template-columns: 1fr;
        }
    }
`;

export const motionStage = css`
    display: grid;
    grid-template-rows: minmax(4.5rem, auto);
    align-content: start;
    place-items: center;
    min-width: 0;
    gap: .8rem;
    min-height: 11rem;
    padding: 1rem;
    background: var(--crab-prototype-paper);
    & > p {
        font-size: .82rem;
    }
    & .crab-design-feedback {
        text-align: center;
    }
    & .crab-design-motion-action:not([data-kind="icon"]) > button {
        inline-size: 7rem;
        max-inline-size: 100%;
    }
    @media (max-width: 480px) {
        & {
            padding-inline: .35rem;
        }
    }
`;

export const motionControls = css`
    display: grid;
    align-content: center;
    justify-items: start;
    gap: .8rem;
    min-width: 0;
    padding: 1.2rem;
    border-inline-start: 1px solid ${token.color.border.subtle};
    & p {
        color: ${token.color.text.secondary};
        font-size: .875rem;
    }
    @media (max-width: 720px) {
        & {
            border-inline-start: 0;
            border-block-start: 1px solid ${token.color.border.subtle};
            padding: 1rem;
        }
    }
`;

export const motionAction = css`
    position: relative;
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: middle;
    @media (forced-colors: active) {
        & .crab-design-motion-indicator {
            forced-color-adjust: none;
            color: ButtonText;
        }
    }
`;

export const actions = css`
    & .crab-design-motion-action > button {
        inline-size: 7rem;
        max-inline-size: 100%;
    }
`;

export const motionClip = css`
    position: absolute;
    inset: 0;
    border-radius: ${token.shape.button};
    overflow: hidden;
    pointer-events: none;
`;

export const motionPulse = css`
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    [data-prototype-design="crab"] & {
        inset: auto;
        left: var(--crab-press-x);
        top: var(--crab-press-y);
        width: 230%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: currentColor;
        animation: ${prototypeRippleFrames} calc(${globalToken.duration[350]} * var(--crab-playback-stretch, 1)) ${globalToken.easing.out};
    }
`;

export const motionIndicator = css`
    display: inline-flex;
    flex: none;
    position: relative;
    width: 1em;
    height: 1em;
    align-items: center;
    justify-content: space-between;
    [data-prototype-design="crab"] & {
        box-sizing: border-box;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: ${designSpinFrames} calc(.72s * var(--crab-playback-stretch, 1)) linear infinite;
    }
`;

export const feedback = css`
    &[data-motion-result="true"]::before {
        display: none;
    }
`;

export const resultIcon = css`
    flex: none;
    width: 1.1rem;
    height: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    [data-prototype-design="crab"] & {
        animation: ${prototypeResultInFrames} calc(${globalToken.duration.normal} * var(--crab-playback-stretch, 1)) ${globalToken.easing.out};
    }
`;

export const swatch = css`
    @media (forced-colors: active) {
        & .crab-design-motion-indicator {
            forced-color-adjust: none;
            color: ButtonText;
        }
    }
`;
