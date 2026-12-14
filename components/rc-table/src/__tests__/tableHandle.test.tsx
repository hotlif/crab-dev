import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { render } from "@crab-dev/wake/test/dom";
import Table from '../table.js';
import type { ColumnType, Row, TableHandle, TableScrollToRowOptions } from '../types.js';
import { getRowScrollTop } from '../hooks/useTableHandle.js';
import { flushSync } from "@crab-dev/aot-dom";
import { renderComponent } from "@crab-dev/wake/test/dom";

const columns: ColumnType<Row>[] = [{ name: '$.name', title: 'Name', width: 200 }];
const rows: Row[] = Array.from({ length: 100 }, (_, index) => ({ id: index, dataRef: { name: `Row ${index}` } }));

describe('Table imperative view commands', () => {
    it.each([
        ['start', 300, 40, 0, 300], ['center', 300, 40, 0, 220], ['end', 300, 40, 0, 140],
        ['nearest', 300, 40, 0, 140], ['nearest', 300, 40, 300, 300],
        ['nearest', 300, 40, 320, 300], ['nearest', 300, 40, 120, 140],
        ['nearest', 100, 400, 200, 200], ['nearest', 100, 400, 50, 100],
        ['nearest', 100, 400, 450, 300], ['center', 0, 40, 100, 0], ['start', 960, 40, 0, 800],
    ] satisfies Array<[TableScrollToRowOptions['align'], number, number, number, number]>)('aligns %s at %s with size %s from %s to %s', (align, start, size, current, expected) => {
        expect(getRowScrollTop(start, size, current, 200, 1000, align)).toBe(expected);
    });

    it('keeps a stable handle and locates newly committed rows by typed ID', async () => {
        const ref = ({ current: null as TableHandle | null });
        const selection = mock.fn();
        const view = await renderComponent(Table<Row>, { ref, width: 400, height: 240, rows, columns, onSelectCellsChange: selection });
        const handle = ref.current!;
        let completion!: Promise<boolean>;
        await (() => { completion = handle.scrollToRow('90'); })(); flushSync();
        expect(await completion).toBe(false);
        await (() => { completion = handle.scrollToRow(90, { align: 'center' }); })(); flushSync();
        expect(await completion).toBe(true);
        expect(view.container.textContent).toContain('Row 90');
        await view.updateProps({ ref, width: 400, height: 240, rows: [{ id: 'new', dataRef: { name: 'New row' } }, ...rows], columns, onSelectCellsChange: selection });
        await (() => { completion = handle.scrollToRow('new'); })(); flushSync();
        expect(await completion).toBe(true);
        expect(view.container.textContent).toContain('New row');
        expect(ref.current).toBe(handle);
        expect(selection).not.toHaveBeenCalled();
        await view.unmount();
        expect(ref.current).toBeNull();
        expect(await handle.scrollToRow(0).catch(error => error)).toEqual(expect.objectContaining({ name: 'AbortError' }));
        handle.focus();
    });

    it('does not expand hidden tree or group rows to find a target', async () => {
        const ref = ({ current: null as TableHandle | null });
        const expand = mock.fn();
        const child = { id: 'child', dataRef: { name: 'Child' } };
        const view = await renderComponent(Table<Row>, { ref: ref, width: 400, height: 240, columns: columns, rows: [rows[0]], treeData: true, getChildRows: row => row.id === 0 ? [child] : undefined, onExpandedRowIdsChange: expand });
        let completion!: Promise<boolean>;
        await (() => { completion = ref.current!.scrollToRow('child'); })(); flushSync();
        expect(await completion).toBe(false);
        expect(expand).not.toHaveBeenCalled();
        await view.updateProps({ ref: ref, width: 400, height: 240, columns: columns, rows: rows, groupBy: ['$.name'], expandedGroupIds: new Set() });
        await (() => { completion = ref.current!.scrollToRow(90); })(); flushSync();
        expect(await completion).toBe(false);
    });

    it('rejects superseded and unmounted pending commands without leaving promises pending', async () => {
        const ref = ({ current: null as TableHandle | null });
        const view = await render(<Table ref={ref} width={400} height={240} rows={rows} columns={columns} />);
        let first!: Promise<unknown>;
        let last!: Promise<boolean>;
        await (() => {
            first = ref.current!.scrollToRow(80).catch(error => error);
            last = ref.current!.scrollToRow(10);
        })(); flushSync();
        expect(await first).toEqual(expect.objectContaining({ name: 'AbortError' }));
        expect(await last).toBe(true);
        let unmounted!: Promise<unknown>;
        await (async () => {
            unmounted = ref.current!.scrollToRow(90).catch(error => error);
            await view.unmount();
        })(); flushSync();
        expect(await unmounted).toEqual(expect.objectContaining({ name: 'AbortError' }));
    });

    it('restores a valid descendant focus and falls back when it is disabled or removed', async () => {
        const ref = ({ current: null as TableHandle | null });
        const filterColumn: ColumnType<Row>[] = [{ ...columns[0], filterable: true, filterEditor: () => <input aria-label="Filter" /> }];
        const Fixture = (props: { filter: boolean }) => <>
            <button>Outside</button>
            <Table ref={ref} width={400} height={240} rows={rows} columns={props.filter ? filterColumn : columns} filterBar={props.filter} />
        </>;
        const view = await renderComponent(Fixture, { filter: true });
        const root = view.container.querySelector<HTMLElement>('[role="grid"]')!;
        const outside = view.container.querySelector('button')!;
        const input = view.container.querySelector('input')!;
        await (() => ref.current!.focus())(); flushSync();
        expect(document.activeElement).toBe(root);
        await (() => { input.focus(); outside.focus(); ref.current!.focus(); })(); flushSync();
        expect(document.activeElement).toBe(input);
        input.disabled = true;
        await (() => { outside.focus(); ref.current!.focus(); })(); flushSync();
        expect(document.activeElement).toBe(root);
        input.disabled = false;
        await (() => input.focus())(); flushSync();
        await view.updateProps({ filter: false });
        await (() => ref.current!.focus())(); flushSync();
        expect(document.activeElement).toBe(root);
    });
});
