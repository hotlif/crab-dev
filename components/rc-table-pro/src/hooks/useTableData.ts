import { tableBinding } from './useTableDataSource/types.js';
import { useState, useEffect, useLayoutEffect, useRef } from "@crab-dev/aot-dom";
import type { Row, SortColumn } from "@crab-dev/rc-table";
import type { TablePagedDataSource, TableDataResult, ProtocolTableState } from "../types.js";
import type { PaginationChangeDetails } from '@crab-dev/rc-pagination';
import { positiveInteger } from '../util.js';

export type UseTableDataOptions<T extends Row> = TablePagedDataSource<T> & {
    initialState?: ProtocolTableState;
    autoRefreshInterval?: number;
    onError?: (error: Error) => void;
    sortMode?: 'client' | 'server' | 'worker';
    sortColumns?: SortColumn[];
    defaultSortColumns?: SortColumn[];
    onSortColumnsChange?: (columns: SortColumn[]) => void;
};

export interface UseTableDataReturn<T extends Row> {
    rows: T[];
    total: number;
    page: number;
    pageSize: number;
    filters: Record<string, string>;
    sortColumns: SortColumn[];
    dataLoading: boolean;
    dataError: Error | null;
    refresh: () => Promise<void>;
    handlePageChange: (page: number, pageSize: number, reason?: PaginationChangeDetails['reason'], event?: PaginationChangeDetails['event']) => void;
    handleFilterChange: (filters: Record<string, string>) => void;
    handleSortChange: (columns: SortColumn[]) => void;
    keyword: string;
    handleKeywordChange: (keyword: string) => void;
    summary: TableDataResult<T>['summary'];
}

export function useTableData<T extends Row>(options: UseTableDataOptions<T>): UseTableDataReturn<T> {
    const pagination = options.pagination;
    const autoRefreshInterval = options.autoRefreshInterval;
    const initial = options.initialState;
    const [keyword, setKeyword] = useState(options.searchMode === 'server' ? initial?.keyword ?? '' : '');
    const [page, setPage] = useState(pagination ? positiveInteger(initial?.page, 1) : 1);
    const [pageSize, setPageSize] = useState(pagination ? positiveInteger(initial?.pageSize, pagination.defaultPageSize ?? 10) : 10);
    const [filters, setFilters] = useState<Record<string, string>>(initial?.filters ?? {});
    const [innerSort, setInnerSort] = useState<SortColumn[]>(initial?.sortColumns ?? options.defaultSortColumns ?? []);
    const sortColumns = options.sortColumns ?? innerSort;
    // latest-ref 例外：稳定命令读取最近提交的配置，避免同一数据源重复加载。
    const latest = useRef({ options, sortColumns });
    useLayoutEffect(() => { latest.current = { options, sortColumns }; });
    // 可变实例状态：请求取消和当前查询参数在事件之间同步，避免快速连续交互读到旧状态。
    const activeRequest = useRef<AbortController | null>(null);
    const params = useRef({ page, pageSize, filters, keyword });
    const mounted = useRef(false);

    // 稳定引用供 effect 和调用者依赖；latest-ref 避免绑定某次渲染的请求函数。
    const loadData = (nextPage: number, nextPageSize: number, nextFilters: Record<string, string>, nextKeyword = params.current.keyword, background = false): Promise<void> => {
        if (!mounted.current) return Promise.reject(new globalThis.DOMException('TablePro is unmounted', 'AbortError'));
        activeRequest.current?.abort();
        const controller = new AbortController();
        activeRequest.current = controller;
        params.current = { page: nextPage, pageSize: nextPageSize, filters: nextFilters, keyword: nextKeyword };
        const { options: current, sortColumns: sort } = latest.current;
        // 取消必须立即结束公开 Promise，即使查询函数忽略 signal。
        return new Promise<void>((resolve, reject) => {
            const cleanup = () => {
                controller.signal.removeEventListener('abort', onAbort);
                if (activeRequest.current === controller) activeRequest.current = null;
            };
            const onAbort = () => { cleanup(); reject(controller.signal.reason); };
            controller.signal.addEventListener('abort', onAbort, { once: true });
            const succeed = () => {
                cleanup();
                resolve();
            };
            const fail = (reason: unknown) => {
                if (controller.signal.aborted || !mounted.current) return;
                const error = reason instanceof Error ? reason : new Error(String(reason));
                cleanup();
                reject(error);
                if (error.name !== 'AbortError') latest.current.options.onError?.(error);
            };
            void current.dataSource[tableBinding].load({
                controller, background,
                params: {
                    page: nextPage, pageSize: nextPageSize, filters: { ...nextFilters },
                    ...(current.searchMode === 'server' ? { keyword: nextKeyword } : {}),
                    sort: current.sortMode === 'server' ? sort.map(column => ({ ...column })) : [],
                    signal: controller.signal,
                },
                correctPage: current.pagination ? page => {
                    params.current.page = page;
                    setPage(page);
                } : undefined,
            }).then(succeed, fail);
        });
    };

    useLayoutEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; activeRequest.current?.abort(); };
    }, []);

    // 稳定公开命令：读取同步查询快照，不捕获某次渲染的页码或筛选。
    const refresh = () => {
        const current = params.current;
        return loadData(current.page, current.pageSize, current.filters);
    };

    // 排序按值比较；父组件重建相同数组不会重复拉取。客户端排序无需请求。
    const queryMode = () => JSON.stringify([options.sortMode === 'server' ? sortColumns : null, options.sortMode ?? 'client', options.searchMode]);
    const previousMode = useRef(queryMode());
    useLayoutEffect(() => {
        const current = params.current;
        const nextPage = previousMode.current === queryMode() ? current.page : 1;
        previousMode.current = queryMode();
        setPage(nextPage);
        void loadData(nextPage, current.pageSize, current.filters).catch(() => {});
    }, () => [loadData, queryMode(), options.dataSource]);

    useEffect(() => {
        if (!autoRefreshInterval || autoRefreshInterval <= 0) return;
        const timer = setInterval(() => {
            const { dataSource } = latest.current.options;
            if (!dataSource.query || activeRequest.current || dataSource.loading || dataSource[tableBinding].moving) return;
            const { page, pageSize, filters, keyword } = params.current;
            void loadData(page, pageSize, filters, keyword, true).catch(() => {});
        }, autoRefreshInterval);
        return () => clearInterval(timer);
    });

    const handlePageChange = (nextPage: number, nextPageSize: number, reason: PaginationChangeDetails['reason'] = 'page', event?: PaginationChangeDetails['event']) => {
        setPage(nextPage);
        setPageSize(nextPageSize);
        void loadData(nextPage, nextPageSize, params.current.filters).catch(() => {});
        if (pagination) pagination.onValueChange?.(nextPage, { pageSize: nextPageSize, reason, ...(event ? { event } : {}) });
    };
    const handleFilterChange = (nextFilters: Record<string, string>) => {
        setFilters(nextFilters);
        setPage(1);
        void loadData(1, params.current.pageSize, nextFilters).catch(() => {});
    };
    const handleSortChange = (columns: SortColumn[]) => {
        if (options.sortColumns === undefined) setInnerSort(columns);
        options.onSortColumnsChange?.(columns);
    };
    return {
        get rows() { return options.dataSource[tableBinding].rows; }, get total() { return options.dataSource.total; }, get page() { return page; }, get pageSize() { return pageSize; }, get filters() { return filters; }, get sortColumns() { return sortColumns; }, get dataLoading() { return options.dataSource.loading; }, get dataError() { return options.dataSource.error; }, get refresh() { return refresh; },
        get handlePageChange() { return handlePageChange; }, get handleFilterChange() { return handleFilterChange; }, get handleSortChange() { return handleSortChange; }, get keyword() { return keyword; }, get summary() { return options.dataSource[tableBinding].summary; },
        handleKeywordChange: next => {
            setKeyword(next);
            setPage(1);
            void loadData(1, params.current.pageSize, params.current.filters, next).catch(() => {});
        },
    };
}
