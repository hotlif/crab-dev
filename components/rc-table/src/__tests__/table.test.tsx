import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, screen } from "@crab-dev/wake/test/dom";
import { useState, type Key } from "@crab-dev/aot-dom";
import { type Mountable } from "@crab-dev/aot-dom";

import Table from "../table.js";
import ConfigProvider, { localeMessages } from '@crab-dev/rc-config-provider';
import type { ColumnType, MergeCell, Row, RowSelection } from "../types.js";
import { flushSync } from "@crab-dev/aot-dom";
import { renderComponent } from "@crab-dev/wake/test/dom";

const fireMouseEvent = (
    type: "mousedown" | "mouseup" | "mouseover" | "dblclick",
    target: EventTarget,
    init: ConstructorParameters<typeof MouseEvent>[1] = {},
) => fireEvent(target as Element, new MouseEvent(type, { bubbles: true, ...init }));

async function scrollByWheel(grid: HTMLElement, init: WheelEventInit) {
    const frames: FrameRequestCallback[] = [];
    const animation = mock.spyOn(globalThis, "requestAnimationFrame").implement(callback => frames.push(callback));
    try {
        const event = new WheelEvent("wheel", { bubbles: true, cancelable: true, ...init });
        // Wake DOM 的 WheelEvent 构造器未保留键盘修饰键。
        if (init.shiftKey) Object.defineProperty(event, "shiftKey", { value: true });
        await fireEvent(grid, event);
        const end = performance.now() + 140;
        await (async () => { frames.splice(0).forEach(callback => callback(end)); })(); flushSync();
    } finally {
        animation.restore();
    }
}

const fireKeyboardEvent = (
    type: "keydown",
    target: EventTarget,
    init: ConstructorParameters<typeof KeyboardEvent>[1] = {},
) => fireEvent(target as Element, new KeyboardEvent(type, { bubbles: true, ...init }));

const changeInputValue = async (element: Element, value: string) => {
    const input = element as HTMLInputElement;
    const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    valueSetter?.call(input, value);
    await fireEvent(input, new Event("input", { bubbles: true }));
};

const renderDefaultFilterEditor = ({ columnIndex, value, onValueChange }: { columnIndex: number, value: string, onValueChange: (nextValue: string) => void }) => {
    return (
        <input
            value={value}
            aria-label={`table-filter-input-${columnIndex}`}
            onInput={(event) => {
                onValueChange(event.currentTarget.value);
            }}
        />
    );
};

interface DemoRow extends Row {
    dataRef: {
        recordNo: string;
        businessUnit: string;
        city: string;
        accountManager: string;
        amount: number;
    }
}

const groupedColumns: ColumnType<DemoRow>[] = [
    {
        title: "记录号",
        name: "$.recordNo",
        width: 120
    },
    {
        title: "客户信息",
        name: "$.customer",
        children: [
            {
                title: "大区",
                name: "$.businessUnit",
                width: 120
            },
            {
                title: "城市",
                name: "$.city",
                width: 120
            },
            {
                title: "客户经理",
                name: "$.accountManager",
                width: 140
            }
        ]
    },
    {
        title: "金额",
        name: "$.amount",
        width: 120,
        align: "right"
    }
];

const fixedColumns: ColumnType<DemoRow>[] = [
    {
        title: "记录号",
        name: "$.recordNo",
        width: 120
    },
    {
        title: "大区",
        name: "$.businessUnit",
        width: 120,
        fixed: "left"
    },
    {
        title: "城市",
        name: "$.city",
        width: 120,
        fixed: "left"
    },
    {
        title: "客户经理",
        name: "$.accountManager",
        width: 140
    },
    {
        title: "金额",
        name: "$.amount",
        width: 120,
        align: "right"
    }
];

const renderTable = async (element: Mountable) => render(element);



it('keeps the row draft across async field and network failures, locks duplicate saves and retries', async () => {
    const requests: Array<ReturnType<typeof Promise.withResolvers<void | { fieldErrors: Record<string, string> }>>> = [];
    const commits: Record<string, unknown>[] = [];
    const view = await render(<Table width={600} height={300} rows={buildRows()} editType="row" defaultEditingRowId="1"
        columns={[{ name: '$.city', title: 'City', editRender: ({ editorValue, row, onEditorValueChange }) =>
            <input key="city" aria-label="City" value={String(editorValue ?? row.dataRef.city)} onInput={e => onEditorValueChange(e.currentTarget.value)} /> }]}
        onRowCommit={(_id, changes) => {
            commits.push(changes);
            const request = Promise.withResolvers<void | { fieldErrors: Record<string, string> }>();
            requests.push(request);
            return request.promise;
        }} />);
    const input = screen.getByRole('textbox', { name: 'City' }) as HTMLInputElement;
    await changeInputValue(input, 'Suzhou');
    const save = screen.getByRole('button', { name: '确定' }) as HTMLButtonElement;
    await fireEvent.click(save);
    expect(save.disabled).toBe(true);
    await fireEvent.click(save);
    expect(commits).toHaveLength(1);
    requests[0].resolve({ fieldErrors: { '$.city': 'Choose another city' } });
    await requests[0].promise;
    flushSync();
    expect(screen.getByRole('alert').textContent).toContain('Choose another city');
    expect(input.value).toBe('Suzhou');
    await changeInputValue(input, 'Shanghai');
    await fireEvent.click(save);
    requests[1].reject(new Error('Offline'));
    // Let both the save operation and its native button activation settle.
    await requests[1].promise.catch(() => {});
    flushSync();
    expect(screen.getByRole('alert').textContent).toContain('Offline');
    expect(input.value).toBe('Shanghai');
    expect(save.isConnected).toBe(true);
    expect(save.disabled).toBe(false);
    expect(screen.getByRole('button', { name: '确定' })).toBe(save);
    await fireEvent.click(save);
    expect(commits).toHaveLength(3);
    requests[2].resolve();
    await requests[2].promise;
    flushSync();
    expect(commits.at(-1)).toEqual({ '$.city': 'Shanghai' });
    expect(view.container.querySelector('[data-table-row-editing]')).toBeNull();
});

const buildRows = (): DemoRow[] => {
    return [
        {
            id: "1",
            dataRef: {
                recordNo: "R-0001",
                businessUnit: "华北大区",
                city: "北京",
                accountManager: "李文博",
                amount: 120000
            }
        },
        {
            id: "2",
            dataRef: {
                recordNo: "R-0002",
                businessUnit: "华北大区",
                city: "北京",
                accountManager: "王若琳",
                amount: 98000
            }
        },
        {
            id: "3",
            dataRef: {
                recordNo: "R-0003",
                businessUnit: "华东大区",
                city: "上海",
                accountManager: "周子墨",
                amount: 188000
            }
        }
    ];
};

const buildManyRows = (count: number): DemoRow[] => Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    dataRef: {
        recordNo: `R-${String(index + 1).padStart(4, "0")}`,
        businessUnit: index % 2 === 0 ? "华北大区" : "华东大区",
        city: index % 2 === 0 ? "北京" : "上海",
        accountManager: `客户经理-${index + 1}`,
        amount: (index + 1) * 1000
    }
}));

describe("Table", () => {
    it('keeps filter geometry synchronized with semantic field sizing and honors an explicit height', async () => {
        const OriginalResizeObserver = globalThis.ResizeObserver;
        const notifications = new Map<Element, (height: number) => void>();
        globalThis.ResizeObserver = class {
            private targets = new Set<Element>();
            constructor(private callback: ResizeObserverCallback) {}
            observe(target: Element) {
                this.targets.add(target);
                notifications.set(target, height => this.callback([{ target, contentRect: new globalThis.DOMRect(0, 0, 0, height),
                    borderBoxSize: [], contentBoxSize: [], devicePixelContentBoxSize: [] }], this));
            }
            unobserve(target: Element) { this.targets.delete(target); notifications.delete(target); }
            disconnect() { this.targets.forEach(target => notifications.delete(target)); this.targets.clear(); }
        };
        const props = { width: 700, height: 300, columns: groupedColumns.slice(0, 1), rows: [], headerRowHeight: 40,
            filterBar: true, renderDefaultFilterEditor };
        const view = await renderComponent(Table<DemoRow>, props);
        try {
            const probe = view.container.querySelector('[data-table-filter-size]')!;
            const filter = () => view.container.querySelector<HTMLElement>('[data-table-filter-row]')!;
            const empty = () => view.container.querySelector<HTMLElement>('[role="status"]')!;
            await (async () => { notifications.get(probe)!(60); })(); flushSync();
            expect(filter().style.height).toBe('60px');
            expect(empty().style.top).toBe('100px');
            await (async () => { notifications.get(probe)!(72); })(); flushSync();
            expect(filter().style.height).toBe('72px');
            expect(empty().style.top).toBe('112px');
            await view.updateProps({ ...props, filterRowHeight: 36 });
            await (async () => { notifications.get(probe)!(84); })(); flushSync();
            expect(filter().style.height).toBe('36px');
            expect(empty().style.top).toBe('76px');
        } finally { await view.unmount(); globalThis.ResizeObserver = OriginalResizeObserver; }
    });

    it('recalculates virtual row geometry from density independently of size and keeps explicit heights', async () => {
        const rows = buildRows();
        rows[1].height = 70;
        const view = await render(<ConfigProvider size="large" density="compact"><Table width={700} height={400} columns={groupedColumns} rows={rows} /></ConfigProvider>);
        const rowHeights = () => [...view.container.querySelectorAll<HTMLElement>('[data-row-index]')].map(row => row.style.height);
        expect(rowHeights()).toEqual(['28px', '70px', '28px']);
        await view.rerender(<ConfigProvider size="small" density="comfortable"><Table width={700} height={400} columns={groupedColumns} rows={rows} /></ConfigProvider>);
        expect(rowHeights()).toEqual(['44px', '70px', '44px']);
        await view.rerender(<ConfigProvider size="small" density="comfortable"><Table size="large" density="compact" width={700} height={400} columns={groupedColumns} rows={rows} getRowHeight={(_, index) => index === 0 ? 80 : undefined} /></ConfigProvider>);
        expect(rowHeights()).toEqual(['80px', '70px', '28px']);
        await view.unmount();
    });
    it('updates built-in row selection names with locale and emits selection details', async () => {
        const changed = mock.fn();
        const props = { width: 700, height: 300, columns: groupedColumns, rows: buildRows() };
        const view = await render(<ConfigProvider locale="en-US"><Table {...props} rowSelection={{ type: 'checkbox', onSelectedRowIdsChange: changed }} /></ConfigProvider>);
        const checkbox = screen.getAllByRole('checkbox', { name: localeMessages['en-US'].table.selectRow })[0];
        await fireEvent.click(checkbox);
        expect(changed).toHaveBeenCalledWith(new Set(['1']), expect.objectContaining({ reason: 'row', rows: [props.rows[0]] }));
        await view.rerender(<ConfigProvider locale="zh-CN"><Table {...props} rowSelection={{ type: 'checkbox', onSelectedRowIdsChange: changed }} /></ConfigProvider>);
        expect(screen.getAllByRole('checkbox', { name: localeMessages['zh-CN'].table.selectRow })).toHaveLength(3);
        expect(changed).toHaveBeenCalledTimes(1);
    });
    it('retains row selection semantics when the selection column is hidden and restores its controls', async () => {
        const props = { width: 700, height: 300, columns: groupedColumns, rows: buildRows() };
        const rowSelection = { type: 'radio' as const, selectedRowIds: new Set<Key>(['2']) };
        const view = await renderComponent(Table<DemoRow>, { ...(props), rowSelection: { ...rowSelection, showColumn: false } });
        expect(view.container.querySelectorAll('input[type="radio"]')).toHaveLength(0);
        expect(view.container.querySelectorAll('[role="row"][aria-selected="true"]')).toHaveLength(1);
        const headers = view.container.querySelectorAll('[role="columnheader"]').length;
        await view.updateProps({ ...(props), rowSelection: rowSelection });
        expect(view.container.querySelectorAll('input[type="radio"]')).toHaveLength(3);
        expect(view.container.querySelectorAll('[role="columnheader"]').length).toBe(headers + 1);
        expect(view.container.querySelectorAll('[role="row"][aria-selected="true"]')).toHaveLength(1);
    });
    it.each(['checkbox', 'radio'] as const)('preserves the input and cell click events for %s selection', async (type) => {
        const changed = mock.fn<NonNullable<RowSelection<DemoRow>['onSelectedRowIdsChange']>>();
        const rows = buildRows();
        const view = await render(<Table width={700} height={300} columns={groupedColumns} rows={rows}
            rowSelection={{ type, onSelectedRowIdsChange: changed }} />);
        const input = screen.getAllByRole(type, { name: localeMessages['zh-CN'].table.selectRow })[0];
        await fireEvent.click(input);
        expect(changed).toHaveBeenCalledTimes(1);
        const inputDetails = changed.calls.calls[0][1];
        expect(inputDetails).toEqual(expect.objectContaining({ reason: 'row', rows: [rows[0]] }));
        expect(inputDetails.event?.type).toBe('change');
        expect(inputDetails.event?.target).toBe(input);
        expect(inputDetails.event).toBeInstanceOf(Event);

        const cell = view.container.querySelectorAll('[data-table-selection-cell]')[1];
        await fireEvent.click(cell);
        expect(changed).toHaveBeenCalledTimes(2);
        const cellDetails = changed.calls.calls[1][1];
        expect(cellDetails.event?.type).toBe('click');
        expect(cellDetails.event?.target).toBe(cell);
        expect(cellDetails.event).toBeInstanceOf(Event);
        expect(cellDetails.rows).toEqual(type === 'radio' ? [rows[1]] : [rows[0], rows[1]]);
    });
    it('preserves the checkbox event when selecting and clearing all rows', async () => {
        const changed = mock.fn<NonNullable<RowSelection<DemoRow>['onSelectedRowIdsChange']>>();
        const rows = buildRows();
        await render(<Table width={700} height={300} columns={groupedColumns} rows={rows}
            rowSelection={{ type: 'checkbox', onSelectedRowIdsChange: changed }} />);
        const checkbox = screen.getByRole('checkbox', { name: localeMessages['zh-CN'].table.selectAll });
        await fireEvent.click(checkbox);
        expect(changed).toHaveBeenCalledTimes(1);
        expect(changed.calls.calls[0][0]).toEqual(new Set(rows.map(row => row.id)));
        const selected = changed.calls.calls[0][1];
        expect(selected).toEqual(expect.objectContaining({ reason: 'all', rows }));
        expect(selected.event?.type).toBe('change');
        expect(selected.event?.target).toBe(checkbox);
        expect(selected.event).toBeInstanceOf(Event);

        await fireEvent.click(screen.getByRole('checkbox', { name: localeMessages['zh-CN'].table.deselectAll }));
        expect(changed).toHaveBeenCalledTimes(2);
        expect(changed.calls.calls[1][0]).toEqual(new Set());
        const cleared = changed.calls.calls[1][1];
        expect(cleared).toEqual(expect.objectContaining({ reason: 'clear', rows: [] }));
        expect(cleared.event?.type).toBe('change');
        expect(cleared.event?.target).toBe(checkbox);
        expect(cleared.event).toBeInstanceOf(Event);
    });
    it("renders grouped headers and basic cell content", async () => {
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
            />
        );

        const text = container.textContent ?? "";
        expect(text).toContain("记录号");
        expect(text).toContain("客户信息");
        expect(text).toContain("客户经理");
        expect(text).toContain("R-0001");
        expect(text).toContain("李文博");

        await unmount();
    });

    it.each([1, 1.7, 2])("uses block virtual spacers with inherited line-height %s", async (lineHeight) => {
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                headerRowHeight={40}
                filterBar
                filterRowHeight={32}
                renderDefaultFilterEditor={renderDefaultFilterEditor}
                showSummary
                style={{ lineHeight }}
            />
        );

        const root = container.firstElementChild as HTMLElement;
        const topSpacer = root.querySelector<HTMLElement>('[data-rc-table-virtual-spacer="top"]');
        const bottomSpacer = root.querySelector<HTMLElement>('[data-rc-table-virtual-spacer="bottom"]');

        expect(root.getAttribute("style")).not.toContain("--crab-rc-virtual-top-padding-height-offset");
        expect(topSpacer).not.toBeNull();
        expect(bottomSpacer).not.toBeNull();
        expect(topSpacer?.getAttribute("aria-hidden")).toBe("true");
        expect(bottomSpacer?.getAttribute("aria-hidden")).toBe("true");
        expect(topSpacer?.style.display).toBe("block");
        expect(bottomSpacer?.style.display).toBe("block");
        expect(topSpacer?.style.boxSizing).toBe("border-box");
        expect(bottomSpacer?.style.boxSizing).toBe("border-box");
        expect(topSpacer?.style.width).toBe("100%");
        expect(bottomSpacer?.style.width).toBe("100%");
        await unmount();
    });

    it("preserves native styles and exposes grid semantics", async () => {
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                style={{ backgroundColor: "rgb(1, 2, 3)" }}
                aria-label="业务数据"
            />
        );

        const root = container.firstElementChild as HTMLElement;
        expect(root.style.backgroundColor).toBe("rgb(1, 2, 3)");
        expect(root.getAttribute("role")).toBe("grid");
        expect(root.getAttribute("aria-label")).toBe("业务数据");
        expect(screen.getAllByRole("row").length).toBeGreaterThan(0);
        expect(screen.getAllByRole("columnheader").length).toBeGreaterThan(0);
        expect(screen.getAllByRole("gridcell").length).toBeGreaterThan(0);

        await unmount();
    });

    it("supports keyboard column resize and restores document styles on unmount", async () => {
        const onColumnResize = mock.fn();
        document.body.style.cursor = "crosshair";
        document.body.style.userSelect = "text";
        const { unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={[{ title: "记录号", name: "$.recordNo", width: 120 }]}
                rows={buildRows()}
                resizable
                onColumnResize={onColumnResize}
            />
        );

        const handle = screen.getByLabelText(localeMessages['zh-CN'].table.resizeColumn('记录号'));
        await fireEvent.keyDown(handle, { key: "ArrowRight" });
        expect(onColumnResize).toHaveBeenLastCalledWith("$.recordNo", 130);

        await fireMouseEvent("mousedown", handle, { clientX: 100 });
        expect(document.body.style.cursor).toBe("col-resize");
        await unmount();
        expect(document.body.style.cursor).toBe("crosshair");
        expect(document.body.style.userSelect).toBe("text");

        document.body.style.cursor = "";
        document.body.style.userSelect = "";
    });

    it("recursively removes hidden child columns before deriving leaf indexes and widths", async () => {
        const columnsWithHiddenChild: ColumnType<DemoRow>[] = [
            {
                title: "客户信息",
                name: "$.customer",
                children: [
                    { title: "隐藏大区", name: "$.businessUnit", width: 110, hidden: true },
                    { title: "城市", name: "$.city", width: 120 }
                ]
            },
            { title: "记录号", name: "$.recordNo", width: 140 }
        ];

        const { container, unmount } = await renderTable(
            <Table width={500} height={260} columns={columnsWithHiddenChild} rows={buildRows()} />
        );

        expect(container.textContent).not.toContain("隐藏大区");
        expect(getCell(container, 0, 0).textContent).toContain("北京");
        expect(getCell(container, 0, 1).textContent).toContain("R-0001");
        expect(getCell(container, 0, 0).style.width).toBe("120px");

        await unmount();
    });

    it("renders summary row with fixed columns when showSummary enabled", async () => {
        const summaryColumns: ColumnType<DemoRow>[] = [
            { title: "记录号", name: "$.recordNo", width: 120, fixed: "left", summaryRender: () => "合计" },
            { title: "客户经理", name: "$.accountManager", width: 140 },
            {
                title: "金额",
                name: "$.amount",
                width: 120,
                align: "right",
                summaryRender: ({ rows }) => `¥${rows.reduce((acc, row) => acc + Number(row.dataRef.amount), 0)}`
            }
        ];

        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={summaryColumns}
                rows={buildRows()}
                showSummary
            />
        );

        const text = container.textContent ?? "";
        expect(text).toContain("合计");
        expect(text).toContain("¥406000");

        await unmount();
    });

    it("renders merged text when mergeCells and fixed columns are used together", async () => {
        const mergeCells: MergeCell[] = [
            { rowIndex: 0, columnIndex: 1, rowSpan: 1, colSpan: 0 },
            { rowIndex: 0, columnIndex: 2, rowSpan: 1, colSpan: 0 }
        ];

        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={fixedColumns}
                rows={buildRows()}
                mergeCells={mergeCells}
            />
        );

        const text = container.textContent ?? "";
        expect(text).toContain("华北大区");
        expect(text).toContain("北京");

        await unmount();
    });

    it("keeps the merged origin mounted when horizontal virtualization starts inside its colSpan", async () => {
        const wideColumns: ColumnType<DemoRow>[] = Array.from({ length: 8 }, (_, index) => ({
            title: `列${index}`,
            name: index === 0 ? "$.recordNo" : `$.column${index}`,
            width: 100,
        }));
        const { container, unmount } = await renderTable(
            <Table
                width={220}
                height={180}
                columns={wideColumns}
                rows={buildRows()}
                mergeCells={[{ rowIndex: 0, columnIndex: 0, rowSpan: 0, colSpan: 4 }]}
            />
        );

        const virtualOuter = container.firstElementChild?.firstElementChild as HTMLElement;
        const grid = virtualOuter.firstElementChild as HTMLElement;
        await scrollByWheel(grid, { deltaY: 400, shiftKey: true });
        expect(grid.scrollLeft).toBe(400);

        const mergedOrigin = getCell(container, 0, 0);
        expect(mergedOrigin.textContent).toContain("R-0001");
        expect((mergedOrigin.firstElementChild as HTMLElement).style.width).toBe("500px");

        await unmount();
    });

    it("supports getRowHeight and headerRowHeight props", async () => {
        const getRowHeight = mock.fn((row: DemoRow, rowIndex: number) => {
            if (rowIndex === 1) {
                return 52;
            }
            return undefined;
        });

        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                getRowHeight={getRowHeight}
                headerRowHeight={40}
            />
        );

        expect(getRowHeight).toHaveBeenCalledWith(expect.objectContaining({ id: "1" }), 0);
        expect(getRowHeight).toHaveBeenCalledWith(expect.objectContaining({ id: "2" }), 1);
        expect(getRowHeight).toHaveBeenCalledWith(expect.objectContaining({ id: "3" }), 2);
        expect(getRowHeight.calls.calls.length).toBeGreaterThanOrEqual(3);

        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute("style")).not.toContain("--crab-rc-virtual-top-padding-height-offset");

        await unmount();
    });

    it("keeps merged-row compensation and the last row correct while scrolling", async () => {
        const rows = buildManyRows(100);
        const scrollColumns = groupedColumns.map((column) => column.name === "$.amount" ? {
            ...column,
            summaryRender: ({ rows: summaryRows }: { rows: DemoRow[] }) =>
                `¥${summaryRows.reduce((total, row) => total + row.dataRef.amount, 0)}`
        } : column);
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={180}
                columns={scrollColumns}
                rows={rows}
                headerRowHeight={40}
                getRowHeight={(_row, rowIndex) => rowIndex === 1 ? 52 : undefined}
                mergeCells={[{ rowIndex: 0, columnIndex: 0, rowSpan: 30, colSpan: 0 }]}
                showSummary
            />
        );

        try {
            const virtualOuter = container.firstElementChild?.firstElementChild as HTMLElement;
            const grid = virtualOuter.firstElementChild as HTMLElement;

            await scrollByWheel(grid, { deltaY: 700 });
            expect(grid.scrollTop).toBe(700);

            const compensatedTopSpacer = container.querySelector<HTMLElement>('[data-rc-table-virtual-spacer="top"]');
            expect(compensatedTopSpacer?.style.display).toBe("block");
            expect(container.querySelector('[data-row-index="0"]')).not.toBeNull();

            await scrollByWheel(grid, { deltaY: 100_000 });

            const lastRow = container.querySelector<HTMLElement>('[data-row-index="99"]');
            expect(lastRow).not.toBeNull();
            expect(lastRow?.textContent).toContain("R-0100");
            expect(container.textContent).toContain("¥5050000");
        } finally {
            await unmount();
        }
    });

    it("does not filter rows by itself and only emits filter conditions", async () => {
        const onFilterChange = mock.fn();

        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                filterBar
                onFilterChange={onFilterChange}
                renderDefaultFilterEditor={renderDefaultFilterEditor}
            />
        );

        const textBefore = container.textContent ?? "";
        expect(textBefore).toContain("R-0001");
        expect(textBefore).toContain("R-0002");
        expect(textBefore).toContain("R-0003");

        const input = screen.getByLabelText("table-filter-input-0") as HTMLInputElement;
        await changeInputValue(input, "R-0002");

        const textAfter = container.textContent ?? "";
        expect(textAfter).toContain("R-0001");
        expect(textAfter).toContain("R-0002");
        expect(textAfter).toContain("R-0003");
        expect(onFilterChange).toHaveBeenCalledWith({
            "$.recordNo": "R-0002"
        });

        await unmount();
    });

    it("supports controlled filters from outside", async () => {
        const onFilterChange = mock.fn();
        const { rerender, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                filterBar
                filters={{ "$.recordNo": "R-0001" }}
                onFilterChange={onFilterChange}
                renderDefaultFilterEditor={renderDefaultFilterEditor}
            />
        );

        const inputBefore = screen.getByLabelText("table-filter-input-0") as HTMLInputElement;
        expect(inputBefore.value).toBe("R-0001");

        await rerender(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                filterBar
                filters={{ "$.recordNo": "R-0003" }}
                onFilterChange={onFilterChange}
                renderDefaultFilterEditor={renderDefaultFilterEditor}
            />
        );

        const inputAfter = screen.getByLabelText("table-filter-input-0") as HTMLInputElement;
        expect(inputAfter.value).toBe("R-0003");

        await changeInputValue(inputAfter, "R-0002");

        expect(onFilterChange).toHaveBeenCalledWith({
            "$.recordNo": "R-0002"
        });

        await unmount();
    });

    it("supports custom filter editor", async () => {
        const columnsWithCustomFilterEditor: ColumnType<DemoRow>[] = [
            {
                ...groupedColumns[0],
                filterEditor: ({ onValueChange }) => {
                    return (
                        <button
                            type="button"
                            onClick={() => {
                                onValueChange("R-0003");
                            }}
                        >
                            只看R-0003
                        </button>
                    );
                }
            },
            ...groupedColumns.slice(1)
        ];

        const onFilterChange = mock.fn();
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={columnsWithCustomFilterEditor}
                rows={buildRows()}
                filterBar
                onFilterChange={onFilterChange}
            />
        );

        await fireEvent.click(screen.getByText("只看R-0003"));

        const textAfter = container.textContent ?? "";
        expect(textAfter).toContain("R-0001");
        expect(textAfter).toContain("R-0003");
        expect(textAfter).toContain("R-0002");
        expect(onFilterChange).toHaveBeenCalledWith({
            "$.recordNo": "R-0003"
        });

        await unmount();
    });

    it("supports external renderDefaultFilterEditor", async () => {
        const onFilterChange = mock.fn();

        const { unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                filterBar
                onFilterChange={onFilterChange}
                renderDefaultFilterEditor={({ columnIndex, value, onValueChange }) => {
                    return (
                        <button
                            type="button"
                            aria-label={`default-filter-editor-${columnIndex}`}
                            onClick={() => {
                                onValueChange("R-0002");
                            }}
                        >
                            {value === "" ? "设置默认过滤" : `默认过滤:${value}`}
                        </button>
                    );
                }}
            />
        );

        await fireEvent.click(screen.getByLabelText("default-filter-editor-0"));

        expect(onFilterChange).toHaveBeenCalledWith({
            "$.recordNo": "R-0002"
        });

        await unmount();
    });

    it("renders empty filter cell when no filter editor is provided", async () => {
        const { unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                filterBar
            />
        );

        expect(screen.queryByLabelText("table-filter-input-0")).toBeNull();

        await unmount();
    });

    it("supports custom filter cell className", async () => {
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={groupedColumns}
                rows={buildRows()}
                filterBar
                filterCellClassName="custom-filter-cell"
            />
        );

        expect(container.querySelector(".custom-filter-cell")).not.toBeNull();

        await unmount();
    });

    it("supports column-level filter cell className", async () => {
        const columnsWithFilterCellClassName: ColumnType<DemoRow>[] = [
            {
                ...groupedColumns[0],
                filterCellClassName: "column-filter-cell"
            },
            ...groupedColumns.slice(1)
        ];

        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={columnsWithFilterCellClassName}
                rows={buildRows()}
                filterBar
                filterCellClassName="global-filter-cell"
            />
        );

        const cell = container.querySelector(".column-filter-cell");
        expect(cell).not.toBeNull();
        expect(cell?.classList.contains("global-filter-cell")).toBe(true);

        await unmount();
    });

    const expansionColumns: ColumnType<DemoRow>[] = [
        { title: "记录号", name: "$.recordNo", width: 120 },
        { title: "城市", name: "$.city", width: 120 }
    ];

    it("renders expanded content only for rows in expandedRowKeys", async () => {
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={expansionColumns}
                rows={buildRows()}
                expandedRowRender={(row) => <div>{`详情-${row.dataRef.recordNo}`}</div>}
                expandedRowKeys={new Set(["1"])}
            />
        );

        const text = container.textContent ?? "";
        expect(text).toContain("详情-R-0001");
        expect(text).not.toContain("详情-R-0002");

        await unmount();
    });

    it("toggles expansion via icon click and emits onExpandedRowKeysChange", async () => {
        const onExpandedRowKeysChange = mock.fn();

        const { unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={expansionColumns}
                rows={buildRows()}
                expandedRowRender={(row) => <div>{`详情-${row.dataRef.recordNo}`}</div>}
                onExpandedRowKeysChange={onExpandedRowKeysChange}
            />
        );

        const expandButtons = screen.getAllByLabelText(localeMessages['zh-CN'].table.expandRow);
        expect(expandButtons.length).toBe(3);
        await fireEvent.click(expandButtons[0]);

        expect(onExpandedRowKeysChange).toHaveBeenCalledTimes(1);
        const nextKeys = onExpandedRowKeysChange.calls.calls[0][0] as Set<string>;
        expect(nextKeys.has("1")).toBe(true);

        await unmount();
    });

    it("uncontrolled expansion shows content after clicking the expand icon", async () => {
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={expansionColumns}
                rows={buildRows()}
                expandedRowRender={(row) => <div>{`详情-${row.dataRef.recordNo}`}</div>}
            />
        );

        expect(container.textContent ?? "").not.toContain("详情-R-0001");
        await fireEvent.click(screen.getAllByLabelText(localeMessages['zh-CN'].table.expandRow)[0]);
        expect(container.textContent ?? "").toContain("详情-R-0001");

        await unmount();
    });

    it("hides the expand icon for rows disabled by isRowExpandable", async () => {
        const { unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={expansionColumns}
                rows={buildRows()}
                expandedRowRender={(row) => <div>{`详情-${row.dataRef.recordNo}`}</div>}
                isRowExpandable={(row) => row.id !== "2"}
            />
        );

        // 三行中第 2 行禁用展开，故仅 2 个展开按钮
        expect(screen.getAllByLabelText(localeMessages['zh-CN'].table.expandRow).length).toBe(2);

        await unmount();
    });

    it("recomputes expansion when isRowExpandable changes without changing rows", async () => {
        const rows = buildRows();
        const expandedRowKeys = new Set<Key>(["1"]);
        const renderExpansion = (isRowExpandable: (row: DemoRow) => boolean) => (
            <Table
                width={700}
                height={260}
                columns={expansionColumns}
                rows={rows}
                expandedRowRender={(row) => <div>{`详情-${row.dataRef.recordNo}`}</div>}
                expandedRowKeys={expandedRowKeys}
                isRowExpandable={isRowExpandable}
            />
        );
        const { container, rerender, unmount } = await renderTable(renderExpansion(() => false));

        expect(container.textContent).not.toContain("详情-R-0001");
        await rerender(renderExpansion(() => true));
        expect(container.textContent).toContain("详情-R-0001");

        await unmount();
    });

    it("recomputes tree rows when getChildRows changes", async () => {
        const [root, child] = buildRows();
        const treeColumns: ColumnType<DemoRow>[] = [{ title: "记录号", name: "$.recordNo", width: 120 }];
        const { container, rerender, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={treeColumns}
                rows={[root]}
                treeData
                defaultTreeExpandAll
                getChildRows={() => []}
            />
        );

        expect(container.textContent).not.toContain("R-0002");
        await rerender(
            <Table
                width={700}
                height={260}
                columns={treeColumns}
                rows={[root]}
                treeData
                defaultTreeExpandAll
                getChildRows={(row) => row.id === root.id ? [child] : []}
            />
        );
        expect(container.textContent).toContain("R-0002");

        const labels = localeMessages['zh-CN'].table;
        const collapse = screen.getByRole('button', { name: labels.collapseChildren });
        expect(collapse.getAttribute('aria-expanded')).toBe('true');
        await fireEvent.click(collapse);
        expect(screen.getByRole('button', { name: labels.expandChildren }).getAttribute('aria-expanded')).toBe('false');

        await unmount();
    });

    it("counts repeated keyword matches without materializing one entry per occurrence", async () => {
        const onMatchCountChange = mock.fn();
        const keywordRows: DemoRow[] = buildRows().map((row, index) => ({
            ...row,
            dataRef: { ...row.dataRef, recordNo: index === 0 ? "aaaa" : "none" }
        }));
        const { unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={[{ title: "记录号", name: "$.recordNo", width: 120 }]}
                rows={keywordRows}
                highlightKeyword="aa"
                activeMatchIndex={1}
                onMatchCountChange={onMatchCountChange}
            />
        );

        expect(onMatchCountChange).toHaveBeenLastCalledWith(2);
        await unmount();
    });

    // ====== 行事件（onRowClick / onRowDoubleClick） ======
    const rowEventColumns: ColumnType<DemoRow>[] = [
        { title: "记录号", name: "$.recordNo", width: 120 },
        { title: "城市", name: "$.city", width: 120 }
    ];

    const getRow = (container: HTMLElement, rowIndex: number): HTMLElement => {
        const row = container.querySelector<HTMLElement>(`[data-row-index="${rowIndex}"]`);
        if (!row) throw new Error(`row ${rowIndex} not found`);
        return row;
    };

    const getCell = (container: HTMLElement, rowIndex: number, columnIndex: number): HTMLElement => {
        const cell = getRow(container, rowIndex).querySelector<HTMLElement>(`[data-col-index="${columnIndex}"]`);
        if (!cell) throw new Error(`cell ${rowIndex},${columnIndex} not found`);
        return cell;
    };

    it("emits onRowClick with the row and its index", async () => {
        const onRowClick = mock.fn();
        const { container, unmount } = await renderTable(
            <Table width={700} height={260} columns={rowEventColumns} rows={buildRows()} onRowClick={onRowClick} />
        );

        await fireEvent.click(getRow(container, 1));

        expect(onRowClick).toHaveBeenCalledTimes(1);
        const [row, rowIndex] = onRowClick.calls.calls[0] as [DemoRow, number];
        expect(row.id).toBe("2");
        expect(rowIndex).toBe(1);

        await unmount();
    });

    it("emits onRowDoubleClick with the row and its index", async () => {
        const onRowDoubleClick = mock.fn();
        const { container, unmount } = await renderTable(
            <Table width={700} height={260} columns={rowEventColumns} rows={buildRows()} onRowDoubleClick={onRowDoubleClick} />
        );

        await fireMouseEvent("dblclick", getRow(container, 2));

        expect(onRowDoubleClick).toHaveBeenCalledTimes(1);
        const [row, rowIndex] = onRowDoubleClick.calls.calls[0] as [DemoRow, number];
        expect(row.id).toBe("3");
        expect(rowIndex).toBe(2);

        await unmount();
    });

    it("does not emit onRowClick when clicking the row-selection checkbox", async () => {
        const onRowClick = mock.fn();
        const onChange = mock.fn();
        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={rowEventColumns}
                rows={buildRows()}
                rowSelection={{ type: "checkbox", onSelectedRowIdsChange: onChange }}
                onRowClick={onRowClick}
            />
        );

        const checkbox = getRow(container, 0).querySelector("input");
        expect(checkbox).not.toBeNull();
        expect(getRow(container, 0).getAttribute('aria-selected')).toBe('false');
        await fireEvent.click(checkbox as HTMLInputElement);

        // 复选框消费了这次点击：行选中生效，行点击不触发
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onRowClick).not.toHaveBeenCalled();
        expect(getRow(container, 0).getAttribute('aria-selected')).toBe('true');

        // Compact selection owns the complete cell without overlapping adjacent rows.
        await fireEvent.click(getRow(container, 0).querySelector('[data-table-selection-cell]')!);
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onRowClick).not.toHaveBeenCalled();
        expect(getRow(container, 0).getAttribute('aria-selected')).toBe('false');

        await unmount();
    });

    it("does not emit onRowClick when clicking the expand icon", async () => {
        const onRowClick = mock.fn();
        const onExpandedRowKeysChange = mock.fn();
        const { unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={rowEventColumns}
                rows={buildRows()}
                expandedRowRender={(row) => <div>{`详情-${row.dataRef.recordNo}`}</div>}
                onExpandedRowKeysChange={onExpandedRowKeysChange}
                onRowClick={onRowClick}
            />
        );

        await fireEvent.click(screen.getAllByLabelText(localeMessages['zh-CN'].table.expandRow)[0]);

        expect(onExpandedRowKeysChange).toHaveBeenCalledTimes(1);
        expect(onRowClick).not.toHaveBeenCalled();

        await unmount();
    });

    it("does not emit onRowClick when clicking a button rendered inside a cell", async () => {
        const onRowClick = mock.fn();
        const onAction = mock.fn();
        const columnsWithButton: ColumnType<DemoRow>[] = [
            ...rowEventColumns,
            {
                title: "操作",
                name: "$.action",
                width: 100,
                render: () => (
                    <button type="button" onClick={() => onAction()}>删除</button>
                )
            }
        ];

        const { unmount } = await renderTable(
            <Table width={700} height={260} columns={columnsWithButton} rows={buildRows()} onRowClick={onRowClick} />
        );

        await fireEvent.click(screen.getAllByText("删除")[0]);

        expect(onAction).toHaveBeenCalledTimes(1);
        expect(onRowClick).not.toHaveBeenCalled();

        await unmount();
    });

    it("does not emit onRowClick after a cell drag-selection", async () => {
        const onRowClick = mock.fn();
        const { container, unmount } = await renderTable(
            <Table width={700} height={260} columns={rowEventColumns} rows={buildRows()} onRowClick={onRowClick} />
        );

        const row = getRow(container, 0);
        // 按下后拖出 40px 再抬起：这是一次拖选，不是点击
        await fireMouseEvent("mousedown", row, { clientX: 10, clientY: 10 });
        await fireEvent.click(row, { clientX: 50, clientY: 10 });

        expect(onRowClick).not.toHaveBeenCalled();

        // 原地按下抬起仍是正常点击
        await fireMouseEvent("mousedown", row, { clientX: 10, clientY: 10 });
        await fireEvent.click(row, { clientX: 11, clientY: 10 });
        expect(onRowClick).toHaveBeenCalledTimes(1);

        await unmount();
    });

    it("does not emit onRowDoubleClick when a cell enters edit mode (editType=cell)", async () => {
        const onRowDoubleClick = mock.fn();
        const editableColumns: ColumnType<DemoRow>[] = [
            {
                title: "记录号",
                name: "$.recordNo",
                width: 120,
                editRender: ({ editorValue, onEditorValueChange }) => (
                    <input value={String(editorValue ?? "")} onInput={(e) => onEditorValueChange(e.currentTarget.value)} />
                )
            },
            { title: "城市", name: "$.city", width: 120 }
        ];

        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={editableColumns}
                rows={buildRows()}
                editType="cell"
                onRowDoubleClick={onRowDoubleClick}
            />
        );

        // 双击可编辑单元格：该次双击被单元格编辑消费，不冒泡为行双击
        await fireMouseEvent("dblclick", getCell(container, 0, 0));
        expect(onRowDoubleClick).not.toHaveBeenCalled();

        // 双击不可编辑的单元格：无人消费，正常上报行双击
        await fireMouseEvent("dblclick", getCell(container, 1, 1));
        expect(onRowDoubleClick).toHaveBeenCalledTimes(1);

        await unmount();
    });

    it("keeps cell editor state attached to row id and column name after row and column reorder", async () => {
        const rows = buildRows();
        const recordColumn: ColumnType<DemoRow> = {
            title: "记录号",
            name: "$.recordNo",
            width: 120,
            editRender: ({ row, editorValue, onEditorValueChange }) => (
                <input
                    aria-label={`editor-${String(row.id)}`}
                    value={String(editorValue ?? row.dataRef.recordNo)}
                    onInput={(event) => onEditorValueChange(event.currentTarget.value)}
                />
            )
        };
        const cityColumn: ColumnType<DemoRow> = { title: "城市", name: "$.city", width: 120 };

        const { container, updateProps, unmount } = await renderComponent(Table<DemoRow>, {
            width: 700, height: 260, columns: [recordColumn, cityColumn], rows, editType: "cell",
        });

        await fireMouseEvent("dblclick", getCell(container, 0, 0));
        await changeInputValue(screen.getByLabelText("editor-1"), "draft-for-row-1");

        await updateProps({
            width: 700, height: 260, columns: [cityColumn, recordColumn], rows: [...rows].reverse(), editType: "cell",
        });

        const movedEditor = getCell(container, 2, 1).querySelector<HTMLInputElement>('input');
        expect(movedEditor?.value).toBe("draft-for-row-1");
        expect(getCell(container, 0, 1).querySelector('input')).toBeNull();

        await unmount();
    });

    it("lets row-edit consume the double click instead of emitting onRowDoubleClick (editType=row)", async () => {
        const onRowDoubleClick = mock.fn();
        const onEditingRowIdChange = mock.fn();
        const editableColumns: ColumnType<DemoRow>[] = [
            {
                title: "记录号",
                name: "$.recordNo",
                width: 120,
                editRender: ({ editorValue, onEditorValueChange }) => (
                    <input value={String(editorValue ?? "")} onInput={(e) => onEditorValueChange(e.currentTarget.value)} />
                )
            },
            { title: "城市", name: "$.city", width: 120 }
        ];

        const { container, unmount } = await renderTable(
            <Table
                width={700}
                height={260}
                columns={editableColumns}
                rows={buildRows()}
                editType="row"
                onEditingRowIdChange={onEditingRowIdChange}
                onRowDoubleClick={onRowDoubleClick}
            />
        );

        await fireMouseEvent("dblclick", getRow(container, 0));

        // 行编辑优先：进入编辑态，且不再上报行双击
        expect(onEditingRowIdChange).toHaveBeenCalledWith("1");
        expect(onRowDoubleClick).not.toHaveBeenCalled();

        await unmount();
    });

    it.each(['确定', '取消'])("returns focus to its keyboard grid after %s removes the focused action", async action => {
        const columns: ColumnType<DemoRow>[] = [{ title: '记录号', name: '$.recordNo', width: 120,
            editRender: () => <input aria-label="编辑记录号" /> }];
        const rowClick = mock.fn();
        const keyDown = mock.fn();
        const commit = mock.fn();
        const cancel = mock.fn();
        const view = await renderTable(<Table width={700} height={260} columns={columns} rows={buildRows()}
            editType="row" defaultEditingRowId="1" onRowCommit={commit} onRowCancel={cancel} onRowClick={rowClick} onKeyDown={keyDown} />);
        const grid = view.container.querySelector<HTMLElement>('[role="grid"]')!;
        const button = screen.getByRole('button', { name: action });
        await (() => button.focus())(); flushSync();
        await fireEvent.keyDown(button, { key: 'Enter' });
        expect(keyDown).not.toHaveBeenCalled();
        await fireEvent.click(button);
        expect(view.container.querySelector('[data-table-row-edit-actions]')).toBeNull();
        expect(document.activeElement).toBe(grid);
        expect(rowClick).not.toHaveBeenCalled();
        expect(action === '确定' ? commit : cancel).toHaveBeenCalledTimes(1);
        expect(action === '确定' ? cancel : commit).not.toHaveBeenCalled();
        await view.unmount();
    });

    it('keeps focus on a row action when a controlled owner rejects ending the edit', async () => {
        const columns: ColumnType<DemoRow>[] = [{ title: '记录号', name: '$.recordNo', width: 120,
            editRender: () => <input aria-label="编辑记录号" /> }];
        const changed = mock.fn();
        const commit = mock.fn();
        const view = await renderTable(<Table width={700} height={260} columns={columns} rows={buildRows()}
            editType="row" editingRowId="1" onEditingRowIdChange={changed} onRowCommit={commit} />);
        const button = screen.getByRole('button', { name: '确定' });
        await (() => button.focus())(); flushSync();
        await fireEvent.click(button);
        expect(button.isConnected).toBe(true);
        expect(document.activeElement).toBe(button);
        expect(changed).toHaveBeenCalledWith(null);
        expect(commit).toHaveBeenCalledTimes(1);
        await view.unmount();
    });

    it('preserves application focus chosen while committing and does not focus an obsolete Table host', async () => {
        const columns: ColumnType<DemoRow>[] = [{ title: '记录号', name: '$.recordNo', width: 120,
            editRender: () => <input aria-label="编辑记录号" /> }];
        let outside: HTMLElement | null = null;
        const view = await renderTable(<>
            <button ref={element => { outside = element; }}>下一步</button>
            <Table width={700} height={260} columns={columns} rows={buildRows()} editType="row" defaultEditingRowId="1"
                onRowCommit={() => outside?.focus()} />
        </>);
        const confirm = screen.getByRole('button', { name: '确定' });
        await (() => confirm.focus())(); flushSync();
        await fireEvent.click(confirm);
        expect(document.activeElement).toBe(outside);
        await view.unmount();

        function ReplacingHost() {
            const [finished, setFinished] = useState(false);
            return () => finished ? <button ref={node => { node?.focus(); }}>完成后的入口</button>
                : <Table width={700} height={260} columns={columns} rows={buildRows()} editType="row" defaultEditingRowId="1"
                    onRowCommit={() => setFinished(true)} />;
        }
        const replaced = await renderTable(<ReplacingHost />);
        const oldGrid = replaced.container.querySelector<HTMLElement>('[role="grid"]')!;
        const button = screen.getByRole('button', { name: '确定' });
        await (() => button.focus())(); flushSync();
        await fireEvent.click(button);
        expect(oldGrid.isConnected).toBe(false);
        expect(document.activeElement).toBe(screen.getByRole('button', { name: '完成后的入口' }));
        await replaced.unmount();
    });

    it("clears the previous draft when controlled row editing switches to another row", async () => {
        const editableColumns: ColumnType<DemoRow>[] = [{
            title: "记录号",
            name: "$.recordNo",
            width: 120,
            editRender: ({ row, editorValue, onEditorValueChange }) => (
                <input
                    aria-label={`row-editor-${String(row.id)}`}
                    value={String(editorValue ?? row.dataRef.recordNo)}
                    onInput={(event) => onEditorValueChange(event.currentTarget.value)}
                />
            )
        }];
        const rows = buildRows();
        const { rerender, unmount } = await renderTable(
            <Table width={700} height={260} columns={editableColumns} rows={rows} editType="row" editingRowId="1" />
        );

        await changeInputValue(screen.getByLabelText("row-editor-1"), "draft-for-row-1");
        await rerender(
            <Table width={700} height={260} columns={editableColumns} rows={rows} editType="row" editingRowId="2" />
        );

        expect((screen.getByLabelText("row-editor-2") as HTMLInputElement).value).toBe("R-0002");
        await unmount();
    });

    it("emits onRowClick via keyboard Enter on the anchored row", async () => {
        const onRowClick = mock.fn();
        const { container, unmount } = await renderTable(
            <Table width={700} height={260} columns={rowEventColumns} rows={buildRows()} onRowClick={onRowClick} />
        );

        // 没有锚点单元格时，Enter 不应触发
        await fireKeyboardEvent("keydown", window, { key: "Enter" });
        expect(onRowClick).not.toHaveBeenCalled();

        // 点选第 2 行的单元格建立锚点后，Enter 触发该行的行点击
        await fireMouseEvent("mousedown", getCell(container, 1, 1));
        await fireKeyboardEvent("keydown", window, { key: "Enter" });

        expect(onRowClick).toHaveBeenCalledTimes(1);
        const [row, rowIndex] = onRowClick.calls.calls[0] as [DemoRow, number];
        expect(row.id).toBe("2");
        expect(rowIndex).toBe(1);

        await unmount();
    });

    it("routes global keyboard actions only to the last active table", async () => {
        const firstRowClick = mock.fn();
        const secondRowClick = mock.fn();
        const firstCopy = mock.fn();
        const secondCopy = mock.fn();
        const { unmount } = await renderTable(
            <>
                <Table
                    data-testid="first-table"
                    width={700}
                    height={260}
                    columns={rowEventColumns}
                    rows={buildRows()}
                    onRowClick={firstRowClick}
                    onCopy={firstCopy}
                />
                <Table
                    data-testid="second-table"
                    width={700}
                    height={260}
                    columns={rowEventColumns}
                    rows={buildRows()}
                    onRowClick={secondRowClick}
                    onCopy={secondCopy}
                />
            </>
        );

        const firstTable = screen.getByTestId("first-table");
        const secondTable = screen.getByTestId("second-table");

        await fireMouseEvent("mousedown", getCell(firstTable, 0, 0));
        await fireMouseEvent("mouseup", window);
        await fireMouseEvent("mousedown", getCell(secondTable, 1, 1));
        await fireMouseEvent("mouseup", window);

        await fireKeyboardEvent("keydown", window, { key: "Enter" });
        await fireKeyboardEvent("keydown", window, { key: "c", ctrlKey: true });

        expect(firstRowClick).not.toHaveBeenCalled();
        expect(secondRowClick).toHaveBeenCalledTimes(1);
        expect(firstCopy).not.toHaveBeenCalled();
        expect(secondCopy).toHaveBeenCalledTimes(1);

        await unmount();
    });

    it("adds the clickable affordance class only when a row event is provided", async () => {
        const countRowClasses = async (element: Mountable): Promise<number> => {
            const { container, unmount } = await renderTable(element);
            const classes = getRow(container, 0).className.split(/\s+/).filter(Boolean).length;
            await unmount();
            return classes;
        };

        // 纯展示的表格不得伪造交互暗示（无 pointer / hover）；传入 onRowClick 后才多出可点击样式类
        const plain = await countRowClasses(
            <Table width={700} height={260} columns={rowEventColumns} rows={buildRows()} />
        );
        const clickable = await countRowClasses(
            <Table width={700} height={260} columns={rowEventColumns} rows={buildRows()} onRowClick={mock.fn()} />
        );

        expect(clickable).toBe(plain + 1);
    });
});
