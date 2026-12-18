/**
 * useEdgeRouting —— 与 useElkLayout 对偶的边走线 hook。
 *
 * useElkLayout 算"节点在哪"，useEdgeRouting 算"线怎么连"：
 * 输入节点矩形 + 边 → 输出每条边的正交折线，自动做端口分配与节点避让；
 * 传入 manualRoutes 可对个别边做"手动优先"覆盖（手动走线不避让）。
 *
 * 类型与 useElkLayout 对齐：nodes 形如 `ElkLayoutResult.nodes`，edges 可直接用
 * `ElkLayoutEdge[]`，返回值形如 `ElkLayoutResult.edges`（`{ [id]: { points } }`）。
 */

import {
    inflateRect, polylineClearOf, anchorPoint, assignPorts, connectThroughWaypoints, withTerminalStubs, routeOrthogonal, routeEdge,
} from '@crab-dev/rc-canvas';
import type { Pt, RoutingRect, Side, EdgeAnchor, AvoidOptions, RoutableEdge } from '@crab-dev/rc-canvas';

/** 端口锚点：所在边 + 边上参数 t∈[0,1]。 */
export interface PortAnchor {
    side: Side;
    t: number;
}

/**
 * 一条边的手动走线覆盖（draw.io 风格）：端口随节点走（存 side+t，可重连到任意节点），
 * 中间折点 waypoints 为世界绝对坐标。提供后该边按此固定走线、不再自动避让。
 */
export interface ManualRoute {
    source: string;
    target: string;
    sourcePort: PortAnchor;
    targetPort: PortAnchor;
    waypoints: Pt[];
}

export interface UseEdgeRoutingOptions extends AvoidOptions {
    /** 自动边是否绕开其它节点，默认 true。 */
    avoidNodes?: boolean;
    /** 手动走线覆盖：`edgeId → ManualRoute`。 */
    manualRoutes?: Record<string, ManualRoute>;
    /**
     * 手动边进 / 出端口的最小引出段长度（world px），默认 0。
     * 设为 ≥ 箭头长度可避免折点贴近节点时箭头压住转角（仍保持箭头正常大小）。
     */
    terminalStub?: number;
}

/** 返回值：每条边的折线顶点（含两端，world 坐标）。 */
export type EdgeRoutes = Record<string, { points: Pt[] }>;

interface CachedRoute {
    source: string;
    target: string;
    anchor: EdgeAnchor;
    route: EdgeRoutes[string];
    manual?: { waypoints: Pt[]; terminalStub: number };
}

function sameAnchor(a: EdgeAnchor, b: EdgeAnchor): boolean {
    return a.exitSide === b.exitSide && a.entrySide === b.entrySide
        && a.exit.x === b.exit.x && a.exit.y === b.exit.y && a.entry.x === b.entry.x && a.entry.y === b.entry.y;
}

// One generation per diagram. Reassign ports globally: a moved neighbour can
// change the slot of another edge even when both its endpoints stayed still.
export function createEdgeRouter(): typeof useEdgeRouting {
    let previous: Record<string, RoutingRect> = {};
    let cached = new Map<string, CachedRoute>();
    let clearance: number | undefined;
    return (nodes: Record<string, RoutingRect>, edges: RoutableEdge[], options: UseEdgeRoutingOptions = {}) => {
        const margin = options.avoidNodes === false ? undefined : options.margin ?? 12;
        const moved: RoutingRect[] = [];
        if (margin !== undefined && margin === clearance && cached.size) {
            for (const [id, rect] of Object.entries(nodes)) {
                const old = previous[id];
                if (!old || old.x !== rect.x || old.y !== rect.y || old.width !== rect.width || old.height !== rect.height) {
                    moved.push(inflateRect(rect, margin));
                }
            }
        }
        const next = new Map<string, CachedRoute>();
        const routes = computeRoutes(nodes, edges, options, {
            previous: clearance === margin ? cached : new Map(), moved, next,
        });
        previous = nodes;
        clearance = margin;
        cached = next;
        return routes;
    };
}

function computeRoutes(
    nodes: Record<string, RoutingRect>,
    edges: RoutableEdge[],
    options: UseEdgeRoutingOptions,
    cache?: { previous: Map<string, CachedRoute>; moved: RoutingRect[]; next: Map<string, CachedRoute> },
): EdgeRoutes {
    const { avoidNodes = true, manualRoutes, terminalStub = 0, ...avoid } = options;
    const anchors = assignPorts(nodes, edges);
    const result: EdgeRoutes = {};

    for (const e of edges) {
        const old = cache?.previous.get(e.id);
        const manual = manualRoutes?.[e.id];
        if (manual) {
            const sNode = nodes[manual.source];
            const tNode = nodes[manual.target];
            if (!sNode || !tNode) continue;
            const anchor: EdgeAnchor = {
                exit: anchorPoint(sNode, manual.sourcePort.side, manual.sourcePort.t),
                exitSide: manual.sourcePort.side,
                entry: anchorPoint(tNode, manual.targetPort.side, manual.targetPort.t),
                entrySide: manual.targetPort.side,
            };
            if (cache && old?.manual && old.manual.terminalStub === terminalStub && sameAnchor(old.anchor, anchor)
                && old.manual.waypoints.length === manual.waypoints.length
                && old.manual.waypoints.every((pt, i) => pt.x === manual.waypoints[i].x && pt.y === manual.waypoints[i].y)) {
                result[e.id] = old.route;
                cache.next.set(e.id, old);
                continue;
            }
            const pts = connectThroughWaypoints(anchor, manual.waypoints);
            result[e.id] = { points: terminalStub > 0 ? withTerminalStubs(pts, terminalStub) : pts };
            cache?.next.set(e.id, {
                source: manual.source, target: manual.target, anchor, route: result[e.id],
                manual: { waypoints: manual.waypoints.map(({ x, y }) => ({ x, y })), terminalStub },
            });
            continue;
        }

        const anchor = anchors[e.id];
        if (!anchor?.exit || !anchor?.entry) continue;
        if (cache && old && !old.manual && old.source === e.source && old.target === e.target
            && sameAnchor(old.anchor, anchor) && polylineClearOf(old.route.points, cache.moved)) {
            result[e.id] = old.route;
            cache.next.set(e.id, old);
            continue;
        }
        if (avoidNodes) {
            const obstacles: RoutingRect[] = [];
            for (const id in nodes) if (id !== e.source && id !== e.target) obstacles.push(nodes[id]);
            // Never cache a detour or a blocked fallback. Removing an obstacle
            // can open a shorter path without touching the current polyline.
            if (cache) {
                const points = routeOrthogonal(anchor);
                if (polylineClearOf(points, obstacles.map(rect => inflateRect(rect, avoid.margin ?? 12)))) {
                    result[e.id] = { points };
                } else {
                    result[e.id] = { points: routeEdge(anchor, obstacles, avoid) };
                    continue;
                }
            } else {
                result[e.id] = { points: routeEdge(anchor, obstacles, avoid) };
            }
        } else {
            result[e.id] = { points: routeOrthogonal(anchor) };
        }
        cache?.next.set(e.id, { source: e.source, target: e.target, anchor, route: result[e.id] });
    }
    return result;
}

/**
 * 计算当前节点、边和选项对应的正交走线。
 *
 * @example
 * const routes = useEdgeRouting(nodeRects, edges);
 * // routes['e1'].points → 折线顶点
 */
export function useEdgeRouting(
    nodes: Record<string, RoutingRect>,
    edges: RoutableEdge[],
    options?: UseEdgeRoutingOptions,
): EdgeRoutes {
    const resolvedOptions = options ?? {};
    return computeRoutes(nodes, edges, resolvedOptions);
}

export default useEdgeRouting;
