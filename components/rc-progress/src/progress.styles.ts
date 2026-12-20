import { css } from '@crab-dev/css';
import token from './token.js';

export const rootStyle = css`
    --progress-fill: ${token.indicator.color};
    --progress-rail: ${token.track.color};
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    align-items: center;
    gap: ${token.text.gap};
    font-family: ${token.text['font-family']};
    font-weight: ${token.text['font-weight']};
    line-height: ${token.text['line-height']};
    color: ${token.text.color};
    &[data-status="success"] { --progress-fill: ${token.indicator.success.color}; }
    &[data-status="warning"] { --progress-fill: ${token.indicator['color-warning']}; }
    &[data-status="error"] { --progress-fill: ${token.indicator['color-error']}; }
    @media (forced-colors: active) {
        &[data-status] { --progress-fill: Highlight; --progress-rail: GrayText; }
    }
`;

export const smallStyle = css`
    --progress-height: ${token.size.small.height};
    --progress-diameter: ${token.size.small.width};
    font-size: ${token.size.small['font-size']};
`;

export const mediumStyle = css`
    --progress-height: ${token.size.medium.height};
    --progress-diameter: ${token.size.medium.width};
    font-size: ${token.size.medium['font-size']};
`;

export const largeStyle = css`
    --progress-height: ${token.size.large.height};
    --progress-diameter: ${token.size.large.width};
    font-size: ${token.size.large['font-size']};
`;

export const lineStyle = css`
    display: flex;
    inline-size: 100%;
`;

export const barStyle = css`
    flex: 1 1 0;
    min-inline-size: 0;
    block-size: var(--progress-height);
    background: var(--progress-rail);
    border-radius: ${token.track['border-radius']};
    overflow: hidden;
    @media (forced-colors: active) {
        forced-color-adjust: none;
        background: Canvas;
        outline: 1px solid GrayText;
        outline-offset: -1px;
    }
`;

export const fillStyle = css`
    display: block;
    block-size: 100%;
    background: var(--progress-fill);
    border-radius: inherit;
    transition: inline-size ${token.indicator.transition}, background-color ${token.indicator.transition};
    [data-indeterminate="true"] > span > & {
        inline-size: calc(100% / 3);
        transition: none;
        animation: rc-progress-sweep ${token.indicator['animation-duration']} ease-in-out alternate infinite;
    }
    @keyframes rc-progress-sweep {
        to { transform: translateX(var(--progress-end, 200%)); }
    }
    &:dir(rtl) { --progress-end: -200%; }
    @media (prefers-reduced-motion: reduce) {
        transition: none;
        [data-indeterminate="true"] > span > & {
            animation: none;
            inline-size: 100%;
            background: repeating-linear-gradient(-45deg, var(--progress-fill) 0 0.3em, transparent 0.3em 0.6em);
        }
    }
`;

export const circleStyle = css`
    display: inline-grid;
    inline-size: var(--progress-diameter);
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    vertical-align: middle;
`;

export const ringStyle = css`
    grid-area: 1 / 1;
    display: block;
    inline-size: 100%;
    block-size: auto;
    aspect-ratio: 1;
    stroke: var(--progress-rail);
    & > circle:first-child { stroke-opacity: 1; }
    [data-indeterminate="true"] > & {
        animation: rc-progress-rotate ${token.indicator['animation-duration']} linear infinite;
    }
    @keyframes rc-progress-rotate { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) {
        [data-indeterminate="true"] > & { animation: none; }
    }
    @media (forced-colors: active) {
        forced-color-adjust: none;
        & > circle:first-child { stroke-width: 2; }
    }
`;

export const arcStyle = css`
    stroke: var(--progress-fill);
    transition: stroke-dashoffset ${token.indicator.transition}, stroke ${token.indicator.transition};
    @media (prefers-reduced-motion: reduce) {
        transition: none;
        [data-indeterminate="true"] > svg > & {
            stroke-dasharray: 4 6;
            stroke-dashoffset: 0;
        }
    }
`;

export const stepsLineStyle = css`
    mask: linear-gradient(to right, black 0 max(75%, calc(100% - ${token.indicator.gap})), transparent 0)
          0 0 / calc((100% + ${token.indicator.gap}) / var(--progress-steps)) 100% repeat-x;
`;

export const stepsCircleStyle = css`
    --progress-step-angle: calc(1turn / var(--progress-steps));
    mask-image: repeating-conic-gradient(black 0 max(calc(var(--progress-step-angle) - 2deg),
        calc(var(--progress-step-angle) * 0.75)), transparent 0 var(--progress-step-angle));
`;

export const textStyle = css`
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
    text-wrap: balance;
    text-align: center;
    min-inline-size: 0;
    max-inline-size: 100%;
    [role="progressbar"] > span + & { max-inline-size: 55%; }
`;

export const centeredStyle = css`
    grid-area: 1 / 1;
`;
