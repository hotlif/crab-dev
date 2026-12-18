/**
 * useEdgeCrossings —— 计算边与边之间的交叉点，驱动 FlowEdge 的跨越桥（line hop）效果。
 *
 * 两条边交叉时，edgeId 字典序较小的"跨越"（完整绘制），字典序较大的"让路"
 * （在交叉点处留缺口）。将返回值中的 `crossings[edgeId]` 直接传给对应
 * `<FlowEdge crossings={...} />` 即可呈现跨越效果。
 */

import type { Pt } from '@crab-dev/rc-canvas';
import type { EdgeRoutes } from './useEdgeRouting.js';

/** 计算线段 P1-P2 与 P3-P4 的严格内部交点（端点重合不算）。 */
function segIntersect(p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt | null {
    const d1x = p2.x - p1.x, d1y = p2.y - p1.y;
    const d2x = p4.x - p3.x, d2y = p4.y - p3.y;
    const denom = d1x * d2y - d1y * d2x;
    if (Math.abs(denom) < 1e-10) return null;
    const dx = p3.x - p1.x, dy = p3.y - p1.y;
    const t = (dx * d2y - dy * d2x) / denom;
    const u = (dx * d1y - dy * d1x) / denom;
    const eps = 1e-6;
    if (t > eps && t < 1 - eps && u > eps && u < 1 - eps) {
        return { x: p1.x + t * d1x, y: p1.y + t * d1y };
    }
    return null;
}

function intersections(a: Pt[], b: Pt[]): Pt[] {
    const points: Pt[] = [];
    for (let i = 1; i < a.length; i++) {
        for (let j = 1; j < b.length; j++) {
            const pt = segIntersect(a[i - 1], a[i], b[j - 1], b[j]);
            if (pt) points.push(pt);
        }
    }
    return points;
}

/** Cache only intersecting pairs, keyed by their indices in the current edge order. */
export function createCrossingResolver(): typeof useEdgeCrossings {
    let order: string[] = [];
    let previous: EdgeRoutes = {};
    const pairs = new Map<number, Map<number, Pt[]>>();
    let result: Record<string, Pt[]> = {};
    return (routes: EdgeRoutes) => {
        const ids = Object.keys(routes);
        const reset = order.length !== ids.length || ids.some((id, i) => id !== order[i]);
        if (reset) pairs.clear();
        const changed = new Set<number>();
        ids.forEach((id, i) => {
            if (reset || previous[id] !== routes[id]) changed.add(i);
        });
        if (!reset && !changed.size) return result;
        const dirty = new Set(changed);
        for (const i of changed) {
            for (let j = 0; j < ids.length; j++) {
                if (i === j || (j < i && changed.has(j))) continue;
                const a = Math.min(i, j), b = Math.max(i, j);
                const target = ids[a] < ids[b] ? b : a;
                const other = target === a ? b : a;
                const points = intersections(routes[ids[a]].points, routes[ids[b]].points);
                let row = pairs.get(target);
                if (points.length) {
                    if (!row) pairs.set(target, row = new Map());
                    row.set(other, points);
                    dirty.add(target);
                } else if (row?.delete(other)) {
                    dirty.add(target);
                }
            }
        }
        const next: Record<string, Pt[]> = reset ? {} : { ...result };
        for (const i of dirty) {
            const row = pairs.get(i);
            next[ids[i]] = row ? [...row.keys()].sort((a, b) => a - b).flatMap(j => row.get(j)!) : [];
        }
        previous = routes;
        order = ids;
        result = next;
        return result;
    };
}

/** 计算每条边需要让路的交叉点。 */
export function useEdgeCrossings(routes: EdgeRoutes): Record<string, Pt[]> {
    return createCrossingResolver()(routes);
}

export default useEdgeCrossings;
