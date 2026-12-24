import { afterEach, clock, describe, expect, fireEvent, it, mock, render } from "@crab-dev/wake/test/dom";
import type { Mountable } from "@crab-dev/aot-dom";

import Table from "../table.js";
import type { ColumnType, Row } from "../types.js";
import { makeSelectKey } from "../util.js";
import { getDataValueAccessor } from "../valueAccess.js";
import { buildHeaderCellOrigins } from "../hooks/useColumnLayout.js";
import { useKeywordMatch } from "../hooks/useKeywordMatch.js";
import { flushSync, useBeforeUpdate } from "@crab-dev/aot-dom";
import { renderComponent } from "@crab-dev/wake/test/dom";

interface ValueRow extends Row {
    dataRef: { value: number };
}

const fireMouseEvent = (
    type: "mousedown" | "mouseup" | "mouseenter",
    target: EventTarget,
    init: ConstructorParameters<typeof MouseEvent>[1] = {},
) => fireEvent(target as Element, new MouseEvent(type, { bubbles: true, ...init }));

const fireWheelEvent = (
    target: EventTarget,
    init: ConstructorParameters<typeof WheelEvent>[1] = {},
) => fireEvent(target as Element, new WheelEvent("wheel", { bubbles: true, ...init }));

const fireKeyboardEvent = (
    target: EventTarget,
    init: ConstructorParameters<typeof KeyboardEvent>[1] = {},
) => fireEvent(target as Element, new KeyboardEvent("keydown", { bubbles: true, ...init }));



afterEach(() => {
    mock.restoreAll();
});

const getGrid = (container: HTMLElement): HTMLElement => {
    const virtualOuter = container.firstElementChild?.firstElementChild as HTMLElement;
    return virtualOuter.firstElementChild as HTMLElement;
};

async function wheelStep(options: { smoothWheel?: boolean } = {}) {
    const frames: FrameRequestCallback[] = [];
    mock.spyOn(globalThis, "requestAnimationFrame").implement(callback => frames.push(callback));
    const rows = Array.from({ length: 100 }, (_, id) => ({ id, height: 40, dataRef: { value: id } }));
    const columns = [{ name: "$.value", title: "值", width: 120 }];
    const { container } = await render(
        <Table width={160} height={180} rows={rows} columns={columns} {...options} />
    );
    const grid = getGrid(container);
    mock.spyOn(performance, "now").implement(() => 0);
    await fireWheelEvent(grid, { deltaY: 120, cancelable: true });
    const frame = (time: number) => flushSync(() => { frames.splice(0).forEach(callback => callback(time)); });
    return { grid, frame };
}

describe("Table performance regressions", () => {
    it("only reads default content when a custom renderer requests it", async () => {
        const reads = mock.fn(() => "original");
        const rows = [{ id: 1, dataRef: { get left() { return reads(); }, get right() { return reads(); } } }];
        const { container } = await render(<Table width={260} height={130} rows={rows} columns={[
            { name: "$.left", title: "Left", width: 120, render: () => "replacement" },
            { name: "$.right", title: "Right", width: 120, render: props => {
                const original = props.originalElement;
                expect(props.originalElement).toBe(original);
                return original;
            } },
        ]} />);
        expect(container.textContent).toContain("replacement");
        expect(container.textContent).toContain("original");
        expect(reads).toHaveBeenCalledTimes(1);
    });

    it("skips unused read-only values in cell mode and indexed selection columns", async () => {
        const reads = mock.fn(() => "unused");
        const rows = [{ id: 1, dataRef: { get left() { return reads(); }, get __rc_table_selection__() { return reads(); } } }];
        const local = await render(<Table width={260} height={130} rows={rows} editType="cell"
            columns={[{ name: "$.left", title: "Left", render: () => "replacement" }]} />);
        expect(local.container.textContent).toContain("replacement");
        const remote = await render(<Table width={260} height={130} indexedRows={{ count: 1, rows: new Map([[0, rows[0]]]) }}
            rowSelection={{ type: "checkbox" }} columns={[{ name: "$.id", title: "ID" }]} />);
        expect(remote.container.querySelector("[data-table-selection-cell]")).toBeTruthy();
        expect(reads).toHaveBeenCalledTimes(0);
    });

    it("samples derived column and row props once per update", async () => {
        const reads = { columns: 0, rows: 0 };
        const list = (value: number): ValueRow[] => {
            if (++reads.rows > 10) throw new Error("Row reads scale with cell count");
            return [{ id: "first", dataRef: { value } }];
        };
        const layout = (width: number): ColumnType<ValueRow>[] => {
            if (++reads.columns > 10) throw new Error("Column reads scale with cell count");
            return [{ name: "value", title: "Width " + width, width }];
        };
        const Fixture = (props: { width: number }) =>
            <Table width={360} height={160} columns={layout(props.width)} rows={list(props.width)} />;
        const view = await renderComponent(Fixture, { width: 100 });
        expect(view.container.textContent).toContain("Width 100");
        expect(view.container.querySelector('[data-row-index="0"]')?.textContent).toContain("100");
        const initial = { ...reads };
        await view.updateProps({ width: 130 });
        expect(view.container.textContent).toContain("Width 130");
        expect(view.container.querySelector('[data-row-index="0"]')?.textContent).toContain("130");
        expect(reads).toEqual({ columns: initial.columns + 1, rows: initial.rows + 1 });
        await view.unmount();
    });

    it("does not schedule a search update for an empty keyword", async () => {
        const rows = [{ id: "first", dataRef: { value: 42 } }];
        const columns = [{ name: "value", title: "Value", width: 100 }];
        const onMatchCountChange = mock.fn();
        const skipCellSet = new Set<string>();
        const getCellKey = () => "0:0";
        let reads = 0;
        const Fixture = (props: { keyword?: string }) => {
            useBeforeUpdate(() => { reads++; });
            useKeywordMatch({
                highlightKeyword: props.keyword, displayRows: rows, bottomColumns: columns, skipCellSet, getCellKey,
                reservedTopPx: 0, fixedLeftWidth: 0, onMatchCountChange,
            });
            return null;
        };
        const view = await renderComponent(Fixture, { keyword: " " });
        expect(onMatchCountChange).toHaveBeenLastCalledWith(0);
        expect(reads).toBe(0);
        await view.updateProps({ keyword: "42" });
        expect(onMatchCountChange).toHaveBeenLastCalledWith(1);
        await view.updateProps({ keyword: "" });
        expect(onMatchCountChange).toHaveBeenLastCalledWith(0);
        await view.unmount();
    });

    it("eases wheel steps by default", async () => {
        const { grid, frame } = await wheelStep();
        await frame(70);
        expect(grid.scrollTop).toBe(105);
        await frame(140);
        expect(grid.scrollTop).toBe(120);
    });

    it("applies wheel steps in one frame when smoothWheel is false", async () => {
        const { grid, frame } = await wheelStep({ smoothWheel: false });
        await frame(16);
        expect(grid.scrollTop).toBe(120);
    });

    it("does not rerender retained cells, headers, or summary values during vertical scroll", async () => {
        const frames: FrameRequestCallback[] = [];
        mock.spyOn(globalThis, "requestAnimationFrame").implement((callback) => {
            frames.push(callback);
            return frames.length;
        });
        const flushFrames = () => flushSync(() => {
            frames.splice(0).forEach(callback => callback(performance.now()));
        });

        let headerRenderCount = 0;
        const HeaderProbe = () => {
            headerRenderCount += 1;
            return <>编号</>;
        };
        const renderCell = mock.fn(({ row }: { row: ValueRow }) => String(row.dataRef.value));
        const renderSummary = mock.fn(({ rows }: { rows: Row[] }) => rows.length);
        const rowReads: number[] = [];
        const rows: ValueRow[] = Array.from({ length: 100 }, (_, index) => ({
            get id() { rowReads.push(index); return index; },
            height: 40,
            dataRef: { value: index },
        }));
        const columns: ColumnType<ValueRow>[] = [{
            name: "value",
            title: <HeaderProbe /> as unknown as string,
            width: 120,
            render: renderCell,
            summaryRender: renderSummary,
        }];

        const { container, unmount } = await render(
            <Table width={160} height={180} headerRowHeight={40} summaryRowHeight={40} rows={rows} columns={columns} showSummary />
        );
        await flushFrames();
        const initialCellRenders = renderCell.calls.calls.length;
        const initialHeaderRenders = headerRenderCount;
        expect(renderSummary).toHaveBeenCalledTimes(1);

        // 小幅滚动不跨越虚拟行边界，但仍会更新 RcVirtual 的 scroll state。
        await fireWheelEvent(getGrid(container), { deltaY: 5 });
        await flushFrames();

        expect(renderCell).toHaveBeenCalledTimes(initialCellRenders);
        expect(headerRenderCount).toBe(initialHeaderRenders);
        expect(renderSummary).toHaveBeenCalledTimes(1);

        // 跨过一行边界时只允许新进入 overscan 窗口的行执行 render，保留行不能集体重渲染。
        const retained = new Map([...container.querySelectorAll("[data-row-index]")]
            .map(row => [Number(row.getAttribute("data-row-index")), row]));
        const observed: MutationRecord[] = [];
        const mutations = new MutationObserver(records => observed.push(...records));
        for (const row of retained.values()) {
            mutations.observe(row, { attributes: true, characterData: true, childList: true, subtree: true });
        }
        rowReads.length = 0;
        await fireWheelEvent(getGrid(container), { deltaY: 35 });
        await flushFrames();
        expect(renderCell.calls.calls.length - initialCellRenders).toBeLessThanOrEqual(2);
        expect(rowReads.some(index => retained.has(index))).toBe(false);
        const records = [...observed, ...mutations.takeRecords()];
        mutations.disconnect();
        expect(records.some(record => container.contains(record.target))).toBe(false);
        for (const row of container.querySelectorAll("[data-row-index]")) {
            const previous = retained.get(Number(row.getAttribute("data-row-index")));
            if (previous) expect(row).toBe(previous);
        }
        expect(headerRenderCount).toBe(initialHeaderRenders);
        expect(renderSummary).toHaveBeenCalledTimes(1);
        await unmount();
    });

    it("keeps column layout and ordinary cells stable across controlled row-selection changes", async () => {
        const renderCell = mock.fn(({ row }: { row: ValueRow }) => String(row.dataRef.value));
        const renderSummary = mock.fn(() => "total");
        const rows: ValueRow[] = Array.from({ length: 20 }, (_, index) => ({ id: index, dataRef: { value: index } }));
        const columns: ColumnType<ValueRow>[] = [{
            name: "value",
            title: "值",
            width: 100,
            render: renderCell,
            summaryRender: renderSummary,
        }];

        const { updateProps, unmount } = await renderComponent(
            Table<ValueRow>, { width: 180, height: 180, rows: rows, columns: columns, showSummary: true, rowSelection: { type: "checkbox", selectedRowIds: new Set<number>(), getDisabled: () => false } }
        );
        const initialCellRenders = renderCell.calls.calls.length;
        expect(renderSummary).toHaveBeenCalledTimes(1);

        await updateProps(
            { width: 180, height: 180, rows: rows, columns: columns, showSummary: true, rowSelection: { type: "checkbox", selectedRowIds: new Set([0]), getDisabled: () => false } }
        );

        expect(renderCell).toHaveBeenCalledTimes(initialCellRenders);
        expect(renderSummary).toHaveBeenCalledTimes(1);
        await unmount();
    });

    it("materializes a drag rectangle only when the pointer is released", async () => {
        mock.spyOn(globalThis, "requestAnimationFrame").implement((callback) => {
            callback(performance.now());
            return 1;
        });
        const onSelectCellsChange = mock.fn();
        const rows: Row[] = Array.from({ length: 20 }, (_, index) => ({ id: index, dataRef: { value: index } }));
        const columns: ColumnType<Row>[] = Array.from({ length: 20 }, (_, index) => ({
            name: `c${index}`,
            title: `C${index}`,
            width: 40,
        }));
        const { container, unmount } = await render(
            <Table
                width={900}
                height={1100}
                rows={rows}
                columns={columns}
                onSelectCellsChange={onSelectCellsChange}
            />
        );
        const firstCell = container.querySelector<HTMLElement>('[data-row-index="0"] [data-col-index="0"]')!;
        const lastCell = container.querySelector<HTMLElement>('[data-row-index="19"] [data-col-index="19"]')!;

        await fireMouseEvent("mousedown", firstCell, { button: 0, buttons: 1 });
        await fireMouseEvent("mouseenter", lastCell, { buttons: 1 });
        expect(onSelectCellsChange).not.toHaveBeenCalled();

        await fireMouseEvent("mouseup", window);
        expect(onSelectCellsChange).toHaveBeenCalledTimes(1);
        expect(onSelectCellsChange.calls.calls[0]?.[0]).toHaveLength(400);
        await unmount();
    });

    it("copies selected cells with indexed row lookup", async () => {
        let idReadCount = 0;
        const rows: Row[] = Array.from({ length: 100 }, (_, index) => {
            const row = { dataRef: { value: index } } as Row;
            Object.defineProperty(row, "id", {
                enumerable: true,
                get: () => {
                    idReadCount += 1;
                    return index;
                },
            });
            return row;
        });
        const selectedCells = Array.from({ length: 20 }, () => makeSelectKey(99, 0));
        const onCopy = mock.fn();
        const { container, unmount } = await render(
            <Table
                width={140}
                height={140}
                rows={rows}
                columns={[{ name: "value", title: "值", width: 100 }]}
                selectCells={selectedCells}
                onCopy={onCopy}
            />
        );
        idReadCount = 0;
        await fireMouseEvent("mousedown", container.firstElementChild as HTMLElement);
        await fireKeyboardEvent(window, { key: "c", ctrlKey: true });

        expect(onCopy).toHaveBeenCalledTimes(1);
        expect(onCopy.calls.calls[0]?.[0]).toHaveLength(selectedCells.length);
        expect(idReadCount).toBeLessThanOrEqual(selectedCells.length + 2);
        await unmount();
    });

    it("cancels an obsolete chunked keyword scan", async () => {
        await clock.fake();
        try {
            const columns: ColumnType<Row>[] = Array.from({ length: 60 }, (_, index) => ({
                name: `c${index}`,
                title: `C${index}`,
                width: 50,
            }));
            const rows: Row[] = Array.from({ length: 100 }, (_, rowIndex) => ({
                id: rowIndex,
                dataRef: Object.fromEntries(columns.map((_, columnIndex) => [
                    `c${columnIndex}`,
                    columnIndex === 59 ? "latest" : "stale",
                ])),
            }));
            const onMatchCountChange = mock.fn();
            const KeywordTable = (props: { keyword: string }): Mountable => (
                <Table
                    width={180}
                    height={160}
                    rows={rows}
                    columns={columns}
                    highlightKeyword={props.keyword}
                    onMatchCountChange={onMatchCountChange}
                />
            );
            const { updateProps, unmount } = await renderComponent(KeywordTable, { keyword: "stale" });
            await updateProps({ keyword: "latest" });

            await (async () => {
                await clock.advanceBy(10_000);
            })(); flushSync();

            expect(onMatchCountChange).not.toHaveBeenCalledWith(5_900);
            expect(onMatchCountChange).toHaveBeenLastCalledWith(100);
            await unmount();
        } finally {
            await clock.restore();
        }
    });

    it("reuses compiled accessors and precomputes header span origins", async () => {
        const accessor = getDataValueAccessor("$.nested.value");
        expect(getDataValueAccessor("$.nested.value")).toBe(accessor);
        expect(accessor.get({ nested: { value: 42 } })).toBe(42);
        expect(getDataValueAccessor("$.items[1].name").get({ items: [{ name: "a" }, { name: "b" }] })).toBe("b");

        const first = { columnIndex: 0, rowIndex: 0, rowSpan: 0, colSpan: 3 };
        const last = { columnIndex: 4, rowIndex: 0, rowSpan: 0, colSpan: 0 };
        expect(buildHeaderCellOrigins([[first, null, null, null, last]], 5)).toEqual([[0, 0, 0, 0, 4]]);
    });

    it("preserves JSONPath lookups for indexed column names", () => {
        const data = { groups: [[{ value: undefined }, { value: null }], [{ value: 7 }]] };
        expect(getDataValueAccessor("$.groups[0][0].value").getAll(data)).toEqual([undefined]);
        expect(getDataValueAccessor("$.groups[0][1].value").getAll(data)).toEqual([null]);
        expect(getDataValueAccessor("$.groups[0][2].value").getAll(data)).toEqual([]);
        expect(getDataValueAccessor("$.groups[0][0].value").getAll(null)).toEqual([undefined]);
        expect(getDataValueAccessor("groups[1][0].value").get(data)).toBe(7);
        expect(getDataValueAccessor("$.groups[1][0].value").getAll({ groups: Object.create(data.groups) })).toEqual([]);
        expect(getDataValueAccessor("$.groups[*][0].value").getAll(data)).toEqual([undefined, 7]);
    });
});
