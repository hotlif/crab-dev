// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type CSSProperties = DocsTypePlaceholder;
type ElkLayoutEdge = DocsTypePlaceholder;
type ElkLayoutNode = DocsTypePlaceholder;
type FlowDiagramKeyboardOptions = DocsTypePlaceholder;
type FlowDiagramPalette = DocsTypePlaceholder;
type FlowDiagramRenderContext = DocsTypePlaceholder;
type ManualRoute = DocsTypePlaceholder;
type Omit<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type Partial<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type UseEdgeRoutingOptions = DocsTypePlaceholder;
type ViewportState = DocsTypePlaceholder;

export interface FlowDiagramProps {
    /**
     * 在画布外显示原生键盘节点选择，并可接入位置更新。
     */
    "keyboard"?: FlowDiagramKeyboardOptions;

    /**
     * ELK 布局输入节点（需提供稳定 id 与宽高）
     */
    "nodes": ElkLayoutNode[];

    /**
     * ELK 布局输入边
     */
    "edges": ElkLayoutEdge[];

    /**
     * ELK 布局算法选项，默认 layered + RIGHT
     */
    "elkOptions"?: Record<string, string>;

    /**
     * manual 不启动 ELK；未提供位置的节点暂放原点。布局不会自动改变视口。
     */
    "layoutMode"?: 'auto' | 'manual';

    /**
     * 当前视口的位置和缩放比例。
     */
    "viewport"?: ViewportState;

    /**
     * 初始视口位置和缩放比例。
     */
    "defaultViewport"?: ViewportState;

    /**
     * 视口平移或缩放时接收新视口。
     */
    "onViewportChange"?: (viewport: ViewportState) => void;

    /**
     * 节点位置覆盖：`nodeId → { x, y }`。 用于拖拽后实时更新节点位置并触发路由重算， 未覆盖的节点取 ELK 布局结果。
     */
    "nodePositions"?: Record<string, { x: number; y: number; }>;

    /**
     * 手动走线覆盖（draw.io 风格）：`edgeId → ManualRoute`。 提供后对应边按此固定走线，不再自动避让。
     */
    "manualRoutes"?: Record<string, ManualRoute>;

    /**
     * 路由选项（不含 manualRoutes，单独由 manualRoutes prop 控制）
     */
    "routingOptions"?: Omit<UseEdgeRoutingOptions, 'manualRoutes'>;

    /**
     * 渲染区域的宽度。
     */
    "width"?: number;

    /**
     * 渲染区域的高度。
     */
    "height"?: number;

    /**
     * 根元素的内联样式。
     */
    "style"?: CSSProperties;

    /**
     * 无限网格颜色；缺省取 palette.grid
     */
    "gridColor"?: string;

    /**
     * FlowNode / FlowEdge / 网格的缺省色；各组件显式旧颜色 prop 优先。
     */
    "palette"?: Partial<FlowDiagramPalette>;

    /**
     * 基础网格间距。
     */
    "gridBaseSpacing"?: number;

    /**
     * 每个主网格的细分数量。
     */
    "gridSubdivisions"?: number;

    /**
     * 点击空白区域时触发
     */
    "onEmptyClick"?: () => void;

    /**
     * 保留场景实例。位置更新时请通过 bind(() => ctx.nodeRects[id].x) 等读取最新几何，避免解构快照。
     */
    "stableScene"?: boolean;

    /**
     * render prop：在画布上下文中渲染流程图内容
     */
    "children": (ctx: FlowDiagramRenderContext) => Child;
}
