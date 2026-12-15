import { useLayoutEffect, useRef, type DOMEvent } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import token from '../token.js';
import { oklchToRgb, cssColor } from '../utils/color.js';
import type { OKLCHValue } from '../types.js';

const planeStyle = css`
    position: relative;
    margin-block-start: calc(${token.panel.plane.marker.width} / 2 + 1px);
    margin-inline: calc(${token.panel.plane.marker.width} / 2);
    cursor: crosshair;
    touch-action: none;
    user-select: none;
    height: ${token.panel.plane.height};
    canvas {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: ${token.panel.preview['border-radius']};
        outline: 1px solid ${token.panel.divider['border-color']};
        forced-color-adjust: none;
    }
    &:dir(rtl) canvas {
        transform: scaleX(-1);
    }
    > span {
        pointer-events: none;
        position: absolute;
        width: ${token.panel.plane.marker.width};
        height: ${token.panel.plane.marker.width};
        border-radius: 50%;
        box-sizing: border-box;
        border: 2px solid ${token.panel.plane.marker['border-color']};
        outline: 1px solid ${token.panel.plane.marker['outline-color']};
        translate: -50% -50%;
        forced-color-adjust: none;
    }
    &:dir(rtl) > span {
        translate: 50% -50%;
    }
`;

// A regular OKLCH slice cannot be reproduced with white and black sRGB overlays.
// Sample once per hue, independently of marker position, alpha and display size.
function paint(canvas: HTMLCanvasElement, hue: number) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    const image = ctx.createImageData(width, height);
    let i = 0;
    for (let y = 0; y < height; y++) {
        const lightness = 1 - y / (height - 1);
        for (let x = 0; x < width; x++) {
            const rgb = oklchToRgb({ lightness, chroma: (0.4 * x) / (width - 1), hue });
            image.data[i++] = rgb.r;
            image.data[i++] = rgb.g;
            image.data[i++] = rgb.b;
            image.data[i++] = 255;
        }
    }
    ctx.putImageData(image, 0, 0);
}

type PlaneEvent = DOMEvent<HTMLDivElement, PointerEvent>;
interface PlaneProps {
    value: OKLCHValue;
    onChoose: (color: OKLCHValue, event: Event) => void;
}

export default function ColorPlane({ value, onChoose }: PlaneProps) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useLayoutEffect(
        () => {
            const node = canvas.current;
            const view = node?.ownerDocument.defaultView;
            if (!node || !view?.CanvasRenderingContext2D) return;
            const frame = view.requestAnimationFrame(() => paint(node, value.hue));
            return () => view.cancelAnimationFrame(frame);
        },
        () => [value.hue],
    );

    let drag: { id: number; rect: DOMRect; rtl: boolean } | undefined;
    const move = (e: PlaneEvent) => {
        if (!drag || drag.id !== e.pointerId) return;
        const { rect, rtl } = drag;
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const chroma = Math.round(Math.max(0, Math.min(1, rtl ? 1 - x : x)) * 400) / 1000;
        const lightness = Math.round(Math.max(0, Math.min(1, 1 - y)) * 1000) / 1000;
        if (lightness !== value.lightness || chroma !== value.chroma)
            onChoose({ ...value, lightness, chroma }, e);
    };
    // Adjacent named sliders expose both axes with precise keyboard control.
    return (
        <div
            className={planeStyle}
            data-color-plane=""
            aria-hidden="true"
            onPointerDown={(e) => {
                if (e.button !== 0 || drag) return;
                const rect = e.currentTarget.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                e.preventDefault();
                drag = { id: e.pointerId, rect, rtl: e.currentTarget.matches(':dir(rtl)') };
                e.currentTarget.setPointerCapture(e.pointerId);
                move(e);
            }}
            onPointerMove={move}
            onPointerUp={(e) => {
                move(e);
                if (drag?.id === e.pointerId) drag = undefined;
            }}
            onPointerCancel={(e) => {
                if (drag?.id === e.pointerId) drag = undefined;
            }}
            onLostPointerCapture={(e) => {
                if (drag?.id === e.pointerId) drag = undefined;
            }}
        >
            <canvas ref={canvas} width={192} height={112} />
            <span
                style={{
                    insetInlineStart: `${value.chroma * 250}%`,
                    top: `${(1 - value.lightness) * 100}%`,
                    backgroundColor: cssColor({ ...value, alpha: 1 }),
                }}
            />
        </div>
    );
}
