import { bind, createPortal, useCell, type CSSProperties, type Child } from '@crab-dev/aot-dom';
import { Canvas, Viewport, InfiniteGrid } from '@crab-dev/rc-canvas';
import type { ViewportState, Pt } from '@crab-dev/rc-canvas';
import { useFlowDiagramControls, type FlowDiagramControls } from './hooks/useFlowDiagramControls.js';
import { useElkLayout } from './hooks/useElkLayout.js';
import { createEdgeRouter } from './hooks/useEdgeRouting.js';
import { createCrossingResolver } from './hooks/useEdgeCrossings.js';
import type { ElkLayoutNode, ElkLayoutEdge } from './hooks/useElkLayout.js';
import type { UseEdgeRoutingOptions, EdgeRoutes, ManualRoute } from './hooks/useEdgeRouting.js';
import { FlowDiagramPaletteContext } from './palette-context.js';
import { mergeFlowDiagramPalette, type FlowDiagramPalette } from './palette.js';
import { FlowDiagramKeyboardNodes, type FlowDiagramKeyboardOptions } from './keyboard-nodes.js';

export type { FlowDiagramControls } from './hooks/useFlowDiagramControls.js';

export interface FlowNodeRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface FlowDiagramRenderContext {
    /** ELK 布局结果与用户位置覆盖合并后的节点矩形 */
    nodeRects: Record<string, FlowNodeRect>;
    /** 每条边的正交折线顶点（由 useEdgeRouting 计算） */
    routes: EdgeRoutes;
    /**
     * 每条边需要"让路"的交叉点（直接传给 `<FlowEdge crossings={crossings[e.id]} />`）。
     * 有值的边在交叉点处留缺口，字典序较小 id 的边从上方通过。
     */
    crossings: Record<string, Pt[]>;
    /** 当前视口缩放（用于屏幕像素稳定渲染） */
    zoom: number;
    /** ELK Worker 计算中 */
    loading: boolean;
    /** ELK 布局错误 */
    error: Error | null;
    /** 视口控制（fitView / zoomIn / zoomOut / exportPNG） */
    controls: FlowDiagramControls;
    /** 当前合并后的流程图色板。 */
    palette: FlowDiagramPalette;
}

export interface FlowDiagramProps {
    /** 在画布外显示原生键盘节点选择，并可接入位置更新。 */
    keyboard?: FlowDiagramKeyboardOptions;
    /** ELK 布局输入节点（需提供稳定 id 与宽高） */
    nodes: ElkLayoutNode[];
    /** ELK 布局输入边 */
    edges: ElkLayoutEdge[];
    /** ELK 布局算法选项，默认 layered + RIGHT */
    elkOptions?: Record<string, string>;
    /** manual 不启动 ELK；未提供位置的节点暂放原点。布局不会自动改变视口。 */
    layoutMode?: 'auto' | 'manual';
    viewport?: ViewportState;
    defaultViewport?: ViewportState;
    onViewportChange?: (viewport: ViewportState) => void;

    /**
     * 节点位置覆盖：`nodeId → { x, y }`。
     * 用于拖拽后实时更新节点位置并触发路由重算，
     * 未覆盖的节点取 ELK 布局结果。
     */
    nodePositions?: Record<string, { x: number; y: number }>;

    /**
     * 手动走线覆盖（draw.io 风格）：`edgeId → ManualRoute`。
     * 提供后对应边按此固定走线，不再自动避让。
     */
    manualRoutes?: Record<string, ManualRoute>;

    /** 路由选项（不含 manualRoutes，单独由 manualRoutes prop 控制） */
    routingOptions?: Omit<UseEdgeRoutingOptions, 'manualRoutes'>;

    width?: number;
    height?: number;
    style?: CSSProperties;

    /** 无限网格颜色；缺省取 palette.grid */
    gridColor?: string;
    /** FlowNode / FlowEdge / 网格的缺省色；各组件显式旧颜色 prop 优先。 */
    palette?: Partial<FlowDiagramPalette>;
    gridBaseSpacing?: number;
    gridSubdivisions?: number;

    /** 点击空白区域时触发 */
    onEmptyClick?: () => void;

    /** 保留场景实例。位置更新时请通过 bind(() => ctx.nodeRects[id].x) 等读取最新几何，避免解构快照。 */
    stableScene?: boolean;

    /** render prop：在画布上下文中渲染流程图内容 */
    children: (ctx: FlowDiagramRenderContext) => Child;
}

// ── 内部组件：在 Canvas 上下文内调用 useCanvasControls，再注入 render prop ──

type Scene = Omit<FlowDiagramRenderContext, 'controls'>;

function FlowDiagramInner(props: {
    scene: Scene;
    diagram: FlowDiagramProps;
    host: () => HTMLDivElement | null;
}) {
    const controls = useFlowDiagramControls(() => props.scene.nodeRects);
    const live: FlowDiagramRenderContext = {
        controls,
        get nodeRects() { return props.scene.nodeRects; },
        get routes() { return props.scene.routes; },
        get crossings() { return props.scene.crossings; },
        get zoom() { return props.scene.zoom; },
        get loading() { return props.scene.loading; },
        get error() { return props.scene.error; },
        get palette() { return props.scene.palette; },
    };
    return <>
        {bind(() => props.diagram.children(props.diagram.stableScene ? live : { ...props.scene, controls }),
            () => props.diagram.stableScene
                ? [props.diagram.children, props.diagram.nodes, props.diagram.edges, live.loading, live.error,
                    JSON.stringify(Object.keys(live.nodeRects)), JSON.stringify(Object.keys(live.routes))]
                : [props.diagram.children, props.scene])}
        {bind(() => {
            const host = props.host();
            if (!host || !props.diagram.keyboard) return null;
            return createPortal(<FlowDiagramKeyboardNodes
                nodes={bind(() => props.diagram.nodes)}
                nodeRects={bind(() => props.scene.nodeRects)}
                options={bind(() => props.diagram.keyboard!)} controls={controls} />, host);
        }, () => [props.host(), Boolean(props.diagram.keyboard)])}
    </>;
}

export default function FlowDiagram(props: FlowDiagramProps) {
    const [internalViewport, setViewport] = useCell(() => props.defaultViewport ?? { zoom: 1, panX: 0, panY: 0 });
    const [keyboardHost, setKeyboardHost] = useCell<HTMLDivElement | null>(null);
    const viewport = () => props.viewport ?? internalViewport();
    const palette = bind(() => mergeFlowDiagramPalette(props.palette), () => [props.palette]);
    const layout = useElkLayout(() => props.nodes, () => props.edges, () => props.elkOptions, {
        get enabled() { return props.layoutMode !== 'manual'; },
    });

    // 平移、缩放和键盘焦点变化不会改变世界坐标，也不应重新计算正交线和交叉点。
    const route = createEdgeRouter();
    const crossings = createCrossingResolver();
    let previous: Record<string, FlowNodeRect> = {};
    const geometry = bind(() => {
        const nodeRects: Record<string, FlowNodeRect> = {};
        for (const node of props.nodes) {
            const position = props.nodePositions?.[node.id] ?? (props.layoutMode === 'manual' ? undefined : layout.layout?.nodes[node.id]);
            if (position || props.layoutMode === 'manual') {
                const x = position?.x ?? 0, y = position?.y ?? 0;
                const old = previous[node.id];
                nodeRects[node.id] = old && old.x === x && old.y === y && old.width === node.width && old.height === node.height
                    ? old : { x, y, width: node.width, height: node.height };
            }
        }
        previous = nodeRects;
        const routes = route(nodeRects, props.edges, { ...props.routingOptions, manualRoutes: props.manualRoutes });
        return { nodeRects, routes, crossings: crossings(routes) };
    }, () => [props.nodes, props.edges, props.layoutMode, layout.layout, props.nodePositions, props.routingOptions, props.manualRoutes]);
    const scene = bind<Scene>(() => ({
        ...geometry(), zoom: viewport().zoom, loading: layout.loading, error: layout.error, palette: palette(),
    }), () => [geometry(), viewport().zoom, layout.loading, layout.error, palette()]);

    const canvas = (
        <Canvas width={props.width ?? 800} height={props.height ?? 520} style={props.style}
            onEmptyClick={() => props.onEmptyClick?.()}>
            <Viewport zoom={bind(() => viewport().zoom)} panX={bind(() => viewport().panX)}
                panY={bind(() => viewport().panY)} onViewportChange={value => {
                    if (props.viewport === undefined) setViewport(value);
                    props.onViewportChange?.(value);
                }}>
                <InfiniteGrid color={bind(() => props.gridColor ?? palette().grid)}
                    baseSpacing={props.gridBaseSpacing ?? 64} subdivisions={props.gridSubdivisions ?? 4} />
                <FlowDiagramInner scene={scene} diagram={props} host={keyboardHost} />
            </Viewport>
        </Canvas>
    );
    return <FlowDiagramPaletteContext.Provider value={palette}>
        {bind(() => props.keyboard ? <div><div ref={setKeyboardHost} />{canvas}</div> : canvas,
            () => [Boolean(props.keyboard)])}
    </FlowDiagramPaletteContext.Provider>;
}
