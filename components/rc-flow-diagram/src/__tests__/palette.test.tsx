import { afterEach, beforeAll, describe, expect, it, mock } from '@crab-dev/wake/test';
import { render, renderComponent } from '@crab-dev/wake/test/dom';
import { type Child } from '@crab-dev/aot-dom';
import { FlowDiagramPaletteContext } from '../palette-context.js';
import type { FlowDiagramPalette } from '../palette.js';
import { DEFAULT_FLOW_DIAGRAM_PALETTE, SEMANTIC_FLOW_DIAGRAM_PALETTE } from '../palette.js';


interface CapturedRectProps {
    zIndex?: number;
    fill?: string;
    stroke?: string;
}

interface CapturedTextProps {
    zIndex?: number;
    fill?: string;
    mode?: string;
    fontFamily?: string;
    fontWeight?: string | number;
    lineHeight?: number;
}

interface CapturedLineProps {
    color?: string;
}

interface CapturedGridProps {
    color?: string;
}

let overlayScale = 1;
const capturedRects: CapturedRectProps[] = [];
const capturedTexts: CapturedTextProps[] = [];
const capturedLines: CapturedLineProps[] = [];
const capturedGrids: CapturedGridProps[] = [];

mock.module('@crab-dev/rc-canvas', () => ({
    CanvasOverlay: ({ children }: { children: (state: { scale: number }) => Child }) => <>{children({ get scale() { return overlayScale; } })}</>,
    Canvas: ({ children }: { children?: Child }) => <>{children}</>,
    Viewport: ({ children }: { children?: Child }) => <>{children}</>,
    InfiniteGrid: (props: CapturedGridProps) => {
        capturedGrids.push(props);
        return null;
    },
    useCanvasControls: () => ({
        fitView: () => { },
        exportPNG: () => '',
        zoomIn: () => { },
        zoomOut: () => { },
    }),
    Group: ({ children }: { children?: Child }) => <>{children}</>,
    Rect: (props: CapturedRectProps) => {
        capturedRects.push(props);
        return null;
    },
    Text: (props: CapturedTextProps & { children?: Child }) => {
        capturedTexts.push(props);
        return null;
    },
    Line: (props: CapturedLineProps) => {
        capturedLines.push(props);
        return null;
    },
    Marker: () => null,
    assignPorts: () => ({}),
}));

mock.module('elkjs/lib/elk.bundled.js', () => ({
    __esModule: true,
    default: class {
        async layout() {
            return { children: [], edges: [] };
        }
    },
}));

mock.module('../hooks/useElkLayout.js', () => ({
    useElkLayout: () => ({
        layout: { nodes: {}, edges: {} },
        loading: false,
        error: null,
    }),
}));

mock.module('../hooks/useEdgeRouting.js', () => ({
    useEdgeRouting: () => ({}),
}));

mock.module('../hooks/useEdgeCrossings.js', () => ({
    useEdgeCrossings: () => ({}),
}));

let FlowNode: (typeof import('../flow-node.js'))['default'];
let FlowEdge: (typeof import('../flow-edge.js'))['default'];
let FlowDiagram: (typeof import('../flow-diagram.js'))['default'];

beforeAll(async () => {
    FlowNode = (await mock.import<typeof import('../flow-node.js')>('../flow-node.js')).default;
    FlowEdge = (await mock.import<typeof import('../flow-edge.js')>('../flow-edge.js')).default;
    FlowDiagram = (await mock.import<typeof import('../flow-diagram.js')>('../flow-diagram.js')).default;
});

afterEach(() => {
    capturedRects.length = 0;
    capturedTexts.length = 0;
    capturedLines.length = 0;
    capturedGrids.length = 0;
});

const palette: FlowDiagramPalette = {
    grid: 'grid',
    nodeFill: 'palette-fill',
    nodeStroke: 'palette-stroke',
    nodeLabel: 'palette-label',
    edge: 'edge',
};

describe('FlowNode palette', () => {
    it('节点标签绘制在背景上方，独立于子图元的注册顺序', async () => {
        await render(<FlowNode x={0} y={0} width={90} height={42} label="进水监测" />);
        expect(capturedTexts.at(-1)!.zIndex ?? 0).toBeGreaterThan(capturedRects.at(-1)!.zIndex ?? 0);
    });

    it('palette 提供缺省色，显式旧 props 保持最高优先级', async () => {
        const { rerender } = await render(
            <FlowDiagramPaletteContext.Provider value={palette}>
                <FlowNode x={0} y={0} width={100} height={40} label="节点" />
            </FlowDiagramPaletteContext.Provider>,
        );
        expect(capturedRects.at(-1)?.fill).toBe('palette-fill');
        expect(capturedRects.at(-1)?.stroke).toBe('palette-stroke');
        expect(capturedTexts.at(-1)?.fill).toBe('palette-label');

        await rerender(
            <FlowDiagramPaletteContext.Provider value={palette}>
                <FlowNode
                    x={0}
                    y={0}
                    width={100}
                    height={40}
                    label="节点"
                    fill="legacy-fill"
                    stroke="legacy-stroke"
                    labelColor="legacy-label"
                />
            </FlowDiagramPaletteContext.Provider>,
        );
        expect(capturedRects.at(-1)?.fill).toBe('legacy-fill');
        expect(capturedRects.at(-1)?.stroke).toBe('legacy-stroke');
        expect(capturedTexts.at(-1)?.fill).toBe('legacy-label');
    });
});

describe('FlowDiagram palette', () => {
    it('默认和部分覆盖均继承语义主题，显式旧色板仍可保留旧视觉', async () => {
        const children = () => <FlowNode x={0} y={0} width={100} height={40} label="节点" />;
        const { rerender } = await render(<FlowDiagram nodes={[]} edges={[]}>{children}</FlowDiagram>);
        expect(capturedRects.at(-1)?.fill).toBe(SEMANTIC_FLOW_DIAGRAM_PALETTE.nodeFill);
        expect(capturedGrids.at(-1)?.color).toBe(SEMANTIC_FLOW_DIAGRAM_PALETTE.grid);
        await rerender(<FlowDiagram nodes={[]} edges={[]} palette={{ grid: 'custom-grid' }}>{children}</FlowDiagram>);
        expect(capturedRects.at(-1)?.fill).toBe(SEMANTIC_FLOW_DIAGRAM_PALETTE.nodeFill);
        expect(capturedGrids.at(-1)?.color).toBe('custom-grid');
        await rerender(<FlowDiagram nodes={[]} edges={[]} palette={DEFAULT_FLOW_DIAGRAM_PALETTE}>{children}</FlowDiagram>);
        expect(capturedRects.at(-1)?.fill).toBe(DEFAULT_FLOW_DIAGRAM_PALETTE.nodeFill);
    });

    it('gridColor 优先于 palette.grid，合并后的 context 被节点与边实际消费', async () => {
        const receivedPalettes: FlowDiagramPalette[] = [];
        const diagramPalette: Partial<FlowDiagramPalette> = {
            grid: 'palette-grid',
            nodeFill: 'diagram-node-fill',
            nodeStroke: 'diagram-node-stroke',
            nodeLabel: 'diagram-node-label',
            edge: 'diagram-edge',
        };
        const children = (ctx: { palette: FlowDiagramPalette }) => {
            receivedPalettes.push(ctx.palette);
            return (
                <>
                    <FlowNode x={0} y={0} width={100} height={40} label="节点" />
                    <FlowEdge
                        points={[{ x: 0, y: 0 }, { x: 10, y: 0 }]}
                        arrowEnd={false}
                    />
                </>
            );
        };

        const { rerender } = await render(
            <FlowDiagram
                nodes={[]}
                edges={[]}
                palette={diagramPalette}
                gridColor="explicit-grid"
            >
                {children}
            </FlowDiagram>,
        );

        expect(capturedGrids.at(-1)?.color).toBe('explicit-grid');
        expect(receivedPalettes.at(-1)?.grid).toBe('palette-grid');
        expect(capturedRects.at(-1)?.fill).toBe('diagram-node-fill');
        expect(capturedRects.at(-1)?.stroke).toBe('diagram-node-stroke');
        expect(capturedTexts.at(-1)?.fill).toBe('diagram-node-label');
        expect(capturedLines.at(-1)?.color).toBe('diagram-edge');

        await rerender(
            <FlowDiagram nodes={[]} edges={[]} palette={diagramPalette}>
                {children}
            </FlowDiagram>,
        );
        expect(capturedGrids.at(-1)?.color).toBe('palette-grid');
    });
});

it('FlowNode defaults to adaptive text and forwards explicit typography and legacy mode', async () => {
    const view = await render(<FlowNode x={0} y={0} width={100} height={40} label="商品" />);
    expect(capturedTexts.at(-1)?.mode).toBe('auto');
    await view.rerender(<FlowNode x={0} y={0} width={100} height={40} label="商品" textMode="sdf" fontFamily="Arial" fontWeight={600} lineHeight={20} />);
    expect(capturedTexts.at(-1)?.mode).toBe('sdf');
    expect(capturedTexts.at(-1)?.fontFamily).toBe('Arial');
    expect(capturedTexts.at(-1)?.fontWeight).toBe(600);
    expect(capturedTexts.at(-1)?.lineHeight).toBe(20);
});

it('readability keeps full details while switching compact and overview labels', async () => {
    const fixture = () => <FlowNode x={0} y={0} width={240} height={120} label={'商品模型\nid UUID\nname text'}
        readability={{ compactLabel: 'id · name', overviewLabel: '商品模型 · 2 字段', detailsLabel: '商品模型详情' }} />;
    overlayScale = 1;
    const view = await renderComponent(fixture, {});
    expect(view.container.querySelector('[data-detail-level="full"]')?.textContent).toContain('UUID');
    const button = view.container.querySelector('button');
    expect(button?.getAttribute('aria-label')).toBe('商品模型详情');
    overlayScale = 0.6;
    await view.updateProps({});
    expect(view.container.querySelector('[data-detail-level="compact"]')?.textContent).toBe('id · name');
    expect(view.container.querySelector('button')).toBe(button);
    overlayScale = 0.25;
    await view.updateProps({});
    expect(view.container.querySelector('[data-detail-level="overview"]')?.textContent).toBe('商品模型 · 2 字段');
    expect(view.container.querySelector('button')).toBe(button);
    overlayScale = 1;
});
