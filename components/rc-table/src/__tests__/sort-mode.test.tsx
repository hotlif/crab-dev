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
