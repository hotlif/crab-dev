import { describe, expect, it } from "@crab-dev/wake/test";
import { renderHook } from "@crab-dev/wake/test/dom";
import useVirtualItemRange, { createVirtualAxisMetrics, getVirtualItemEnd, getVirtualItemIndex, getVirtualItemSize, getVirtualItemStart } from "../../hooks/useVirtualItemRange.js";

const renderVirtualItemRange = async (params: Parameters<typeof useVirtualItemRange>[0]) => {
    const { result } = await renderHook(() => useVirtualItemRange(params));
    return result.current;
};

describe('useVirtualItemRange', () => {
    it('buffers the data viewport without counting sticky bands twice', async () => {
        const read = (top: number) => renderVirtualItemRange({
            viewportHeight: 200, viewportWidth: 120, reservedTopHeight: 60, reservedBottomHeight: 20,
            gridTemplateRows: { count: 100, itemSize: 20 }, gridTemplateColumns: [120],
            currentScrollPositionTop: top, currentScrollPositionLeft: 0, overscanRowCount: 2, rowWindowAnchor: 0,
        });
        expect((await read(0)).rowRange).toEqual([0, 7]);
        expect((await read(40)).rowRange).toEqual([0, 7]);
        expect((await read(41)).rowRange).toEqual([0, 10]);
        expect((await read(2000)).rowRange).toEqual([92, 99]);
    });

    it('handles billion-item uniform axes without allocating per-item metrics', async () => {
        const { result, rerender } = await renderHook(
            (props: { count: number; itemSize: number }) => useVirtualItemRange({
                viewportHeight: 400,
                viewportWidth: 300,
                currentScrollPositionTop: 39_999_999_600,
                currentScrollPositionLeft: 0,
                get gridTemplateRows() { return { count: props.count, itemSize: props.itemSize }; },
                gridTemplateColumns: { count: 1, itemSize: 300 },
            }),
            { initialProps: { count: 1_000_000_000, itemSize: 40 } },
        );
        const firstMetrics = result.current.rowMetrics;
        expect(result.current.rowRange).toEqual([999_999_990, 999_999_999]);
        expect(firstMetrics.cumulativeEnds).toHaveLength(0);
        expect(getVirtualItemStart(firstMetrics, 999_999_999)).toBe(39_999_999_960);
        expect(getVirtualItemEnd(firstMetrics, 999_999_999)).toBe(40_000_000_000);
        expect(getVirtualItemSize(firstMetrics, 999_999_999)).toBe(40);
        expect(getVirtualItemSize(firstMetrics, 1_000_000_000)).toBe(0);

        await rerender({ count: 1_000_000_000, itemSize: 40 });
        expect(result.current.rowMetrics).toBe(firstMetrics);
        await rerender({ count: 100, itemSize: 50 });
        expect(result.current.rowMetrics.totalSize).toBe(5000);
        expect(result.current.rowRange).toEqual([92, 99]);
    });

    it('counts gaps only between items and keeps item geometry independent of gap size', () => {
        const metrics = createVirtualAxisMetrics({ count: 1_000_000_000, itemSize: 40, gap: 8 });
        expect(metrics.cumulativeEnds).toHaveLength(0);
        expect(metrics.totalSize).toBe(47_999_999_992);
        expect(getVirtualItemStart(metrics, 1)).toBe(48);
        expect(getVirtualItemEnd(metrics, 1)).toBe(88);
        expect(getVirtualItemSize(metrics, 1)).toBe(40);
        expect(getVirtualItemEnd(metrics, metrics.count - 1)).toBe(metrics.totalSize);
        expect(getVirtualItemStart(metrics, metrics.count)).toBe(metrics.totalSize);
        expect(getVirtualItemIndex(metrics, 47)).toBe(0);
        expect(getVirtualItemIndex(metrics, 48)).toBe(1);
        expect(getVirtualItemIndex(metrics, metrics.totalSize - 1)).toBe(metrics.count - 1);
        expect(getVirtualItemIndex(metrics, metrics.totalSize)).toBe(0);
        expect(createVirtualAxisMetrics({ count: 0, itemSize: 40, gap: 8 }).totalSize).toBe(0);
        expect(createVirtualAxisMetrics({ count: 1, itemSize: 40, gap: 8 }).totalSize).toBe(40);
        for (const gap of [-8, Infinity, NaN]) {
            expect(createVirtualAxisMetrics({ count: 2, itemSize: 40, gap }).totalSize).toBe(80);
        }
    });

    it('updates row and column ranges at item starts and when only the gap changes', async () => {
        const { result, rerender } = await renderHook(
            (props: { gap: number }) => useVirtualItemRange({
                viewportHeight: 8,
                viewportWidth: 8,
                currentScrollPositionTop: 40,
                currentScrollPositionLeft: 48,
                get gridTemplateRows() { return { count: 10, itemSize: 40, gap: props.gap }; },
                get gridTemplateColumns() { return { count: 10, itemSize: 40, gap: props.gap }; },
            }),
            { initialProps: { gap: 8 } },
        );
        expect(result.current.rowRange).toEqual([0, 0]);
        expect(result.current.columnRange).toEqual([1, 1]);
        await rerender({ gap: 4 });
        expect(result.current.rowRange).toEqual([0, 1]);
        await rerender({ gap: 0 });
        expect(result.current.rowRange).toEqual([1, 1]);
        expect(result.current.rowMetrics.totalSize).toBe(400);
    });

    it('normalizes invalid uniform dimensions and preserves variable-size lookup', () => {
        expect(createVirtualAxisMetrics({ count: -1, itemSize: 40 }).count).toBe(0);
        expect(createVirtualAxisMetrics({ count: Infinity, itemSize: 40 }).count).toBe(0);
        expect(createVirtualAxisMetrics({ count: 2.8, itemSize: NaN }).totalSize).toBe(0);
        const metrics = createVirtualAxisMetrics([20, -1, 30, 0, 50]);
        expect(metrics.count).toBe(5);
        expect(getVirtualItemStart(metrics, 4)).toBe(50);
        expect(getVirtualItemSize(metrics, 1)).toBe(0);
        expect(getVirtualItemSize(metrics, 2)).toBe(30);
        expect(getVirtualItemEnd(metrics, 4)).toBe(100);
    });
    it('should return correct range for simple grid and no scroll', async () => {
        const params = {
            viewportHeight: 100,
            viewportWidth: 100,
            currentScrollPositionTop: 0,
            currentScrollPositionLeft: 0,
            gridTemplateColumns: [50, 50, 50],
            gridTemplateRows: [50, 50, 50],
        };
        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange).toEqual([0, 1]);
        expect(columnRange).toEqual([0, 1]);
    });

    it('should return correct range when scrolled to medium cell', async () => {
        const params = {
            viewportHeight: 50,
            viewportWidth: 50,
            currentScrollPositionTop: 50,
            currentScrollPositionLeft: 50,
            gridTemplateColumns: [50, 50, 50],
            gridTemplateRows: [50, 50, 50],
        };
        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange[0]).toBeGreaterThanOrEqual(1);
        expect(columnRange[0]).toBeGreaterThanOrEqual(1);
    });

    it('should handle uneven grid sizes', async () => {
        const params = {
            viewportHeight: 120,
            viewportWidth: 80,
            currentScrollPositionTop: 30,
            currentScrollPositionLeft: 20,
            gridTemplateColumns: [20, 30, 40, 50],
            gridTemplateRows: [60, 30, 50, 40],
        };
        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange[0]).toBeGreaterThanOrEqual(0);
        expect(rowRange[1]).toBeLessThanOrEqual(3);
        expect(columnRange[0]).toBeGreaterThanOrEqual(0);
        expect(columnRange[1]).toBeLessThanOrEqual(3);
    });

    it('should handle scroll beyond grid', async () => {
        const params = {
            viewportHeight: 100,
            viewportWidth: 100,
            currentScrollPositionTop: 200,
            currentScrollPositionLeft: 200,
            gridTemplateColumns: [50, 50, 50],
            gridTemplateRows: [50, 50, 50],
        };
        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange[0]).toBeLessThanOrEqual(2);
        expect(columnRange[0]).toBeLessThanOrEqual(2);
    });

    it('should handle single row and column', async () => {
        const params = {
            viewportHeight: 100,
            viewportWidth: 100,
            currentScrollPositionTop: 0,
            currentScrollPositionLeft: 0,
            gridTemplateColumns: [100],
            gridTemplateRows: [100],
        };
        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange).toEqual([0, 0]);
        expect(columnRange).toEqual([0, 0]);
    });

    it('should handle empty grid', async () => {
        const params = {
            viewportHeight: 100,
            viewportWidth: 100,
            currentScrollPositionTop: 0,
            currentScrollPositionLeft: 0,
            gridTemplateColumns: [],
            gridTemplateRows: [],
        };
        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange).toEqual([0, 0]);
        expect(columnRange).toEqual([0, 0]);
    });

    it('should clamp start and end index when scroll is beyond total size', async () => {
        const params = {
            viewportHeight: 100,
            viewportWidth: 100,
            currentScrollPositionTop: 10000,
            currentScrollPositionLeft: 10000,
            gridTemplateColumns: [50, 50, 50],
            gridTemplateRows: [50, 50, 50],
        };

        const {
            rowRange,
            columnRange,
            effectiveScrollPositionTop,
            effectiveScrollPositionLeft,
        } = await renderVirtualItemRange(params);
        expect(effectiveScrollPositionTop).toBe(50);
        expect(effectiveScrollPositionLeft).toBe(50);
        expect(rowRange).toEqual([1, 2]);
        expect(columnRange).toEqual([1, 2]);
    });

    it('should normalize invalid numeric inputs to safe values', async () => {
        const params = {
            viewportHeight: Number.NaN,
            viewportWidth: Number.POSITIVE_INFINITY,
            currentScrollPositionTop: -100,
            currentScrollPositionLeft: Number.NaN,
            gridTemplateColumns: [10, -20, Number.NaN, 30],
            gridTemplateRows: [20, Number.POSITIVE_INFINITY, -10],
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange).toEqual([0, 0]);
        expect(columnRange).toEqual([0, 0]);
    });

    it('should move start to next item when scroll lands on exact boundary', async () => {
        const params = {
            viewportHeight: 50,
            viewportWidth: 50,
            currentScrollPositionTop: 50,
            currentScrollPositionLeft: 50,
            gridTemplateColumns: [50, 50, 50],
            gridTemplateRows: [50, 50, 50],
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange).toEqual([1, 1]);
        expect(columnRange).toEqual([1, 1]);
    });

    it('should fallback end to start when duplicated boundaries make end less than start', async () => {
        const params = {
            viewportHeight: 0,
            viewportWidth: 0,
            currentScrollPositionTop: 0,
            currentScrollPositionLeft: 0,
            gridTemplateColumns: [0, 0, 10],
            gridTemplateRows: [0, 0, 10],
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange).toEqual([2, 2]);
        expect(columnRange).toEqual([2, 2]);
    });

    it('should handle large number of items efficiently', async () => {
        const sizes = Array.from({ length: 100000 }, () => 20);
        const params = {
            viewportHeight: 500,
            viewportWidth: 500,
            currentScrollPositionTop: 50000,
            currentScrollPositionLeft: 50000,
            gridTemplateColumns: sizes,
            gridTemplateRows: sizes,
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange[0]).toBeGreaterThan(0);
        expect(rowRange[1]).toBeGreaterThan(rowRange[0]);
        expect(rowRange[1] - rowRange[0]).toBeLessThan(100);
        expect(columnRange[0]).toBeGreaterThan(0);
        expect(columnRange[1]).toBeGreaterThan(columnRange[0]);
    });

    it('should handle viewport larger than total content', async () => {
        const params = {
            viewportHeight: 1000,
            viewportWidth: 1000,
            currentScrollPositionTop: 0,
            currentScrollPositionLeft: 0,
            gridTemplateColumns: [50, 50],
            gridTemplateRows: [50, 50],
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange).toEqual([0, 1]);
        expect(columnRange).toEqual([0, 1]);
    });

    it('should return last item for scroll at end of content', async () => {
        const params = {
            viewportHeight: 50,
            viewportWidth: 50,
            currentScrollPositionTop: 100,
            currentScrollPositionLeft: 100,
            gridTemplateColumns: [50, 50, 50],
            gridTemplateRows: [50, 50, 50],
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange[1]).toBe(2);
        expect(columnRange[1]).toBe(2);
    });

    it('should handle all zero-sized items', async () => {
        const params = {
            viewportHeight: 100,
            viewportWidth: 100,
            currentScrollPositionTop: 0,
            currentScrollPositionLeft: 0,
            gridTemplateColumns: [0, 0, 0],
            gridTemplateRows: [0, 0, 0],
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        expect(rowRange[0]).toBeLessThanOrEqual(rowRange[1]);
        expect(columnRange[0]).toBeLessThanOrEqual(columnRange[1]);
    });

    it('should handle mixed valid and invalid sizes', async () => {
        const params = {
            viewportHeight: 100,
            viewportWidth: 100,
            currentScrollPositionTop: 0,
            currentScrollPositionLeft: 0,
            gridTemplateColumns: [50, -10, NaN, 50],
            gridTemplateRows: [30, Infinity, -5, 30],
        };

        const { rowRange, columnRange } = await renderVirtualItemRange(params);
        // Invalid sizes normalized to 0, so total columns = 50+0+0+50=100, rows = 30+0+0+30=60
        expect(rowRange[0]).toBeGreaterThanOrEqual(0);
        expect(columnRange[0]).toBeGreaterThanOrEqual(0);
    });

    it('should reuse precomputed axis metrics when only scroll positions change', async () => {
        const gridTemplateColumns = Array.from({ length: 1000 }, () => 40);
        const gridTemplateRows = Array.from({ length: 100000 }, () => 20);
        const { result, rerender } = await renderHook(
            (props: { top: number; left: number }) => useVirtualItemRange({
                viewportHeight: 500,
                viewportWidth: 500,
                get currentScrollPositionTop() { return props.top; },
                get currentScrollPositionLeft() { return props.left; },
                gridTemplateColumns,
                gridTemplateRows,
            }),
            { initialProps: { top: 0, left: 0 } }
        );
        const firstRowMetrics = result.current.rowMetrics;
        const firstColumnMetrics = result.current.columnMetrics;

        await rerender({ top: 50000, left: 10000 });

        expect(result.current.rowMetrics).toBe(firstRowMetrics);
        expect(result.current.columnMetrics).toBe(firstColumnMetrics);
        expect(result.current.rowRange[0]).toBeGreaterThan(0);
        expect(result.current.columnRange[0]).toBeGreaterThan(0);
    });

    it('should rebuild only the axis whose template reference changes', async () => {
        const gridTemplateColumns = [50, 50];
        const gridTemplateRows = [20, 20, 20];
        const { result, rerender } = await renderHook(
            (props: { rows: number[] }) => useVirtualItemRange({
                viewportHeight: 40,
                viewportWidth: 50,
                currentScrollPositionTop: 0,
                currentScrollPositionLeft: 0,
                gridTemplateColumns,
                get gridTemplateRows() { return props.rows; },
            }),
            { initialProps: { rows: gridTemplateRows } }
        );
        const firstRowMetrics = result.current.rowMetrics;
        const firstColumnMetrics = result.current.columnMetrics;

        await rerender({ rows: [...gridTemplateRows, 20] });

        expect(result.current.rowMetrics).not.toBe(firstRowMetrics);
        expect(result.current.rowMetrics.totalSize).toBe(80);
        expect(result.current.columnMetrics).toBe(firstColumnMetrics);
    });

    it('should use uniform axis metadata and expand the visible range with overscan', async () => {
        const sizes = Array.from({ length: 10 }, () => 20);
        const result = await renderVirtualItemRange({
            viewportHeight: 40,
            viewportWidth: 40,
            currentScrollPositionTop: 80,
            currentScrollPositionLeft: 80,
            gridTemplateColumns: sizes,
            gridTemplateRows: sizes,
            overscanRowCount: 2,
            overscanColumnCount: 1,
        });

        expect(result.rowMetrics.uniformSize).toBe(20);
        expect(result.columnMetrics.uniformSize).toBe(20);
        expect(result.rowRange).toEqual([2, 7]);
        expect(result.columnRange).toEqual([3, 6]);
    });

    it('should fall back to binary search metadata for variable item sizes', async () => {
        const result = await renderVirtualItemRange({
            viewportHeight: 40,
            viewportWidth: 40,
            currentScrollPositionTop: 20,
            currentScrollPositionLeft: 20,
            gridTemplateColumns: [20, 30, 20],
            gridTemplateRows: [20, 30, 20],
        });

        expect(result.rowMetrics.uniformSize).toBeNull();
        expect(result.columnMetrics.uniformSize).toBeNull();
        expect(result.rowRange).toEqual([1, 2]);
        expect(result.columnRange).toEqual([1, 2]);
    });
});

it('uses a compact typed directory for large irregular axes and keeps exact boundaries after a patch', () => {
    const sizes: number[] = Array.from({ length: 100000 }, (_, i) => i % 3 ? 40 : 0);
    const options = { gridTemplateRows: sizes, gridTemplateColumns: [100], viewportWidth: 100, viewportHeight: 80,
        currentScrollPositionLeft: 0, currentScrollPositionTop: 0 };
    const view = useVirtualItemRange(options);
    const first = view.rowMetrics;
    expect(first.cumulativeEnds instanceof Float64Array).toBe(true);
    expect(first.cumulativeEnds.length).toBeLessThan(1000);
    expect(view.rowRange).toEqual([1, 2]);
    const changed: number[] = sizes.slice();
    changed[511] = 68;
    options.gridTemplateRows = changed;
    expect(view.rowMetrics.totalSize).toBe(first.totalSize + 28);
    expect(getVirtualItemSize(first, 511)).toBe(40);
    expect(getVirtualItemSize(view.rowMetrics, 511)).toBe(68);
    expect(getVirtualItemStart(view.rowMetrics, 90000)).toBe(2400028);
    expect(getVirtualItemIndex(view.rowMetrics, 2400028)).toBe(90001);
});

it('matches a linear scan across block seams, zero runs, resizing and nonfinite heights', () => {
    let sizes = Array.from({ length: 19031 }, (_, i) => (i % 11) * 0.375);
    sizes.fill(0, 480, 1055);
    sizes[4096] = Infinity;
    sizes[4097] = NaN;
    sizes[4098] = -12;
    let previous = createVirtualAxisMetrics(sizes);
    for (const length of [19031, 20001, 17408, 50]) {
        sizes = Array.from({ length }, (_, i) => i % 113 === 1 ? 3.3 : (sizes[i] ?? 42));
        const current = createVirtualAxisMetrics(sizes, previous);
        let total = 0;
        const ends = sizes.map(size => total += Number.isFinite(size) && size > 0 ? size : 0);
        expect(current.totalSize).toBe(total);
        for (let i = 0; i < length; i += 137) {
            expect(getVirtualItemEnd(current, i)).toBe(ends[i]);
            const index = ends.findIndex(value => value > ends[i]);
            expect(getVirtualItemIndex(current, ends[i])).toBe(index < 0 ? 0 : index);
        }
        previous = current;
    }
});

it('keeps sequential scans bounded and adapts to repeated cross-region seeks', () => {
    const sizes = Array.from({ length: 300000 }, (_, i) => 30 + i % 3);
    const axis = createVirtualAxisMetrics(sizes);
    for (let b = 0; b < 100; b++) getVirtualItemStart(axis, b * 512 + 1);
    expect(axis.blocks!.cache.size).toBeLessThan(17);
    for (let b = 0; b < 100; b++) getVirtualItemStart(axis, (b * 139 % 580) * 512 + 1);
    expect(axis.blocks!.cache.size).toBeGreaterThan(32);
});

it('skips speculative work for cheap jumps and learns from expensive worker round trips', () => {
    const sizes = Array.from({ length: 400000 }, (_, i) => 30 + i % 3);
    let clock = 0;
    let cost = 0.002;
    let requests = 0;
    const service = {
        cancel() {},
        now: () => clock += cost,
        request(_sizes: number[], _start: number, _base: number, done: (ends: Float64Array) => void) {
            requests++;
            clock += 150;
            done(new Float64Array(0));
        },
    };
    const axis = createVirtualAxisMetrics(sizes, undefined, service);
    function burst(region: number) {
        for (let b = 0; b < 24; b++) getVirtualItemStart(axis, region * 65536 + b * 2048 + 1);
    }
    burst(0);
    expect(requests).toBe(0);
    cost = 1;
    burst(1);
    expect(requests).toBe(1);
    clock += 3000;
    burst(2);
    expect(requests).toBe(1);
});

it('ignores hot-cache reads, isolated pauses and slowly spaced jumps', () => {
    const sizes = Array.from({ length: 300000 }, (_, i) => 30 + i % 3);
    for (const scenario of ['cached', 'pause', 'slow']) {
        let clock = 0;
        let cost = 1;
        let requests = 0;
        const axis = createVirtualAxisMetrics(sizes, undefined, {
            now: () => clock += cost,
            cancel() {},
            request() { requests++; },
        });
        for (let b = 0; b < 24; b++) {
            if (scenario === 'pause') cost = b === 5 ? 90 : 0.005;
            if (scenario === 'slow') clock += 90;
            const index = b * 2048 + 1;
            getVirtualItemStart(axis, index);
            if (scenario === 'cached') for (let i = 0; i < 20; i++) getVirtualItemStart(axis, index);
        }
        expect(requests).toBe(0);
    }
});

it('uses frame pressure as a margin and prevents immediate restarts', () => {
    const sizes = Array.from({ length: 300000 }, (_, i) => 30 + i % 3);
    for (const interval of [16, 33]) {
        let clock = 0;
        let requests = 0;
        const axis = createVirtualAxisMetrics(sizes, undefined, {
            now: () => ++clock,
            frameInterval: () => interval,
            cancel() {},
            request(_sizes, _start, _base, done) { requests++; done(new Float64Array(0)); },
        });
        for (let i = 0; i < 11; i++) getVirtualItemStart(axis, i * 2048 + 1);
        expect(requests).toBe(interval === 16 ? 0 : 1);
        for (let i = 0; i < 24; i++) getVirtualItemStart(axis, 65537 + i * 2048);
        expect(requests).toBe(1);
    }
});

it('bounds worker reads ahead of sustained expensive seeks in either direction', () => {
    for (const step of [4, -4]) {
        const sizes = Array.from({ length: 65536 }, (_, i) => i % 2 ? 10.25 : 10);
        let clock = 0;
        const requests: number[][] = [];
        const axis = createVirtualAxisMetrics(sizes, undefined, {
            now: () => ++clock,
            cancel() {},
            request(_values, start, base, _done, count = sizes.length) {
                requests.push([start, count, base]);
            },
        });
        const first = step > 0 ? 0 : 127;
        for (let i = 0; i < 20; i++) getVirtualItemStart(axis, (first + i * step) * 512 + 1);
        expect(requests.length).toBe(1);
        const [start, count, base] = requests[0];
        expect(count).toBeGreaterThan(0);
        expect(count).toBeLessThanOrEqual(32 * 512);
        expect(base).toBe(start * 10.125);
        if (step > 0) expect(start).toBeGreaterThan(32 * 512);
        else expect(start + count).toBeLessThan(96 * 512);
    }
});
