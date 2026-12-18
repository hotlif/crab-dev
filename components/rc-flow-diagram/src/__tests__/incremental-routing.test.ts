import { expect, it } from '@crab-dev/wake/test';
import { createEdgeRouter, useEdgeRouting } from '../hooks/useEdgeRouting.js';
import { createCrossingResolver, useEdgeCrossings } from '../hooks/useEdgeCrossings.js';

it('reuses unaffected routes and crossings over a 400-node drag', () => {
    const edges = Array.from({ length: 200 }, (_, i) => ({ id: String(i), source: 'a' + i, target: 'b' + i }));
    const rect = (x: number, y: number) => ({ x, y, width: 40, height: 20 });
    const nodes = Object.fromEntries(edges.flatMap((e, i) => [[e.source, rect(0, i * 80)], [e.target, rect(200, i * 80)]]));
    const route = createEdgeRouter();
    const crossings = createCrossingResolver();
    const calculate = (positions: typeof nodes) => {
        const routes = route(positions, edges);
        return { routes, crossings: crossings(routes) };
    };
    let prev = calculate(nodes);
    let changed = 0;
    for (let frame = 1; frame <= 12; frame++) {
        const next = calculate({ ...nodes, a0: rect(frame, 0) });
        changed += edges.filter(e => next.routes[e.id] !== prev.routes[e.id]).length;
        expect(next.crossings['1']).toBe(prev.crossings['1']);
        prev = next;
    }
    expect(changed).toBe(12);
});

it('matches fresh routing when obstacles enter, move away, or share ports', () => {
    const rect = (x: number, y: number) => ({ x, y, width: 40, height: 20 });
    const nodes = { a: rect(0, 0), b: rect(240, 0), c: rect(100, 100) };
    const edges = [{ id: 'ab', source: 'a', target: 'b' }];
    const route = createEdgeRouter();
    const straight = route(nodes, edges);
    for (const y of [0, 4, 20, 100]) {
        const next = { ...nodes, c: rect(100, y) };
        const result = route(next, edges);
        expect(result).toEqual(useEdgeRouting(next, edges));
        if (!y) expect(result).not.toEqual(straight);
    }
    const shared = [...edges, { id: 'ac', source: 'a', target: 'c' }];
    expect(route(nodes, shared)).toEqual(useEdgeRouting(nodes, shared));
    expect(route(nodes, edges, { margin: 30 })).toEqual(useEdgeRouting(nodes, edges, { margin: 30 }));
    expect(route(nodes, edges, { avoidNodes: false })).toEqual(useEdgeRouting(nodes, edges, { avoidNodes: false }));
});

it('removes stale crossings on either side of a moved or deleted edge', () => {
    const update = createCrossingResolver();
    const horizontal = { points: [{ x: 0, y: 5 }, { x: 20, y: 5 }] };
    const vertical = (x: number) => ({ points: [{ x, y: 0 }, { x, y: 10 }] });
    const a = vertical(5), b = vertical(10);
    expect(update({ z: horizontal, a, b }).z).toEqual([{ x: 5, y: 5 }, { x: 10, y: 5 }]);
    expect(update({ z: horizontal, a: vertical(30), b }).z).toEqual([{ x: 10, y: 5 }]);
    expect(update({ z: horizontal, a: vertical(3), b }).z).toEqual([{ x: 3, y: 5 }, { x: 10, y: 5 }]);
    expect(update({ z: horizontal, a })).toEqual(useEdgeCrossings({ z: horizontal, a }));
    expect(update({ z: vertical(3), a }).z).toEqual([]);
    expect(update({})).toEqual({});
});

it('reuses manual edges until a port, waypoint or terminal stub changes', () => {
    const route = createEdgeRouter();
    const rect = { x: 0, y: 0, width: 40, height: 20 };
    const nodes = { a: rect, b: { ...rect, x: 240 }, c: { ...rect, y: 200 } };
    const edge = { id: 'ab', source: 'a', target: 'b' };
    const manual = { ...edge, sourcePort: { side: 'right' as const, t: 0.5 }, targetPort: { side: 'left' as const, t: 0.5 }, waypoints: [{ x: 80, y: 70 }] };
    const options = { manualRoutes: { ab: manual } };
    const before = route(nodes, [edge], options);
    expect(route({ ...nodes, c: rect }, [edge], options).ab).toBe(before.ab);
    const changed = { manualRoutes: { ab: { ...manual, waypoints: [{ x: 100, y: 60 }] } }, terminalStub: 10 };
    expect(route(nodes, [edge], changed)).toEqual(useEdgeRouting(nodes, [edge], changed));
    expect(route(nodes, [edge])).toEqual(useEdgeRouting(nodes, [edge]));
});
