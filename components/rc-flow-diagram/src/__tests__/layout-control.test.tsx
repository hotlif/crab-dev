import { bind, flushSync } from '@crab-dev/aot-dom';
import { type Child } from '@crab-dev/aot-dom';
import { beforeAll, describe, expect, it, mock } from '@crab-dev/wake/test';
import { render, renderComponent, fireEvent } from '@crab-dev/wake/test/dom';
import type { ElkLayoutResult } from '../hooks/useElkLayout.js';
import type { FlowDiagramRenderContext } from '../flow-diagram.js';

let finish: ((result: ElkLayoutResult) => void) | undefined;
const compute = mock.fn(() => new Promise<ElkLayoutResult>(resolve => { finish = resolve; }));
mock.module('../layout.js', () => ({ computeFlowLayout: compute }));
mock.module('@crab-dev/rc-canvas', () => ({
    Canvas: ({ children }: { children: Child }) => <>{children}</>,
    Viewport: ({ children }: { children: Child }) => <>{children}</>,
    InfiniteGrid: () => null,
    useCanvasControls: () => ({ centerOn() {} }),
    assignPorts: () => ({}),
}));
let FlowDiagram: (typeof import('../flow-diagram.js'))['default'];
beforeAll(async () => { FlowDiagram = (await mock.import<typeof import('../flow-diagram.js')>('../flow-diagram.js')).default; });

describe('controlled diagram layout', () => {
    it('retains node instances across a large controlled drag in stable scenes', async () => {
        const nodes = Array.from({ length: 300 }, (_, i) => ({ id: String(i), width: 20, height: 10 }));
        let renders = 0;
        const props = {
            layoutMode: 'manual' as const, stableScene: true, nodes, edges: [],
            children: (ctx: FlowDiagramRenderContext) => {
                renders++;
                return <>{nodes.map(n => <span key={n.id}>{bind(() => ctx.nodeRects[n.id]?.x)}</span>)}</>;
            },
        };
        const view = await renderComponent(FlowDiagram, props);
        const first = view.container.querySelector('span');
        const initial = renders;
        for (let x = 1; x <= 12; x++) {
            await view.updateProps({ ...props, nodePositions: { '0': { x, y: 0 } } });
        }
        expect(renders - initial).toBe(0);
        expect(view.container.querySelector('span')).toBe(first);
        expect(first?.textContent).toBe('12');
        await view.updateProps({ ...props, nodes: nodes.slice(1) });
        expect(first?.isConnected).toBe(false);
        await view.updateProps(props);
        expect(view.container.querySelector('span')?.textContent).toBe('0');
    });
    it('keeps the selected keyboard node focused and uses the latest controlled geometry', async () => {
        const moved = mock.fn();
        let captured: FlowDiagramRenderContext | undefined;
        const nodes = [{ id: 'n', width: 100, height: 40 }];
        const view = await renderComponent(FlowDiagram, {
            layoutMode: 'manual', nodes, edges: [], nodePositions: { n: { x: 10, y: 20 } },
            keyboard: { getNodeLabel: () => 'Node', onMoveNode: moved },
            children: ctx => { captured = ctx; return null; },
        });
        const button = view.container.querySelector('button')!;
        button.focus();
        await fireEvent.click(button);
        await fireEvent.keyDown(button, { key: 'ArrowRight' });
        expect(moved.calls.calls[0]?.[1]).toEqual({ x: 26, y: 20 });
        await view.updateProps({
            layoutMode: 'manual', nodes, edges: [], nodePositions: { n: { x: 26, y: 20 } },
            keyboard: { getNodeLabel: () => 'Node', onMoveNode: moved, step: 4 },
            viewport: { zoom: 2, panX: 10, panY: 15 },
            children: ctx => { captured = ctx; return null; },
        });
        expect(captured!.zoom).toBe(2);
        expect(document.activeElement).toBe(button);
        expect(view.container.querySelector('button')).toBe(button);
        await fireEvent.keyDown(button, { key: 'ArrowDown' });
        expect(moved.calls.calls[1]?.[1]).toEqual({ x: 26, y: 24 });
        await view.unmount();
        expect(button.isConnected).toBe(false);
    });
    it('discards outstanding layout work when switching to a manual document', async () => {
        let captured: FlowDiagramRenderContext | undefined;
        const nodes = [{ id: 'n', width: 100, height: 40 }];
        const children = (ctx: FlowDiagramRenderContext) => { captured = ctx; return null; };
        const view = await renderComponent(FlowDiagram, { nodes, edges: [], children });
        const stale = finish!;
        await view.updateProps({ nodes, edges: [], children, layoutMode: 'manual' });
        stale({ nodes: { n: { x: 40, y: 50, width: 100, height: 40 } }, edges: {} });
        await Promise.resolve();
        flushSync();
        expect(captured!.loading).toBe(false);
        expect(captured!.nodeRects.n.x).toBe(0);
    });
    it('renders saved positions immediately and preserves the viewport when asynchronous layout completes', async () => {
        let captured: FlowDiagramRenderContext | undefined;
        const changed = mock.fn();
        await render(<FlowDiagram nodes={[{ id: 'saved', width: 100, height: 40 }, { id: 'new', width: 100, height: 40 }]} edges={[]}
            nodePositions={{ saved: { x: 25, y: 70 } }} viewport={{ zoom: 1, panX: 20, panY: 30 }} onViewportChange={changed}>
            {context => { captured = context; return null; }}
        </FlowDiagram>);
        expect(captured!.nodeRects.saved).toEqual({ x: 25, y: 70, width: 100, height: 40 });
        expect(captured!.nodeRects.new).toBeUndefined();
        finish!({ nodes: { saved: { x: 0, y: 0, width: 100, height: 40 }, new: { x: 250, y: 0, width: 100, height: 40 } }, edges: {} });
        await Promise.resolve();
        flushSync();
        expect(captured!.nodeRects.saved.x).toBe(25);
        expect(captured!.nodeRects.new.x).toBe(250);
        expect(captured!.zoom).toBe(1);
        expect(changed.calls.calls.length).toBe(0);
    });
    it('does not start ELK in manual mode', async () => {
        const before = compute.calls.calls.length;
        let captured: FlowDiagramRenderContext | undefined;
        await render(<FlowDiagram layoutMode="manual" nodes={[{ id: 'a', width: 100, height: 40 }]} edges={[]} nodePositions={{ a: { x: 30, y: 50 } }}>
            {context => { captured = context; return null; }}
        </FlowDiagram>);
        expect(compute.calls.calls.length).toBe(before);
        expect(captured!.loading).toBe(false);
        expect(captured!.nodeRects.a).toEqual({ x: 30, y: 50, width: 100, height: 40 });
    });
});
