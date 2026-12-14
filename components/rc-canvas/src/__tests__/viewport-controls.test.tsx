import { bind } from '@crab-dev/aot-dom';
import { flushSync } from '@crab-dev/aot-dom';
import { useContext, useEffect, type Child } from '@crab-dev/aot-dom';
import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { renderComponent } from '@crab-dev/wake/test/dom';
import { CanvasContext, type CanvasContextValue } from '../context/canvas-context.js';
import { identityMat3 } from '../math/matrix.js';
import Viewport from '../viewport.js';
import { useCanvasControls, type CanvasControls } from '../hooks/useCanvasControls.js';

function Context({ value, children }: { value: Partial<CanvasContextValue>; children: Child }) {
    const defaults = useContext(CanvasContext);
    return <CanvasContext.Provider value={{ ...defaults, ...value }}>{children}</CanvasContext.Provider>;
}

describe('viewport commands', () => {
    it('honors viewport limits, keeps zoom pivots fixed and reads the latest callback', async () => {
        const matrix = { current: identityMat3() };
        const context: Partial<CanvasContextValue> = { viewMatrixRef: matrix, canvasSizeRef: { current: { width: 400, height: 300 } }, setViewMatrix: value => { matrix.current = value; },
            viewportControlsRef: { current: null }, seekPanRef: { current: null }, applyZoomRef: { current: null }, fitViewRef: { current: null } };
        let controls: CanvasControls | undefined;
        function Probe() {
            const value = useCanvasControls();
            useEffect(() => { controls = value; });
            return null;
        }
        const first = mock.fn(), latest = mock.fn();
        const fixture = (props: { callback: typeof first }) => <Context value={context}><Viewport pannable={false} zoomable={false} minZoom={0.5} maxZoom={2} onViewportChange={bind(() => props.callback)}><Probe /></Viewport></Context>;
        const view = await renderComponent(fixture, { callback: first });
        expect(first.calls.calls.length).toBe(0);
        controls!.setViewport({ zoom: 1, panX: 20, panY: 30 }); controls!.zoomTo(10, { x: 100, y: 100 });
        await Promise.resolve();
        flushSync();
        expect(controls!.getViewport()).toEqual({ zoom: 2, panX: -60, panY: -40 });
        await view.updateProps({ callback: latest });
        controls!.fitBounds({ x: 100, y: 50, width: 10, height: 10 }, { maxZoom: 20, padding: 0 });
        await Promise.resolve();
        flushSync();
        expect(controls!.getViewport()).toEqual({ zoom: 2, panX: -10, panY: 40 });
        expect(latest.calls.calls.length).toBe(1);
        controls!.centerOn({ x: -20, y: 10 });
        await Promise.resolve();
        flushSync();
        expect(controls!.getViewport()).toEqual({ zoom: 2, panX: 240, panY: 130 });
        controls!.setViewport({ zoom: NaN, panX: 0, panY: 0 });
        await Promise.resolve();
        flushSync();
        expect(latest.calls.calls.length).toBe(2);
        controls!.zoomTo(0.9);
        await Promise.resolve();
        flushSync();
        expect(controls!.getViewport().zoom).toBe(0.9);
    });
});
