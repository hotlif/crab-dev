import { placeRow } from '../rowOrder.js';
import { createSortIndex } from '../hooks/sortIndex.js';
import { describe, expect, it } from '@crab-dev/wake/test';
import { renderHook } from "@crab-dev/wake/test/dom";
import { useColumnSort } from '../hooks/useColumnSort.js';
import type { Row } from '../types.js';

interface Item extends Row { dataRef: { amount: number } }

describe('Table sort mode', () => {
    it('reads a single sort key once per row and preserves ties', async () => {
        let reads = 0;
        const rows = Array.from({ length: 100 }, (_, id) => ({
            id, dataRef: { get amount() { reads++; return id % 3; } },
        }));
        const view = await renderHook(() => useColumnSort({
            rows, columns: [{ name: '$.amount', title: 'Amount', sortable: true }],
            sortColumns: [{ columnName: '$.amount', direction: 'desc' }],
        }));
        expect(view.result.current.sortedRows.slice(0, 3).map(row => row.id)).toEqual([2, 5, 8]);
        expect(reads).toBe(rows.length);
        expect(rows[0].id).toBe(0);
    });

    it('sorts loaded rows in client mode and preserves server ordering in server mode', async () => {
        const rows: Item[] = [{ id: 'large', dataRef: { amount: 20 } }, { id: 'small', dataRef: { amount: 1 } }];
        const view = await renderHook((props: { mode: 'client' | 'server' }) => useColumnSort({
            rows, columns: [{ name: '$.amount', title: 'Amount', sortable: true }],
            sortColumns: [{ columnName: '$.amount', direction: 'asc' }], get sortMode() { return props.mode; },
        }), { initialProps: { mode: 'client' as 'client' | 'server' } });
        expect(view.result.current.sortedRows.map(row => row.id)).toEqual(['small', 'large']);
        await view.rerender({ mode: 'server' });
        expect(view.result.current.sortedRows).toBe(rows);
        expect(view.result.current.getSortState('$.amount')?.direction).toBe('asc');
    });
});

it('extracts each multi-sort key once per immutable row', async () => {
    let reads = 0;
    const rows = Array.from({ length: 200 }, (_, id) => ({
        id, dataRef: { group: id % 2, get amount() { reads++; return id; } },
    }));
    const view = await renderHook(() => useColumnSort({
        rows, columns: [], sortColumns: [
            { columnName: '$.group', direction: 'asc' },
            { columnName: '$.amount', direction: 'desc' },
        ],
    }));
    expect(view.result.current.sortedRows[0].id).toBe(198);
    expect(reads).toBe(rows.length);
});

it('merges replacement and appended rows into stable key order', async () => {
    let reads = 0;
    const make = (id: number, amount: number) => ({ id, dataRef: { get amount() { reads++; return amount; } } });
    const rows = [make(1, 4), make(2, 1), make(3, 2)];
    const view = await renderHook((props: { items: Item[] }) => useColumnSort({
        get rows() { return props.items; }, columns: [], sortColumns: [{ columnName: '$.amount', direction: 'asc' }],
    }), { initialProps: { items: rows } });
    expect(view.result.current.sortedRows.map(row => row.id)).toEqual([2, 3, 1]);
    await view.rerender({ items: [make(1, 1), rows[1], rows[2], make(4, 0)] });
    expect(view.result.current.sortedRows.map(row => row.id)).toEqual([4, 1, 2, 3]);
    expect(reads).toBe(5);
});


it('places controlled rows at a gap without mutating the input', () => {
    const rows = [{ id: 1 }, { id: 2 }];
    const inserted = placeRow(rows, { id: 3 }, { index: 1 });
    expect(placeRow(inserted, rows[0], { afterId: 3 }).map(r => r.id)).toEqual([3, 1, 2]);
    expect(rows.map(r => r.id)).toEqual([1, 2]);
    expect(() => placeRow(rows, { id: 3 }, { index: -1 })).toThrow();
});


it('compares repeated text by locale rank, preserving equivalent strings and numeric order', () => {
    const labels = ['File10', 'file2', 'File2', 'File1'];
    const rows = Array.from({ length: 5000 }, (_, id) => ({ id, dataRef: { label: labels[id % 4] } }));
    const locale = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
    let comparisons = 0;
    const counting = {
        compare(a: string, b: string) { comparisons++; return locale.compare(a, b); },
        resolvedOptions: () => locale.resolvedOptions(),
    };
    const engine = createSortIndex<typeof rows[number]>();
    const actual = engine.sort(rows, [{ columnName: 'label', direction: 'asc' }], counting, () => undefined);
    if (!Array.isArray(actual)) throw new Error('Expected synchronous sorting');
    expect(actual[0].id).toBe(3);
    expect(actual.slice(1250, 1254).map(r => r.id)).toEqual([1, 2, 5, 6]);
    expect(comparisons).toBeLessThan(rows.length);
});
