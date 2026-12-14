import { bind, isMountable, useCell, useContext, useEffect, useSyncExternalStore, type Child } from '@crab-dev/aot-dom';
import { createPortal } from '@crab-dev/aot-dom';
import { ConfigBoundary } from '@crab-dev/rc-config-provider';
import { CanvasContext } from './context/canvas-context.js';
import { applyMat3, multiplyMat3 } from './math/matrix.js';

export interface CanvasOverlayState {
    /** Effective screen scale including the nearest Group transform. */
    scale: number;
}
export interface CanvasOverlayProps {
    /** Anchor in the nearest Group's coordinates. Contents remain in CSS pixels. */
    x: number;
    y: number;
    children: Child | ((state: CanvasOverlayState) => Child);
    zIndex?: number;
}
const noSubscribe = () => () => {};

/** Opt-in DOM layer above WebGL; controls must opt back into pointer events.
 * The overlay follows pan/zoom without raster scaling and is not included in exportPNG. */
export default function CanvasOverlay({ x, y, children, zIndex = 1 }: CanvasOverlayProps) {
    const ctx = useContext(CanvasContext);
    const [container, setContainer] = useCell<HTMLDivElement | null>(null);
    // The ancestor Canvas ref is attached after descendant layout effects.
    useEffect(() => { setContainer(ctx.containerRef.current); });
    const snapshot = useSyncExternalStore(ctx.subscribeView ?? noSubscribe,
        () => [...ctx.viewMatrixRef.current, ctx.canvasSizeRef.current.width, ctx.canvasSizeRef.current.height].join(','));
    const position = bind(() => {
        const values = snapshot.split(',').map(Number);
        const matrix = multiplyMat3(new Float32Array(values.slice(0, 9)), ctx.parentMatrix);
        const [left, top] = applyMat3(matrix, x, y);
        const scale = Math.min(Math.hypot(matrix[0], matrix[1]), Math.hypot(matrix[3], matrix[4]));
        const visible = Number.isFinite(left) && Number.isFinite(top) && scale > 0
            && left >= 0 && top >= 0 && left <= values[9] && top <= values[10];
        return { left, top, scale, visible };
    }, () => [snapshot, ctx.parentMatrix, x, y]);
    return bind(() => {
        const host = container();
        if (!host) return null;
        const state = { get scale() { return position().scale; } };
        const content = typeof children === 'function' && !isMountable(children) ? children(state) : children;
        return createPortal(<ConfigBoundary hidden={bind(() => !position().visible)}
            style={bind(() => ({ position: 'absolute', left: position().left + 'px', top: position().top + 'px',
                zIndex, pointerEvents: 'none' }))}>
            {bind(() => position().visible ? content : null, () => [position().visible])}
        </ConfigBoundary>, host);
    }, () => [container(), children]);
}
