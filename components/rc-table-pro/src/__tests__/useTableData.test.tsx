import { useTableDataSource } from '../hooks/useTableDataSource/index.js';
import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { renderHook } from "@crab-dev/wake/test/dom";
import type { Row, SortColumn } from '@crab-dev/rc-table';
import { useTableData } from '../hooks/useTableData.js';
import type { TableDataResult, TableQuery } from '../types.js';
import { flushSync } from "@crab-dev/aot-dom";

describe('TablePro request lifecycle', () => {
    it('consumes initial sorting once and keeps later default changes from replacing user state', async () => {
        const view = await renderHook(({ initial }: { initial: SortColumn[] }) => useTableData<Row>({
            defaultSortColumns: initial,
            dataSource: useTableDataSource<Row, TableQuery>(() => Promise.resolve({ rows: [], total: 0 })),
        }), { initialProps: { initial: [{ columnName: 'name', direction: 'asc' }] as SortColumn[] } });
        expect(view.result.current.sortColumns).toEqual([{ columnName: 'name', direction: 'asc' }]);
        await (() => view.result.current.handleSortChange([{ columnName: 'age', direction: 'desc' }]))(); flushSync();
        await view.rerender({ initial: [{ columnName: 'name', direction: 'desc' }] });
        expect(view.result.current.sortColumns).toEqual([{ columnName: 'age', direction: 'desc' }]);
    });

    it('adapts pagination details once while preserving the request query', async () => {
        const changed = mock.fn();
        const queries: TableQuery[] = [];
        const view = await renderHook(() => useTableData<Row>({
            pagination: { onValueChange: changed },
            dataSource: useTableDataSource<Row, TableQuery>(query => { queries.push(query); return Promise.resolve({ rows: [], total: 80 }); }),
        }));
        expect(changed).not.toHaveBeenCalled();
        await (() => view.result.current.handlePageChange(2, 20, 'page-size'))(); flushSync();
        expect(changed).toHaveBeenCalledWith(2, { pageSize: 20, reason: 'page-size' });
        expect(changed).toHaveBeenCalledTimes(1);
        expect(queries.at(-1)).toEqual(expect.objectContaining({ page: 2, pageSize: 20 }));
    });
    it('aborts superseded requests and ignores late success and failure', async () => {
        const requests: Array<{ query: TableQuery } & ReturnType<typeof Promise.withResolvers<TableDataResult<Row>>>> = [];
        const onError = mock.fn();
        const view = await renderHook(() => useTableData<Row>({
            pagination: { defaultPageSize: 20 }, onError,
            dataSource: useTableDataSource<Row, TableQuery>((query) => {
                const pending = Promise.withResolvers<TableDataResult<Row>>();
                requests.push({ query, ...pending });
                return pending.promise;
            }),
        }));
        await (() => view.result.current.handleFilterChange({ name: 'latest' }))(); flushSync();
        expect(requests[0].query.signal.aborted).toBe(true);
        expect(requests[1].query.filters).toEqual({ name: 'latest' });
        await (async () => { requests[1].resolve({ rows: [{ id: 'new', dataRef: null }], total: 1 }); })(); flushSync();
        await (async () => { requests[0].resolve({ rows: [{ id: 'old', dataRef: null }], total: 90 }); })(); flushSync();
        expect(view.result.current.rows).toEqual([{ id: 'new', dataRef: null }]);
        expect(view.result.current.total).toBe(1);
        await (() => view.result.current.handlePageChange(2, 20))(); flushSync();
        await (() => view.result.current.handlePageChange(3, 20))(); flushSync();
        await (async () => { requests[2].reject(new Error('obsolete')); })(); flushSync();
        expect(view.result.current.dataLoading).toBe(true);
        expect(view.result.current.dataError).toBeNull();
        expect(onError).not.toHaveBeenCalled();
        await view.unmount();
        expect(requests[3].query.signal.aborted).toBe(true);
        await (async () => { requests[3].reject(new Error('unmounted')); })(); flushSync();
        expect(onError).not.toHaveBeenCalled();
    });

    it('captures synchronous request failures and recovers on the next query', async () => {
        const error = new Error('sync failure');
        const onError = mock.fn();
        const view = await renderHook(() => useTableData<Row>({
            onError, dataSource: useTableDataSource<Row, TableQuery>((query) => {
                if (!query.filters.retry) throw error;
                return Promise.resolve({ rows: [{ id: 'recovered', dataRef: null }], total: 1 });
            }),
        }));
        expect(view.result.current.dataError).toBe(error);
        expect(view.result.current.dataLoading).toBe(false);
        expect(onError).toHaveBeenCalledWith(error);
        await (() => view.result.current.handleFilterChange({ retry: 'yes' }))(); flushSync();
        expect(view.result.current.dataError).toBeNull();
        expect(view.result.current.rows).toEqual([{ id: 'recovered', dataRef: null }]);
    });

    it('sends server sort, resets pagination and compares controlled sort by value', async () => {
        const queries: TableQuery[] = [];
        const view = await renderHook((props: { sort: SortColumn[] }) => useTableData<Row>({
            pagination: {}, sortMode: 'server', get sortColumns() { return props.sort; },
            dataSource: useTableDataSource<Row, TableQuery>(query => { queries.push(query); return new Promise<TableDataResult<Row>>(() => {}); }),
        }), { initialProps: { sort: [] as SortColumn[] } });
        await (() => view.result.current.handlePageChange(3, 10))(); flushSync();
        await view.rerender({ sort: [{ columnName: 'name', direction: 'asc' }] });
        expect(queries.at(-1)?.sort).toEqual([{ columnName: 'name', direction: 'asc' }]);
        expect(queries.at(-1)?.page).toBe(1);
        expect(view.result.current.page).toBe(1);
        const count = queries.length;
        await view.rerender({ sort: [{ columnName: 'name', direction: 'asc' }] });
        expect(queries.length).toBe(count);
    });

    it('loads arrays and does not reload for client sorting', async () => {
        const pending = Promise.withResolvers<Row[]>();
        const loadRows = mock.fn((_query: TableQuery) => pending.promise);
        const view = await renderHook(() => useTableData({ dataSource: useTableDataSource(loadRows) }));
        await (async () => { pending.resolve([{ id: 'legacy', dataRef: null }]); })(); flushSync();
        expect(loadRows.calls.calls[0][0].filters).toEqual({});
        await (() => view.result.current.handleSortChange([{ columnName: 'name', direction: 'desc' }]))(); flushSync();
        expect(loadRows).toHaveBeenCalledTimes(1);
        expect(view.result.current.rows).toEqual([{ id: 'legacy', dataRef: null }]);
    });
});

it('reflects inserts and replacements from the bound source without a second query', async () => {
    const view = await renderHook(() => {
        const source = useTableDataSource<Row>([]);
        const table = useTableData<Row>({ dataSource: source });
        return { table, source };
    });
    const { source, table } = view.result.current;
    await source.insert({ id: 1, dataRef: null });
    expect(table.rows).toEqual(source.data);
    expect(table.total).toBe(1);
    source.replace([]);
    expect(table.rows).toEqual([]);
    expect(table.total).toBe(0);
});

it('ends loading when a table detaches from a longer-lived source', async () => {
    const owner = await renderHook(() => useTableDataSource(async (_query: TableQuery) => new Promise<Row[]>(() => {})));
    const source = owner.result.current;
    const view = await renderHook(() => useTableData({ dataSource: source }));
    expect(source.loading).toBe(true);
    await view.unmount();
    expect(source.loading).toBe(false);
    expect(source.error).toBeNull();
    await owner.unmount();
});
