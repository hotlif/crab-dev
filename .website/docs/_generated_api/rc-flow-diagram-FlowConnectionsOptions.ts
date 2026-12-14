// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type EdgeRoutes = DocsTypePlaceholder;
type FlowConnectionChange = DocsTypePlaceholder;
type FlowConnectionEdge = DocsTypePlaceholder;
type FlowEndpoint = DocsTypePlaceholder;
type FlowInteraction = DocsTypePlaceholder;
type FlowPort = DocsTypePlaceholder;
type HTMLElement = DocsTypePlaceholder;
type InteractionEvent<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Pt = DocsTypePlaceholder;
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type Ref<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type RoutingRect = DocsTypePlaceholder;
type ViewportState = DocsTypePlaceholder;

export interface FlowConnectionsOptions {
    /**
     * 可用于连线的端口。
     */
    "ports": readonly FlowPort[];

    /**
     * 画布上的连线集合。
     */
    "edges": readonly FlowConnectionEdge[];

    /**
     * 各条连线的路径信息。
     */
    "routes": EdgeRoutes;

    /**
     * 用于节点区域内吸附最近端口；更细的字段行吸附可提供 resolvePort。
     */
    "nodeRects"?: Record<string, RoutingRect>;

    /**
     * 当前选中的连线 ID。
     */
    "selectedEdgeId"?: string | null;

    /**
     * 画布容器的元素引用。
     */
    "containerRef": Ref<HTMLElement | null>;

    /**
     * 当前视口的位置和缩放比例。
     */
    "viewport": ViewportState;

    /**
     * 标记画布数据的修订版本。
     */
    "revision": string | number | object;

    /**
     * 禁用交互。
     */
    "disabled"?: boolean;

    /**
     * 标记当前交互是否激活。
     */
    "active"?: boolean;

    /**
     * 接收世界坐标，返回稳定端口引用。返回 null 时不吸附。
     */
    "resolvePort"?: (point: Pt, moving: 'source' | 'target') => FlowEndpoint | null;

    /**
     * 返回错误说明表示拒绝；null / undefined / 空字符串表示允许。提交时再次校验。
     */
    "validateConnection"?: (change: FlowConnectionChange) => string | null | undefined;

    /**
     * 建立连接时接收连接信息。
     */
    "onConnect"?: (change: FlowConnectionChange) => void;

    /**
     * 连线路径变化时调用。
     */
    "onRouteChange"?: (change: { edgeId: string; points: Pt[] | null; }) => void;

    /**
     * 连线交互状态变化时调用。
     */
    "onInteractionChange"?: (event: InteractionEvent<FlowInteraction>) => void;

    /**
     * 命中半径、拖动阈值均为屏幕 CSS 像素。
     */
    "hitRadius"?: number;

    /**
     * 开始拖动所需的最小位移。
     */
    "dragThreshold"?: number;
}
