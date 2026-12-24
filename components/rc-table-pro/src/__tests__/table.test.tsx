import { useTableDataSource } from '../hooks/useTableDataSource/index.js';
import { renderHook, beforeAll, describe, it, expect, mock, render, renderComponent, waitFor, fireEvent, screen } from "@crab-dev/wake/test/dom";

import type { ProtocolColumnType, ProtocolTableState, ResultSelection, TableQuery, TableProHandle } from "../types.js";
import type { Row, RowSelection } from "@crab-dev/rc-table";
import type { PaginationChangeHandler } from '@crab-dev/rc-pagination';
import { applyInitialState, buildCurrentState } from '../columnUtils.js';
import { useState } from "@crab-dev/aot-dom";
import { type Mountable } from "@crab-dev/aot-dom";
import LineEdit from '@crab-dev/rc-line-edit';
import ConfigProvider, { localeMessages } from '@crab-dev/rc-config-provider';
import { flushSync } from "@crab-dev/aot-dom";

async function renderTable(element: Mountable) {
    let view!: Awaited<ReturnType<typeof render>>;
    // 等待加载 Promise 和随后的表格派生 effect 在同一 act 中完成。
    await (async () => { view = await render(element); })(); flushSync();
    return view;
}
async function enterText(input: HTMLInputElement, value: string) {
    input.value = value;
    await fireEvent.input(input);
}
let TablePro: (typeof import("../table.js"))["default"];
beforeAll(async () => {
    const tableModule = await mock.import<typeof import("../table.js")>("../table.js");
    TablePro = tableModule.default;
});

// jsdom 中未实现 ResizeObserver，AutoSizer 依赖它，补一个最小 stub
if (typeof (globalThis as {
    ResizeObserver?: unknown;
}).ResizeObserver === "undefined") {
    (globalThis as unknown as Record<string, unknown>).ResizeObserver = class {
        observe() { }
        unobserve() { }
        disconnect() { }
    };
}
/* ─── fixtures ─── */
const COLUMNS: ProtocolColumnType[] = [
    { name: "$.name", title: "Name", dataType: "text", width: 100 },
    { name: "$.age", title: "Age", dataType: "number", width: 80 },
];
interface PersonRow extends Row {
    dataRef: {
        name: string;
        age: number;
    };
}
const ROWS: PersonRow[] = [
    { id: "1", dataRef: { name: "Alice", age: 30 } },
    { id: "2", dataRef: { name: "Bob", age: 25 } },
];
/* ─── tests ─── */
type FetchColumnsFn = () => Promise<ProtocolColumnType[]>;
type FetchDataFn = (query: TableQuery) => Promise<PersonRow[]>;
type PaginatedFetchFn = (query: TableQuery) => Promise<{
    rows: PersonRow[];
    total: number;
}>;

function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (reason: Error) => void;
    const promise = new Promise<T>((resolvePromise, rejectPromise) => {
        resolve = resolvePromise;
        reject = rejectPromise;
    });
    return { promise, resolve, reject };
}

describe("TablePro", () => {
    it("inherits smooth scrolling from Table and forwards the opt-out", async () => {
        const loadColumns = async () => COLUMNS;
        const loadRows = async () => Array.from({ length: 50 }, (_, id) => ({ ...ROWS[0], id }));
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const view = await renderComponent(TablePro<PersonRow>, { columns: loadColumns, dataSource });
        await waitFor(() => expect(screen.queryByTestId("protocol-table-loading")).toBeNull());
        const viewport = screen.getByRole("grid").firstElementChild!.firstElementChild as HTMLElement;
        const frames: FrameRequestCallback[] = [];
        const animation = mock.spyOn(globalThis, "requestAnimationFrame").implement(callback => frames.push(callback));
        const time = mock.spyOn(performance, "now").implement(() => 0);
        const wheel = () => fireEvent(viewport, new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true }));
        const frame = (ms: number) => flushSync(() => { frames.splice(0).forEach(callback => callback(ms)); });
        try {
            await wheel();
            await frame(70);
            expect(viewport.scrollTop).toBeGreaterThan(0);
            expect(viewport.scrollTop).toBeLessThan(120);
            await frame(140);
            expect(viewport.scrollTop).toBe(120);
            await view.updateProps({ columns: loadColumns, dataSource, smoothWheel: false });
            await wheel();
            await frame(16);
            expect(viewport.scrollTop).toBe(240);
        } finally {
            time.restore();
            animation.restore();
            await view.unmount();
        }
    });

    it('round-trips an unpinned column through JSON and preserves legacy partial overrides', () => {
        const original = [{ ...COLUMNS[0], fixed: 'left' as const }, COLUMNS[1]];
        const saved = buildCurrentState([COLUMNS[1], COLUMNS[0]], {});
        const restored = applyInitialState(original, JSON.parse(JSON.stringify(saved)) as ProtocolTableState);
        expect(restored.map(col => [col.name, col.fixed])).toEqual([['$.age', undefined], ['$.name', undefined]]);
        const legacy = applyInitialState(original, { columnProps: { '$.name': { width: 210 } } });
        expect(legacy[0]).toEqual(expect.objectContaining({ fixed: 'left', width: 210 }));
    });
    it('restores the first request, snapshots query changes, and forwards row actions', async () => {
        const queries: TableQuery[] = [];
        const views: ProtocolTableState[] = [];
        const single = mock.fn();
        const double = mock.fn();
        const sort = [{ columnName: '$.age', direction: 'desc' as const }];
        const dataSource = (await renderHook(() => useTableDataSource(async (query: TableQuery) => { queries.push(query); return { rows: ROWS, total: 90 }; }))).result.current;
        const view = await renderTable(<TablePro<PersonRow> columns={async () => COLUMNS} sortMode="server"
            dataSource={dataSource}
            pagination={{}} searchMode="server" showSearchBar onStateChange={state => views.push(state)}
            initialState={{ columnProps: {}, filters: { '$.name': 'a' }, page: 3, pageSize: 20, sortColumns: sort, keyword: 'one' }}
            onRowClick={single} onRowDoubleClick={double} />);
        expect(queries).toHaveLength(1);
        expect(queries[0]).toEqual(expect.objectContaining({ page: 3, pageSize: 20, sort, keyword: 'one', filters: { '$.name': 'a' } }));
        const cell = view.container.querySelector('[data-row-index="0"] [data-col-index]')!;
        await fireEvent.click(cell);
        await fireEvent(cell, new MouseEvent('dblclick', { bubbles: true }));
        expect(single.calls.calls[0]?.[0]).toEqual(ROWS[0]);
        expect(double.calls.calls[0]?.[0]).toEqual(ROWS[0]);
        await enterText(screen.getByRole('textbox', { name: '搜索全部记录' }) as HTMLInputElement, 'two');
        expect(queries.at(-1)).toEqual(expect.objectContaining({ page: 1, keyword: 'two' }));
        expect(views.at(-1)).toEqual(expect.objectContaining({ page: 1, pageSize: 20, sortColumns: sort, keyword: 'two' }));
    });

    it('selects matching results with cross-page exclusions and exports the server query', async () => {
        const exported = mock.fn();
        let selection: ResultSelection = { mode: 'ids', ids: new Set() };
        // DOM has no layout viewport. Pin the summary column so virtualization keeps it mounted.
        const loadColumns = async () => COLUMNS.map(col => col.name === '$.age' ? { ...col, fixed: 'right' as const } : col);
        function App() {
            const [value, setValue] = useState<ResultSelection>(selection);
            const dataSource = useTableDataSource(async (query: TableQuery) => ({ rows: [ROWS[query.page - 1]], total: 20, summary: { '$.age': 'All ages: 55' } }));
            return <TablePro<PersonRow> columns={loadColumns} pagination={{}} searchMode="server" showSearchBar showSummary
                dataSource={dataSource}
                resultSelection={{ value, onValueChange: next => { selection = next; setValue(next); } }} onExportAll={exported} />;
        }
        await renderTable(<App />);
        expect(screen.getByText('All ages: 55')).toBeTruthy();
        await fireEvent.click(screen.getByRole('button', { name: '选择全部匹配记录' }));
        await fireEvent.click(screen.getByRole('button', { name: '页码 2' }));
        const box = screen.getByRole('checkbox', { name: '选择行' }) as HTMLInputElement;
        expect(box.checked).toBe(true);
        await fireEvent.click(box);
        expect(selection).toEqual({ mode: 'all', scope: { filters: {}, keyword: '' }, excludedIds: new Set(['2']) });
        await enterText(screen.getByRole('textbox', { name: '搜索全部记录' }) as HTMLInputElement, 'Alice');
        expect(selection).toEqual({ mode: 'ids', ids: new Set() });
        await fireEvent.click(screen.getByRole('button', { name: '导出全部匹配记录' }));
        expect(exported.calls.calls[0]?.[0]).toEqual(expect.objectContaining({ filters: {}, keyword: 'Alice', sort: [] }));
    });
    it('exposes refresh through a stable ref, retains search and selection, and clears the ref on unmount', async () => {
        const ref = ({ current: null as TableProHandle | null });
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const request = mock.fn(async () => ({ rows: ROWS.map(row => ({ ...row })), total: 80 }));
        const onError = mock.fn();
        const dataSource = (await renderHook(() => useTableDataSource(request))).result.current;
        const view = await renderTable(<><TablePro<PersonRow> ref={ref} columns={loadColumns} dataSource={dataSource}
            onError={onError} pagination={{}} showSearchBar rowSelection={{ type: 'checkbox' }} style={{ width: '700px', height: '400px' }} /></>);
        const handle = ref.current!;
        expect(typeof handle.refresh).toBe('function');
        const search = screen.getByRole('textbox', { name: '搜索表格' }) as HTMLInputElement;
        await enterText(search, 'Alice');
        await (async () => { await fireEvent.click(screen.getAllByRole('checkbox', { name: localeMessages['zh-CN'].table.selectRow })[0]); })(); flushSync();
        await (async () => { await fireEvent.click(screen.getByRole('button', { name: '页码 2' })); })(); flushSync();
        const columnCount = loadColumns.calls.calls.length;
        const requestCount = request.calls.calls.length;
        await (() => handle.refresh())(); flushSync();
        expect(request).toHaveBeenCalledTimes(requestCount + 1);
        expect(loadColumns).toHaveBeenCalledTimes(columnCount);
        expect(ref.current).toBe(handle);
        expect(screen.getByRole('textbox', { name: '搜索表格' })).toBe(search);
        expect(search.value).toBe('Alice');
        expect((screen.getAllByRole('checkbox', { name: localeMessages['zh-CN'].table.selectRow })[0] as HTMLInputElement).checked).toBe(true);
        expect(view.container.querySelector('[aria-current="page"]')?.textContent).toBe('2');
        expect(onError).not.toHaveBeenCalled();
        await view.unmount();
        expect(ref.current).toBeNull();
    });
    it.each(['top', 'bottom', 'both'] as const)('keeps search available with %s pagination', async (position) => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<PaginatedFetchFn>().resolve({ rows: ROWS, total: ROWS.length });
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const children = <TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} showSearchBar pagination={{ position }} style={{ width: '700px', height: '400px' }} />;
        const view = await renderComponent(ConfigProvider, { designSystem: "crab", colorMode: "light", locale: "zh-CN", children });
        const search = screen.getByRole('textbox', { name: '搜索表格' }) as HTMLInputElement;
        await enterText(search, 'Alice');
        expect(search.value).toBe('Alice');
        await view.updateProps({ designSystem: "crab", colorMode: "dark", locale: "en-US", children });
        const configuredSearch = screen.getByRole('textbox', { name: 'Search table' }) as HTMLInputElement;
        expect(configuredSearch === search).toBe(true);
        expect(configuredSearch.value).toBe('Alice');
        await enterText(configuredSearch, 'Bob');
        await view.updateProps({ designSystem: "crab", colorMode: "light", locale: "zh-CN", children });
        expect(screen.getByRole('textbox', { name: '搜索表格' }) === configuredSearch).toBe(true);
        expect(configuredSearch.value).toBe('Bob');
    });
    it.each([false, true])('shows empty content only after a successful empty response (custom=%s)', async (custom) => {
        const result = deferred<PersonRow[]>();
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().return(result.promise);
        const emptyText = custom ? 'Custom empty result' : localeMessages['zh-CN'].empty.default.title;
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource}
            empty={custom ? <span>{emptyText}</span> : undefined} style={{ width: '400px', height: '300px' }} />);
        expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeTruthy();
        expect(screen.queryByText(emptyText)).toBeNull();
        await (async () => { result.resolve([]); await result.promise; })(); flushSync();
        await waitFor(() => expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeNull());
        expect(screen.getByText(emptyText)).toBeTruthy();
        expect(loadRows).toHaveBeenCalledTimes(1);
    });

    it.each(['columns', 'data'] as const)('keeps empty content absent through a %s error and pending retry', async (source) => {
        const retriedColumns = deferred<ProtocolColumnType[]>();
        const retriedRows = deferred<PersonRow[]>();
        let columnRequests = 0;
        let dataRequests = 0;
        const loadColumns = async () => {
            columnRequests++;
            if (source !== 'columns') return COLUMNS;
            if (columnRequests === 1) throw new Error('Columns unavailable');
            return retriedColumns.promise;
        };
        const loadRows = async () => {
            dataRequests++;
            if (source !== 'data') return [];
            if (dataRequests === 1) throw new Error('Data unavailable');
            return retriedRows.promise;
        };
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource}
            empty={<span>Custom empty result</span>} style={{ width: '400px', height: '300px' }} />);
        const errorSelector = `[data-testid="protocol-table-${source}-error"]`;
        await waitFor(() => expect(container.querySelector(errorSelector)).toBeTruthy());
        expect(screen.queryByText('Custom empty result')).toBeNull();
        expect(screen.queryByText(localeMessages['zh-CN'].empty.default.title)).toBeNull();
        await (async () => { await fireEvent.click(screen.getByRole('button', { name: localeMessages['zh-CN'].tablePro.retry })); })(); flushSync();
        expect(container.querySelector(errorSelector)).toBeNull();
        expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeTruthy();
        expect(screen.queryByText('Custom empty result')).toBeNull();
        await (async () => {
            retriedColumns.resolve(COLUMNS);
            retriedRows.resolve([]);
            await Promise.all([retriedColumns.promise, retriedRows.promise]);
        })(); flushSync();
        await waitFor(() => expect(screen.getByText('Custom empty result')).toBeTruthy());
        expect(columnRequests).toBe(source === 'columns' ? 2 : 1);
        expect(dataRequests).toBe(source === 'data' ? 2 : 1);
    });

    it('retains loaded rows during refresh and a failed refresh, then shows a successful empty retry', async () => {
        const refresh = deferred<{ rows: PersonRow[]; total: number }>();
        let requests = 0;
        const request = async () => {
            requests++;
            if (requests === 1) return { rows: ROWS, total: ROWS.length };
            if (requests === 2) return refresh.promise;
            return { rows: [], total: 0 };
        };
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const dataSource = (await renderHook(() => useTableDataSource(request))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource}
            pagination={{}} empty={<span>Custom empty result</span>} style={{ width: '400px', height: '300px' }} />);
        await waitFor(() => expect(screen.getByText('Alice')).toBeTruthy());
        await (async () => { await fireEvent.click(screen.getByRole('button', { name: localeMessages['zh-CN'].tablePro.refresh })); })(); flushSync();
        expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeTruthy();
        expect(screen.getByText('Alice')).toBeTruthy();
        expect(screen.getByText('Bob')).toBeTruthy();
        expect(screen.queryByText('Custom empty result')).toBeNull();
        await (async () => { refresh.reject(new Error('Refresh failed')); await refresh.promise.catch(() => undefined); })(); flushSync();
        await waitFor(() => expect(container.querySelector('[data-testid="protocol-table-data-error"]')).toBeTruthy());
        expect(screen.getByText('Alice')).toBeTruthy();
        expect(screen.queryByText('Custom empty result')).toBeNull();
        await (async () => { await fireEvent.click(screen.getByRole('button', { name: localeMessages['zh-CN'].tablePro.retry })); })(); flushSync();
        await waitFor(() => expect(screen.getByText('Custom empty result')).toBeTruthy());
        expect(screen.queryByText('Alice')).toBeNull();
        expect(requests).toBe(3);
    });

    it('preserves the original pagination click event through its request adapter', async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<PaginatedFetchFn>().resolve({ rows: ROWS, total: 80 });
        const changed = mock.fn<PaginationChangeHandler>();
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource}
            pagination={{ onValueChange: changed }} style={{ width: '700px', height: '400px' }} />);
        await waitFor(() => expect(screen.getByRole('button', { name: '页码 2' })).toBeTruthy());
        const button = screen.getByRole('button', { name: '页码 2' });
        await (async () => { await fireEvent.click(button); })(); flushSync();
        expect(changed).toHaveBeenCalledTimes(1);
        expect(changed.calls.calls[0][0]).toBe(2);
        const details = changed.calls.calls[0][1];
        expect(details).toEqual(expect.objectContaining({ pageSize: 10, reason: 'page' }));
        expect(details.event?.type).toBe('click');
        expect(details.event?.target).toBe(button);
        expect(loadRows).toHaveBeenCalledWith(expect.objectContaining({ page: 2, pageSize: 10, filters: {} }), expect.anything());
    });
    it('forwards the original row-selection event with the loaded row model', async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const changed = mock.fn<NonNullable<RowSelection<PersonRow>['onSelectedRowIdsChange']>>();
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource}
            rowSelection={{ type: 'checkbox', onSelectedRowIdsChange: changed }} style={{ width: '700px', height: '400px' }} />);
        await waitFor(() => expect(screen.getAllByRole('checkbox', { name: localeMessages['zh-CN'].table.selectRow })).toHaveLength(2));
        const checkbox = screen.getAllByRole('checkbox', { name: localeMessages['zh-CN'].table.selectRow })[0];
        await (async () => { await fireEvent.click(checkbox); })(); flushSync();
        expect(changed).toHaveBeenCalledTimes(1);
        expect(changed.calls.calls[0][0]).toEqual(new Set(['1']));
        const details = changed.calls.calls[0][1];
        expect(details).toEqual(expect.objectContaining({ reason: 'row', rows: [ROWS[0]] }));
        expect(details.event?.type).toBe('change');
        expect(details.event?.target).toBe(checkbox);
    });
    it('inherits toolbar and column-panel language while retaining business titles', async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const children = <TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} sideBar showSearchBar style={{ width: '700px', height: '400px' }} />;
        const view = await renderComponent(ConfigProvider, { locale: "en-US", children });
        await waitFor(() => expect(loadColumns).toHaveBeenCalledTimes(1));
        expect(screen.getByRole('textbox', { name: localeMessages['en-US'].tablePro.searchTable })).toBeTruthy();
        await (async () => { await fireEvent.click(screen.getByRole('button', { name: localeMessages['en-US'].tablePro.columns })); })(); flushSync();
        expect(screen.getByRole('textbox', { name: localeMessages['en-US'].tablePro.searchColumns })).toBeTruthy();
        await view.updateProps({ locale: "zh-CN", children });
        expect(screen.getByRole('textbox', { name: localeMessages['zh-CN'].tablePro.searchColumns })).toBeTruthy();
    });
    it("keeps labeled filter controls usable when opening and closing the sidebar", async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve([COLUMNS[0]]);
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} sideBar
            renderDefaultFilterEditor={({ value, onValueChange }) => <LineEdit label="筛选值" supportingText="输入名称" value={value} onValueChange={onValueChange} />}
            style={{ width: '700px', height: '400px' }} />);
        await waitFor(() => expect(loadColumns).toHaveBeenCalledTimes(1));
        const filters = screen.getByRole('button', { name: '筛选' });
        expect(filters.getAttribute('aria-expanded')).toBe('false');
        await (async () => { await fireEvent.click(filters); })(); flushSync();
        expect(filters.getAttribute('aria-expanded')).toBe('true');
        const input = screen.getByRole('textbox', { name: '筛选值' });
        expect(document.getElementById(input.getAttribute('aria-describedby')!)?.textContent).toBe('输入名称');
        await enterText(input as HTMLInputElement, 'Alice');
        await waitFor(() => expect(loadRows).toHaveBeenCalledWith(expect.objectContaining({ filters: { '$.name': 'Alice' } }), expect.anything()));
        await (async () => { await fireEvent.click(filters); })(); flushSync();
        expect(filters.getAttribute('aria-expanded')).toBe('false');
        await (async () => { await fireEvent.click(filters); })(); flushSync();
        expect((screen.getByRole('textbox', { name: '筛选值' }) as HTMLInputElement).value).toBe('Alice');
    });

    it("calls loadColumns and loadRows on mount", async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(loadColumns).toHaveBeenCalledTimes(1);
            expect(loadRows).toHaveBeenCalledTimes(1);
        });
    });
    it("re-fetches columns when loadColumns prop changes", async () => {
        const loadColumns1 = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadColumns2 = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { rerender } = await renderTable(<TablePro<PersonRow> columns={loadColumns1} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => expect(loadColumns1).toHaveBeenCalledTimes(1));
        await rerender(<TablePro<PersonRow> columns={loadColumns2} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => expect(loadColumns2).toHaveBeenCalledTimes(1));
    });
    it("calls loadRows with page / pageSize / filters in pagination mode", async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<PaginatedFetchFn>()
            .resolve({ rows: ROWS, total: ROWS.length });
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} pagination={{ defaultPageSize: 20 }} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(loadRows).toHaveBeenCalledWith(expect.objectContaining({ page: 1, pageSize: 20, filters: {} }), expect.anything());
        });
    });
    it("shows loading overlay then removes it after data loads", async () => {
        let resolveData!: (rows: PersonRow[]) => void;
        const dataPromise = new Promise<PersonRow[]>((res) => { resolveData = res; });
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().return(dataPromise);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        // spinner 应在初始渲染后出现
        expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeTruthy();
        await (async () => {
            resolveData(ROWS);
            await dataPromise;
        })(); flushSync();
        await waitFor(() => {
            expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeNull();
        });
    });
    it("shows columns error overlay when loadColumns rejects", async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().reject(new Error("网络错误"));
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(container.querySelector('[data-testid="protocol-table-columns-error"]')).toBeTruthy();
        });
        expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeNull();
        expect(container.querySelector('[role="alert"]')?.textContent).toContain('网络错误');
    });
    it("shows data error overlay when loadRows rejects", async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().reject(new Error("服务器错误"));
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(container.querySelector('[data-testid="protocol-table-data-error"]')).toBeTruthy();
        });
        expect(container.querySelector('[data-testid="protocol-table-loading"]')).toBeNull();
        expect(container.querySelector('[role="alert"]')?.textContent).toContain('服务器错误');
    });
    it("calls onError with source='columns' when loadColumns rejects", async () => {
        type OnErrorFn = (error: Error, source: "columns" | "data") => void;
        const onError = mock.fn<OnErrorFn>();
        const loadColumns = mock.fn<FetchColumnsFn>().reject(new Error("列加载失败"));
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} onError={onError} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(onError).toHaveBeenCalledWith(expect.any(Error), "columns");
        });
    });
    it("calls onError with source='data' when loadRows rejects", async () => {
        type OnErrorFn = (error: Error, source: "columns" | "data") => void;
        const onError = mock.fn<OnErrorFn>();
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().reject(new Error("数据加载失败"));
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} onError={onError} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(onError).toHaveBeenCalledWith(expect.any(Error), "data");
        });
    });
    it("retries loadColumns when retry button is clicked after columns error", async () => {
        const loadColumns = mock.fn<FetchColumnsFn>()
            .rejectOnce(new Error("首次失败"))
            .resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>().resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(container.querySelector('[data-testid="protocol-table-columns-error"]')).toBeTruthy();
        });
        await (async () => { await fireEvent.click(screen.getByText("重试")); })(); flushSync();
        await waitFor(() => {
            expect(container.querySelector('[data-testid="protocol-table-columns-error"]')).toBeNull();
            expect(loadColumns).toHaveBeenCalledTimes(2);
        });
    });
    it("clears data error overlay and retries when retry button is clicked", async () => {
        const loadColumns = mock.fn<FetchColumnsFn>().resolve(COLUMNS);
        const loadRows = mock.fn<FetchDataFn>()
            .rejectOnce(new Error("首次失败"))
            .resolve(ROWS);
        const dataSource = (await renderHook(() => useTableDataSource(loadRows))).result.current;
        const { container } = await renderTable(<TablePro<PersonRow> columns={loadColumns} dataSource={dataSource} style={{ width: '400px', height: '300px' }}/>);
        await waitFor(() => {
            expect(container.querySelector('[data-testid="protocol-table-data-error"]')).toBeTruthy();
        });
        await (async () => { await fireEvent.click(screen.getByText("重试")); })(); flushSync();
        await waitFor(() => {
            expect(container.querySelector('[data-testid="protocol-table-data-error"]')).toBeNull();
            expect(loadRows).toHaveBeenCalledTimes(2);
        });
    });
});

it('uses the parent data type to display a raw cell value', async () => {
    const { default: DataType } = await import('@crab-dev/rc-data-type');
    const dataSource = (await renderHook(() => useTableDataSource(async () => ROWS))).result.current;
    const view = await renderTable(
        <DataType types={[{ name: 'text', editor: LineEdit, extensions: {
            table: { render: ({ value }) => 'Registered ' + String(value) },
        } }]}>
            <TablePro columns={async () => COLUMNS} dataSource={dataSource} />
        </DataType>
    );
    await waitFor(() => expect(view.container.textContent).toContain('Registered Alice'));
});

it('binds a registered editor for static editable columns and commits the draft', async () => {
    const { default: DataType } = await import('@crab-dev/rc-data-type');
    const changes = mock.fn();
    const dataSource = (await renderHook(() => useTableDataSource(async () => ROWS))).result.current;
    const view = await renderTable(
        <DataType types={[{ name: 'text', editor: LineEdit, extensions: {
            table: { props: { placeholder: 'default' } },
        } }]}>
            <TablePro columns={[{ ...COLUMNS[0], editable: true, props: { placeholder: 'override' } }]}
                dataSource={dataSource} onCellEditRecordsChange={changes} />
        </DataType>
    );
    await waitFor(() => expect(view.container.textContent).toContain('Alice'));
    await fireEvent(screen.getByText('Alice'), new MouseEvent('dblclick', { bubbles: true }));
    const input = view.container.querySelector<HTMLInputElement>('input[placeholder="override"]')!;
    expect(input?.value).toBe('Alice');
    await enterText(input, 'Ann');
    expect(input.isConnected).toBe(true);
    await fireEvent(input, new Event("blur"));
    expect(changes).toHaveBeenCalledTimes(1);
    expect(changes.calls.calls[0][0][0].newValue).toBe("Ann");
});

it('updates rendered cells from server pushes and local writes without refetching', async () => {
    let push!: (name: string) => void;
    let save!: () => Promise<PersonRow>;
    const query = mock.fn(async () => ROWS);
    const update = mock.fn(async (id: PersonRow['id'], name: string) => ({ id, dataRef: { name, age: 30 } }));
    const disconnect = mock.fn();
    function App() {
        const source = useTableDataSource({
            query, update,
            subscribe(context) {
                push = name => context.update('1', { dataRef: { name, age: 30 } });
                return disconnect;
            },
        });
        save = () => source.update('1', 'Saved');
        return <TablePro columns={COLUMNS} dataSource={source} />;
    }
    const view = await renderTable(<App />);
    await waitFor(() => expect(screen.getByText('Alice')).toBeTruthy());
    push('Pushed');
    await waitFor(() => expect(screen.getByText('Pushed')).toBeTruthy());
    expect(update).not.toHaveBeenCalled();
    await save();
    await waitFor(() => expect(screen.getByText('Saved')).toBeTruthy());
    expect(query).toHaveBeenCalledTimes(1);
    await view.unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
});

it('binds the server column controller to editor changes, summary and batch save', async () => {
    const { default: DataType } = await import('@crab-dev/rc-data-type');
    const { useTablePro } = await import('../useTablePro.js');
    const table = (await renderHook(() => useTablePro())).result.current;
    const dataSource = (await renderHook(() => useTableDataSource(ROWS))).result.current;
    const view = await renderTable(<DataType types={[{ name: 'text', editor: LineEdit }]}>
        <TablePro table={table} columns={async () => [
            { name: 'name', title: '姓名', dataType: 'text', edit: { rules: [{ required: true }] } },
            { name: 'age', title: '年龄', dataType: 'number', summary: 'sum' as const },
        ]} dataSource={dataSource} showSummary />
    </DataType>);
    await waitFor(() => expect(view.container.textContent).toContain('Alice'));
    expect(table.getValue('1', 'name')).toBe('Alice');
    await fireEvent(screen.getByText('Alice'), new MouseEvent('dblclick', { bubbles: true }));
    const input = view.container.querySelector<HTMLInputElement>('input')!;
    await enterText(input, 'Ann');
    await fireEvent(input, new Event('blur'));
    await waitFor(() => expect(view.container.textContent).toContain('Ann'));
    expect(table.dirty).toBe(true);
    expect(dataSource.data[0].dataRef.name).toBe('Alice');
    expect(await table.save()).toBe(true);
    expect(dataSource.data[0].dataRef.name).toBe('Ann');
    expect(table.dirty).toBe(false);
});

it('connects manual row moves to a writable TablePro source', async () => {
    const { result } = await renderHook(() => useTableDataSource(ROWS));
    const view = await renderTable(<TablePro columns={COLUMNS} manualSort dataSource={result.current} />);
    const handle = view.container.querySelector<HTMLElement>('[data-row-handle]');
    expect(!!handle).toBe(true);
    await fireEvent.keyDown(handle!, { key: 'ArrowDown', altKey: true });
    expect(result.current.data[0].id).toBe('2');
    await view.unmount();
});

it('translates view ids into custom source keys on both sides of a move', async () => {
    const { result } = await renderHook(() => useTableDataSource(ROWS, row => row.dataRef.name));
    const view = await renderTable(<TablePro columns={COLUMNS} manualSort dataSource={result.current} />);
    const handle = view.container.querySelector<HTMLElement>('[data-row-handle]')!;
    await fireEvent.keyDown(handle, { key: 'ArrowDown', altKey: true });
    expect(result.current.data[0].id).toBe('2');
    await view.unmount();
});

it("starts the first block before mounting an unmeasured remote grid", async () => {
    const pending = deferred<{ rows: PersonRow[]; total: number }>();
    const request = mock.fn(() => pending.promise);
    const dataSource = (await renderHook(() => useTableDataSource<PersonRow>({ blocks: { request } }))).result.current;
    const view = await renderTable(<TablePro columns={COLUMNS} dataSource={dataSource} />);
    try {
        await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
        expect(screen.getByTestId("protocol-table-loading")).toBeTruthy();
        expect(view.container.querySelector('[role="grid"]')).toBeNull();
        pending.resolve({ rows: ROWS, total: ROWS.length });
        await waitFor(() => expect(screen.queryByTestId("protocol-table-loading")).toBeNull());
        await waitFor(() => expect(view.container.querySelector('[role="grid"]')).toBeTruthy());
        expect(request).toHaveBeenCalledTimes(1);
    } finally {
        await view.unmount();
    }
});
