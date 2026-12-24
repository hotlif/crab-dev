import { bind, useLayoutEffect, useRef, useState, useCell } from '@crab-dev/aot-dom';
import type { Row, SortColumn, TableIndexedRows } from '@crab-dev/rc-table';
import { createBlockCache, type BlockCache } from '../blockCache.js';
import type { ProtocolTableState, TableRemoteDataSource } from '../types.js';
import { positiveInteger } from '../util.js';
import type { UseTableDataReturn } from './useTableData.js';

interface RemoteTableDataOptions<T extends Row> extends TableRemoteDataSource<T> {
    initialState?: ProtocolTableState;
    autoRefreshInterval?: number;
    sortColumns?: SortColumn[];
    defaultSortColumns?: SortColumn[];
    onSortColumnsChange?: (columns: SortColumn[]) => void;
    onError?: (error: Error, source: 'data' | 'columns') => void;
}

export interface RemoteTableData<T extends Row> extends Omit<UseTableDataReturn<T>, 'rows' | 'page' | 'pageSize' | 'handlePageChange'> {
    indexedRows: TableIndexedRows<T>;
    blockSize: number;
    blockErrors: ReadonlyMap<number, Error>;
    retryBlock: (block: number) => void;
}

export function useRemoteTableData<T extends Row>(options: RemoteTableDataOptions<T>): RemoteTableData<T> {
    const initialState = options.initialState;
    const autoRefreshInterval = options.autoRefreshInterval;
    const [filters, setFilters] = useState(() => initialState?.filters ?? {});
    const [keyword, setKeyword] = useState(() => initialState?.keyword ?? '');
    const [innerSort, setInnerSort] = useState(() => initialState?.sortColumns ?? options.defaultSortColumns ?? []);
    const sortColumns = options.sortColumns ?? innerSort;
    const readCache = bind(() => createBlockCache<T>({
        blockSize: positiveInteger(options.dataSource.blocks.blockSize, 100),
        maxCachedBlocks: positiveInteger(options.dataSource.blocks.maxCachedBlocks, 8),
        maxConcurrentRequests: positiveInteger(options.dataSource.blocks.maxConcurrentRequests, 2),
        query: { filters: { ...filters }, keyword, sort: sortColumns.map(column => ({ ...column })) },
        request: query => options.dataSource.blocks.request(query),
        onError: error => options.onError?.(error, 'data'),
    }), () => [
        options.dataSource.blocks.blockSize, options.dataSource.blocks.maxCachedBlocks, options.dataSource.blocks.maxConcurrentRequests,
        JSON.stringify(filters, Object.keys(filters).sort()), keyword, JSON.stringify(sortColumns), options.dataSource.blocks.cacheKey,
    ]);
    const activeCache = useRef<BlockCache<T> | null>(null);
    const [snapshot, setSnapshot] = useCell(() => readCache().getSnapshot());
    useLayoutEffect(() => {
        // Own the subscription and request lifetime together. Cleanup must use
        // the cache captured at setup, even after the next query is available.
        const cache = readCache();
        activeCache.current = cache;
        const update = () => setSnapshot(cache.getSnapshot());
        const unsubscribe = cache.subscribe(update);
        update();
        cache.start();
        return () => {
            activeCache.current = null;
            unsubscribe();
            cache.stop();
        };
    }, () => [readCache()]);
    const readSnapshot = () => {
        // Subscribe even during the first render, before the layout effect owns the cache.
        const current = snapshot();
        const cache = readCache();
        return activeCache.current === cache ? current : cache.getSnapshot();
    };
    // A saved handle always refreshes the active query.
    const refresh = () => activeCache.current?.refresh()
        ?? Promise.reject(new globalThis.DOMException('The table is unmounted', 'AbortError'));

    useLayoutEffect(() => {
        if (!autoRefreshInterval || autoRefreshInterval <= 0) return;
        const timer = setInterval(() => {
            const current = readCache().getSnapshot();
            if (current.refreshing || (current.total === undefined && !current.error)) return;
            void readCache().refresh('background').catch(() => {});
        }, autoRefreshInterval);
        return () => clearInterval(timer);
    }, () => [autoRefreshInterval, readCache(), refresh]);

    return {
        get indexedRows() { return {
            count: readSnapshot().total ?? 0,
            rowHeight: options.dataSource.blocks.rowHeight,
            rows: readSnapshot().rows,
            onRangeChange: readCache().setRange,
        }; },
        get blockSize() { return positiveInteger(options.dataSource.blocks.blockSize, 100); },
        get blockErrors() { return readSnapshot().errors; },
        get retryBlock() { return readCache().retry; },
        get total() { return readSnapshot().total ?? 0; },
        get summary() { return readSnapshot().summary; },
        get dataLoading() { return readSnapshot().refreshing || (readSnapshot().total === undefined && !readSnapshot().error); },
        get dataError() { return readSnapshot().error; },
        get keyword() { return keyword; },
        get filters() { return filters; },
        get sortColumns() { return sortColumns; },
        get refresh() { return refresh; },
        get handleKeywordChange() { return setKeyword; },
        get handleFilterChange() { return setFilters; },
        handleSortChange: columns => {
            if (options.sortColumns === undefined) setInnerSort(columns);
            options.onSortColumnsChange?.(columns);
        },
    };
}
