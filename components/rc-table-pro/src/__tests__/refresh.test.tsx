import { useTableDataSource } from '../hooks/useTableDataSource/index.js';
import { clock, describe, expect, it, mock } from '@crab-dev/wake/test';
import { renderHook, waitFor } from "@crab-dev/wake/test/dom";
import type { Row } from '@crab-dev/rc-table';
import { useRemoteTableData } from '../hooks/useRemoteTableData.js';
import { useTableData } from '../hooks/useTableData.js';
import type { TableBlockQuery, TableDataResult, TableQuery } from '../types.js';
import { flushSync } from "@crab-dev/aot-dom";

describe('TablePro refresh command', () => {
    it('uses the latest loader and preserves the current query without reloading on function identity changes', async () => {
        const queries: TableQuery[] = [];
        const initialRows: Row[] = [{ id: 'old', dataRef: null }];
        const pending = Promise.withResolvers<TableDataResult<Row>>();
        const view = await renderHook((props: { revision: number }) => useTableData<Row>({
            pagination: {}, sortMode: 'server',
            defaultSortColumns: [{ columnName: 'name', direction: 'asc' }],
            dataSource: useTableDataSource<Row, TableQuery>(query => {
                queries.push(query);
                return props.revision === 0 ? Promise.resolve({ rows: initialRows, total: 100 }) : pending.promise;
            }),
        }), { initialProps: { revision: 0 } });
        const refresh = view.result.current.refresh;
        await (() => view.result.current.handleFilterChange({ name: 'Alice' }))(); flushSync();
        await (() => view.result.current.handleSortChange([{ columnName: 'age', direction: 'desc' }]))(); flushSync();
        await (() => view.result.current.handlePageChange(3, 20))(); flushSync();
        const count = queries.length;
        await view.rerender({ revision: 1 });
        expect(queries.length).toBe(count);
        expect(view.result.current.refresh).toBe(refresh);
        let completion!: Promise<void>;
        let completed = false;
        await (() => { completion = refresh().then(() => { completed = true; }); })(); flushSync();
        expect(queries.at(-1)).toEqual(expect.objectContaining({
            page: 3, pageSize: 20, filters: { name: 'Alice' }, sort: [{ columnName: 'age', direction: 'desc' }],
        }));
        expect(completed).toBe(false);
        expect(view.result.current.rows).toEqual(initialRows);
        expect(view.result.current.dataLoading).toBe(true);
        await (async () => {
            pending.resolve({ rows: [{ id: 'new', dataRef: null }], total: 100 });
            await completion;
        })(); flushSync();
        expect(completed).toBe(true);
        expect(view.result.current.page).toBe(3);
        expect(view.result.current.rows[0].id).toBe('new');
        expect(view.result.current.dataLoading).toBe(false);
    });

    it.each([11, 0])('waits for the corrected page after the total shrinks to %s', async (total) => {
        const queries: TableQuery[] = [];
        const corrected = Promise.withResolvers<TableDataResult<Row>>();
        let shrinking = false;
        const view = await renderHook(() => useTableData<Row>({
            pagination: {}, dataSource: useTableDataSource<Row, TableQuery>(query => {
                queries.push(query);
                if (!shrinking) return Promise.resolve({ rows: [{ id: 'old', dataRef: null }], total: 30 });
                return query.page === 3 ? Promise.resolve({ rows: [], total }) : corrected.promise;
            }),
        }));
        await (() => view.result.current.handlePageChange(3, 10))(); flushSync();
        shrinking = true;
        let completion!: Promise<void>;
        let completed = false;
        await (() => { completion = view.result.current.refresh().then(() => { completed = true; }); })(); flushSync();
        expect(view.result.current.page).toBe(total === 0 ? 1 : 2);
        expect(queries.at(-1)?.signal).toBe(queries.at(-2)?.signal);
        expect(view.result.current.rows[0].id).toBe('old');
        expect(view.result.current.dataLoading).toBe(true);
        expect(completed).toBe(false);
        await (async () => { corrected.resolve({ rows: [], total }); await completion; })(); flushSync();
        expect(completed).toBe(true);
        expect(view.result.current.total).toBe(total);
        expect(view.result.current.rows).toEqual([]);
    });

    it.each(['sync', 'async'] as const)('rejects a %s failure, reports it once, and recovers', async (kind) => {
        const error = new Error('Refresh failed');
        const onError = mock.fn();
        let failing = false;
        const view = await renderHook(() => useTableData<Row>({
            onError, dataSource: useTableDataSource<Row, TableQuery>(() => {
                if (failing) {
                    if (kind === 'sync') throw error;
                    return Promise.reject(error);
                }
                return Promise.resolve({ rows: [{ id: 'retained', dataRef: null }], total: 1 });
            }),
        }));
        failing = true;
        let rejected: unknown;
        await (async () => { rejected = await view.result.current.refresh().catch(reason => reason); })(); flushSync();
        expect(rejected).toBe(error);
        expect(onError).toHaveBeenCalledTimes(1);
        expect(view.result.current.dataError).toBe(error);
        expect(view.result.current.rows[0].id).toBe('retained');
        expect(view.result.current.dataLoading).toBe(false);
        failing = false;
        await (() => view.result.current.refresh())(); flushSync();
        expect(view.result.current.dataError).toBeNull();
    });

    it.each(['refresh', 'query', 'unmount'] as const)('promptly rejects when replaced by %s even if the loader ignores cancellation', async (replacement) => {
        const requests: Array<ReturnType<typeof Promise.withResolvers<TableDataResult<Row>>>> = [];
        const onError = mock.fn();
        const view = await renderHook(() => useTableData<Row>({
            onError, dataSource: useTableDataSource<Row, TableQuery>(() => {
                const pending = Promise.withResolvers<TableDataResult<Row>>();
                requests.push(pending);
                return pending.promise;
            }),
        }));
        const refresh = view.result.current.refresh;
        let cancelled!: Promise<unknown>;
        await (() => { cancelled = refresh().catch(reason => reason); })(); flushSync();
        let next: Promise<unknown> | undefined;
        if (replacement === 'unmount') await view.unmount();
        else await flushSync(() => {
            if (replacement === 'refresh') next = refresh().catch(reason => reason);
            else view.result.current.handleFilterChange({ name: 'new' });
        });
        expect(await cancelled).toEqual(expect.objectContaining({ name: 'AbortError' }));
        if (replacement !== 'unmount') {
            expect(view.result.current.dataLoading).toBe(true);
            await (async () => {
                requests.at(-1)!.resolve({ rows: [{ id: 'latest', dataRef: null }], total: 1 });
                await next;
            })(); flushSync();
            await (async () => { requests[1].resolve({ rows: [{ id: 'stale', dataRef: null }], total: 1 }); })(); flushSync();
            expect(view.result.current.rows[0].id).toBe('latest');
        } else {
            expect(await refresh().catch(reason => reason)).toEqual(expect.objectContaining({ name: 'AbortError' }));
        }
        expect(onError).not.toHaveBeenCalled();
    });

    it.each([false, true])('refreshes the current filters with pagination=%s', async (paginated) => {
        const calls: TableQuery[] = [];
        const view = await renderHook(() => useTableData<Row>({
            pagination: paginated ? {} : false,
            dataSource: useTableDataSource(async (query: TableQuery) => {
                calls.push(query);
                return { rows: [], total: 100 };
            }),
        }));
        await (() => view.result.current.handleFilterChange({ name: 'Alice' }))(); flushSync();
        if (paginated) {
            view.result.current.handlePageChange(2, 20);
            flushSync();
        }
        await (() => view.result.current.refresh())(); flushSync();
        expect(calls.at(-1)).toEqual(expect.objectContaining({ page: paginated ? 2 : 1, filters: { name: 'Alice' } }));
    });

    it('auto-refreshes the current query through the same request lifecycle', async () => {
        await clock.fake();
        try {
            const queries: TableQuery[] = [];
            const view = await renderHook(() => useTableData<Row>({
                autoRefreshInterval: 1000, pagination: {},
                dataSource: useTableDataSource<Row, TableQuery>(async query => { queries.push(query); return { rows: [], total: 100 }; }),
            }));
            await (() => view.result.current.handleFilterChange({ status: 'open' }))(); flushSync();
            await (() => view.result.current.handlePageChange(2, 20))(); flushSync();
            const count = queries.length;
            await (async () => { await clock.advanceBy(1000); })(); flushSync();
            expect(queries.length).toBe(count + 1);
            expect(queries.at(-1)).toEqual(expect.objectContaining({ page: 2, pageSize: 20, filters: { status: 'open' } }));
            await view.unmount();
        } finally {
            await clock.restore();
        }
    });
});

it('switches remote snapshots when a query changes and releases obsolete requests', async () => {
    const queries: TableBlockQuery[] = [];
    const work = Array.from({ length: 3 }, () => Promise.withResolvers<TableDataResult<Row>>());
    const view = await renderHook(() => useRemoteTableData<Row>({
        dataSource: useTableDataSource({ blocks: { rowHeight: 40, request(query) {
            queries.push(query);
            return work[queries.length - 1].promise;
        } } }),
    }));
    expect(queries).toHaveLength(1);
    flushSync(() => view.result.current.handleFilterChange({ region: 'west' }));
    await waitFor(() => expect(queries).toHaveLength(2));
    expect(queries[0].signal.aborted).toBe(true);
    expect(queries[1].filters).toEqual({ region: 'west' });
    flushSync(() => view.result.current.handleSortChange([{ columnName: 'name', direction: 'asc' }]));
    await waitFor(() => expect(queries).toHaveLength(3));
    expect(queries[1].signal.aborted).toBe(true);
    expect(queries[2].sort).toEqual([{ columnName: 'name', direction: 'asc' }]);
    work[2].resolve({ rows: [{ id: 'current', dataRef: null }], total: 1 });
    await work[2].promise;
    flushSync();
    await waitFor(() => expect(view.result.current.indexedRows.rows.get(0)?.id).toBe('current'));
    for (const previous of work.slice(0, 2)) previous.resolve({ rows: [], total: 0 });
    await Promise.all(work.map(item => item.promise));
    flushSync();
    expect(view.result.current.total).toBe(1);
    await view.unmount();
});

it('polls silently without interrupting initial, slow or manual requests', async () => {
    await clock.fake({ exclude: ['microtask'] });
    try {
        const pending: ReturnType<typeof Promise.withResolvers<Row[]>>[] = [];
        const view = await renderHook(() => {
            const source = useTableDataSource((_params: TableQuery) => {
                const work = Promise.withResolvers<Row[]>();
                pending.push(work);
                return work.promise;
            });
            return useTableData({ dataSource: source, autoRefreshInterval: 100 });
        });
        const table = view.result.current;
        expect(table.dataLoading).toBe(true);
        await clock.advanceBy(100);
        expect(pending).toHaveLength(1);
        const rows = () => [{ id: 1, dataRef: { cpu: 20 } }, { id: 2, dataRef: { cpu: 40 } }];
        pending[0].resolve(rows());
        await pending[0].promise;
        await Promise.resolve();
        await clock.advanceBy(100);
        const first = table.rows;
        expect(pending).toHaveLength(2);
        expect(table.dataLoading).toBe(false);
        await clock.advanceBy(200);
        expect(pending).toHaveLength(2);
        expect(table.rows).toBe(first);
        pending[1].resolve(rows());
        await pending[1].promise;
        await Promise.resolve();
        await clock.advanceBy(100);
        expect(table.rows).toBe(first);
        pending[2].resolve([rows()[0], { id: 2, dataRef: { cpu: 44 } }]);
        await pending[2].promise;
        await Promise.resolve();
        await clock.advanceBy(1);
        expect(table.rows[0]).toBe(first[0]);
        expect(table.rows[1].dataRef).toEqual({ cpu: 44 });
        const manual = table.refresh();
        expect(table.dataLoading).toBe(true);
        await clock.advanceBy(100);
        expect(pending).toHaveLength(4);
        pending[3].resolve(rows());
        await manual;
        await view.unmount();
    } finally {
        await clock.restore();
    }
});

it('does not let a stale poll undo a move or poll while the save is pending', async () => {
    await clock.fake({ exclude: ['microtask'] });
    try {
        const rows = [{ id: 1, dataRef: {} }, { id: 2, dataRef: {} }];
        const stale = Promise.withResolvers<typeof rows>();
        const save = Promise.withResolvers<void>();
        let calls = 0;
        const view = await renderHook(() => {
            const source = useTableDataSource({
                query: async () => ++calls === 1 ? rows : stale.promise,
                move: async () => save.promise,
            });
            const table = useTableData({ dataSource: source, autoRefreshInterval: 100 });
            return { source, table };
        });
        const { source, table } = view.result.current;
        await clock.advanceBy(101);
        expect(calls).toBe(2);
        const pending = source.move(2, { beforeId: 1 });
        stale.resolve(rows);
        await clock.advanceBy(200);
        expect(table.rows[0].id).toBe(2);
        expect(calls).toBe(2);
        save.resolve();
        await pending;
        await view.unmount();
    } finally {
        await clock.restore();
    }
});
