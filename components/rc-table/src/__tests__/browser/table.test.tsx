import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent } from "@crab-dev/wake/test/dom";
import { createPortal } from "@crab-dev/aot-dom";
import type { Child } from "@crab-dev/aot-dom";
import ConfigProvider, { ConfigBoundary, useConfig } from '@crab-dev/rc-config-provider';
import Button from '@crab-dev/rc-button';
import type { TableProps } from '../../table.js';
import type { ColumnType, Row } from '../../types.js';
// Layout-only exception: consume published ESM and its actual compiled CSS,
// prepared by test:browser. Source CSS mocks cannot expose inline baselines.
import Table from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';
import { flushSync, useState } from "@crab-dev/aot-dom";

interface GeometryRow extends Row { dataRef: Record<string, string>; }
const ROW_COUNT = 200;
const ROW_HEIGHT = 28;
const HEADER_HEIGHT = 32;
const HEIGHT = 240;
const TOTAL_HEIGHT = ROW_COUNT * ROW_HEIGHT + HEADER_HEIGHT;
const settleLayout = () => (async () => {
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    flushSync();
})();

async function settleWheel(viewport: HTMLElement, axis: 'scrollLeft' | 'scrollTop', target: number) {
    // 逐帧在 act 内提交虚拟窗口的更新，滚动到位后再检查实际布局。
    const deadline = performance.now() + 1000;
    do {
        await settleLayout();
    } while (viewport[axis] !== target && performance.now() < deadline);
    expect(viewport[axis]).toBe(target);
}

function requiredElement<T extends HTMLElement>(root: ParentNode, selector: string): T {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Missing table geometry element: ${selector}`);
    return element;
}

const columns: ColumnType<GeometryRow>[] = Array.from({ length: 20 }, (_, index) => ({
    name: `$.field${index}`,
    title: `Column ${index}`,
    width: 120,
    ...(index === 0 ? { fixed: 'left' as const } : {}),
    ...(index === 19 ? { fixed: 'right' as const } : {}),
}));
const rows: GeometryRow[] = Array.from({ length: ROW_COUNT }, (_, index) => ({
    id: `row-${index}`,
    dataRef: Object.fromEntries(columns.map((_column, columnIndex) => [`field${columnIndex}`, `Record ${index}:${columnIndex}`])),
}));
const tableProps: TableProps<GeometryRow> = { rows, columns, width: 320, height: HEIGHT, density: 'compact' };

it('preserves manual scrolling on search data refresh and still locates keyword and match changes', async () => {
    const searchColumns: ColumnType<GeometryRow>[] = [{ name: 'value', title: 'Value', width: 180 }];
    const searchRows: GeometryRow[] = Array.from({ length: 100 }, (_, index) => ({
        id: index,
        height: 30,
        dataRef: { value: index === 1 || index === 80 ? 'alpha beta' : `Row ${index}` },
    }));
    const table = (data: GeometryRow[], keyword = 'alpha', activeMatchIndex = 0) => ({
        width: 320, height: 200, rows: data, columns: searchColumns, highlightKeyword: keyword, activeMatchIndex,
    });
    await render(<style>{compiledCss}</style>);
    const view = await renderComponent(Table<GeometryRow>, table(searchRows));
    await settleLayout();
    const root = requiredElement<HTMLElement>(view.container, '[role="grid"]');
    const viewport = Array.from(root.querySelectorAll<HTMLElement>('div')).find(element =>
        getComputedStyle(element).overflowY === 'hidden' && element.scrollHeight > element.clientHeight);
    if (!viewport) throw new Error('Missing search Table vertical viewport');
    const scrollAway = async () => {
        await fireEvent(viewport, new WheelEvent('wheel', { deltaY: 900 - viewport.scrollTop, bubbles: true, cancelable: true }));
        await settleWheel(viewport, 'scrollTop', 900);
    };
    await scrollAway();
    const refreshedRows = searchRows.map(row => ({ ...row, dataRef: { ...row.dataRef } }));
    await view.updateProps(table(refreshedRows));
    await settleLayout();
    expect(viewport.scrollTop).toBe(900);
    await view.updateProps(table(refreshedRows, 'beta'));
    await settleLayout();
    expect(viewport.scrollTop).toBeLessThan(100);
    await scrollAway();
    await view.updateProps(table(refreshedRows, 'beta', 1));
    await settleLayout();
    expect(viewport.scrollTop).toBeGreaterThan(2_000);
    await view.unmount();
});

it('navigates a virtual grid, extends and shrinks a range, and pastes, undoes and redoes one batch', async () => {
    const changes = mock.fn<NonNullable<TableProps<GeometryRow>['onCellsChange']>>();
    const fields = columns.map(col => ({ ...col, parsePaste: (text: string) => text.trim(),
        validatePaste: (value: unknown) => value === 'bad' ? 'Invalid quantity' : undefined }));
    const clicked = mock.fn();
    const view = await render(<><style>{compiledCss}</style><Table {...tableProps} columns={fields}
        onCellsChange={changes} onRowClick={clicked} /></>);
    const grid = requiredElement<HTMLElement>(view.container, '[role="grid"]');
    const key = (key: string, init: KeyboardEventInit = {}) =>
        fireEvent(grid, new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
    const paste = async (text: string) => {
        const clipboardData = new globalThis.DataTransfer();
        clipboardData.setData('text/plain', text);
        await fireEvent(grid, new globalThis.ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
    };
    await (() => grid.focus())(); flushSync();
    await key('ArrowDown');
    await key('ArrowRight', { shiftKey: true });
    await key('ArrowDown', { shiftKey: true });
    expect(grid.querySelectorAll('[role="gridcell"][aria-selected="true"]').length).toBe(4);
    await key('ArrowUp', { shiftKey: true });
    expect(grid.querySelectorAll('[role="gridcell"][aria-selected="true"]').length).toBe(2);
    for (let index = 0; index < 18; index++) await key('ArrowDown');
    await settleLayout();
    const activeId = grid.getAttribute('aria-activedescendant');
    expect(activeId && grid.ownerDocument.getElementById(activeId)?.textContent).toContain('Record 18:1');
    await key('Enter');
    expect(clicked.calls.calls[0]?.[0]).toEqual(rows[18]);
    await paste('first\tsecond\r\nthird\tbad');
    expect(changes).not.toHaveBeenCalled();
    expect(view.container.querySelector('[role="alert"]')?.textContent).toContain('Invalid quantity');
    await paste(' first \tsecond\r\nthird\t"fourth\nline"\r\n');
    expect(changes.calls.calls[0]?.[0].map(record => record.newValue)).toEqual(['first', 'second', 'third', 'fourth\nline']);
    await key('z', { ctrlKey: true });
    await key('Z', { ctrlKey: true, shiftKey: true });
    expect(changes.calls.calls.map(([records, details]) => [records.length, details.reason])).toEqual([[4, 'paste'], [4, 'undo'], [4, 'redo']]);
    await view.unmount();
});

for (const designSystem of ['crab'] as const)
for (const colorMode of ['light', 'dark'] as const)
for (const destination of ['grid', 'outside'] as const)
it(`${designSystem}/${colorMode}: commits in its editor Document and preserves ${destination} focus`, async () => {
    const frame = document.createElement('iframe');
    frame.title = 'Independent editing document';
    document.body.append(frame);
    const owner = frame.contentDocument;
    if (!owner?.body) throw new Error('A real same-origin iframe document is required');
    const committed = mock.fn();
    const fields: ColumnType<GeometryRow>[] = [{ name: '$.value', title: 'Value', width: 200,
        editRender: ({ onCommit }) => <input aria-label="Frame editor" defaultValue="Frame draft"
            onBlur={event => onCommit?.(event.currentTarget.value)} /> }];
    const view = await render(createPortal(<ConfigProvider designSystem={designSystem} colorMode={colorMode}>
        <style>{compiledCss}</style>
        <button data-outside>Outside editor</button>
        <Table width={300} height={160} columns={fields} rows={[{ id: 'frame-row', dataRef: { value: 'Original' } }]}
            editType="cell" onCellEditRecordsChange={records => {
                committed(records);
                if (destination === 'outside') requiredElement(owner, '[data-outside]').focus();
            }} />
    </ConfigProvider>, owner.body));
    try {
        await settleLayout();
        const cell = requiredElement<HTMLElement>(owner, '[role="gridcell"]');
        await fireEvent(cell, new MouseEvent('dblclick', { bubbles: true, button: 0 }));
        const editor = requiredElement<HTMLInputElement>(owner, 'input[aria-label="Frame editor"]');
        await (() => editor.focus())(); flushSync();
        expect(owner.activeElement).toBe(editor);
        expect(document.activeElement === frame).toBe(true);
        await fireEvent(editor, new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Enter' }));
        expect(committed).toHaveBeenCalledWith([expect.objectContaining({
            rowId: 'frame-row', columnName: '$.value', columnIndex: 0, newValue: 'Frame draft',
        })]);
        expect(committed).toHaveBeenCalledTimes(1);
        expect(editor.isConnected).toBe(false);
        if (destination === 'grid') expect(owner.activeElement?.getAttribute('role')).toBe('grid');
        else expect(owner.activeElement?.hasAttribute('data-outside')).toBe(true);
        expect(document.activeElement === frame).toBe(true);
    } finally {
        await view.unmount();
        frame.remove();
    }
});

it('keeps shortcuts and resize resources inside the table owner Document in a real iframe', async () => {
    const frame = document.createElement('iframe');
    frame.title = 'Independent table document';
    document.body.append(frame);
    const other = frame.contentDocument;
    if (!other?.body) throw new Error('A real same-origin iframe document is required');
    const mainCopy = mock.fn((cells: Array<{ value: unknown }>) => cells);
    const frameCopy = mock.fn((cells: Array<{ value: unknown }>) => cells);
    const resized = mock.fn((column: string, width: number) => ({ column, width }));
    const fields = [{ name: 'value', title: 'Value', width: 100 }];
    const view = await render(<>
        <style>{compiledCss}</style>
        <Table width={180} height={180} columns={fields} rows={[{ id: 'main', dataRef: { value: 'main value' } }]} onCopy={mainCopy} />
        {createPortal(<><style>{compiledCss}</style><Table width={180} height={180} columns={fields} rows={[{ id: 'frame', dataRef: { value: 'frame value' } }]} onCopy={frameCopy} resizable onColumnResize={resized} /></>, other.body)}
    </>);
    const select = async (owner: Document) => {
        const cell = requiredElement<HTMLElement>(owner, '[data-row-index="0"] [data-col-index="0"]');
        await fireEvent(cell, new MouseEvent('mousedown', { bubbles: true, button: 0, buttons: 1 }));
        await fireEvent(owner.body, new MouseEvent('mouseup', { bubbles: true, button: 0 }));
    };
    const copy = (owner: Document) => fireEvent(owner.body, new KeyboardEvent('keydown', { bubbles: true, key: 'c', ctrlKey: true }));
    try {
        await select(document);
        await select(other);
        await copy(document);
        expect(mainCopy).toHaveBeenCalledTimes(1);
        expect(mainCopy.calls.calls[0][0][0].value).toBe('main value');
        expect(frameCopy).not.toHaveBeenCalled();
        await copy(other);
        expect(frameCopy).toHaveBeenCalledTimes(1);
        expect(frameCopy.calls.calls[0][0][0].value).toBe('frame value');
        expect(mainCopy).toHaveBeenCalledTimes(1);
        const mainCursor = document.body.style.cursor, mainSelect = document.body.style.userSelect;
        const frameCursor = other.body.style.cursor, frameSelect = other.body.style.userSelect;
        const handle = requiredElement<HTMLElement>(other, '[role="separator"]');
        const width = requiredElement<HTMLElement>(other, '[role="columnheader"]').getBoundingClientRect().width;
        await fireEvent(handle, new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 10 }));
        expect(other.body.style.cursor).toBe('col-resize');
        expect(document.body.style.cursor).toBe(mainCursor);
        await fireEvent(other.body, new MouseEvent('mousemove', { bubbles: true, buttons: 1, clientX: 30 }));
        await fireEvent(other.body, new MouseEvent('mouseup', { bubbles: true, button: 0, clientX: 30 }));
        expect(resized).toHaveBeenCalledTimes(1);
        expect(resized.calls.calls[0][1]).toBeCloseTo(width + 20, 1);
        expect(other.body.style.cursor).toBe(frameCursor);
        expect(other.body.style.userSelect).toBe(frameSelect);
        expect(document.body.style.cursor).toBe(mainCursor);
        expect(document.body.style.userSelect).toBe(mainSelect);
    } finally { await view.unmount(); frame.remove(); }
});

describe('Table published virtual row geometry', () => {
    it('keeps inline horizontal spacers inside each row across fixed-column scrolling and the final row', async () => {
        const view = await render(<><style>{compiledCss}</style><Table<GeometryRow> {...tableProps} data-testid="table-layout" /></>);
        await settleLayout();
        const root = requiredElement<HTMLElement>(view.container, '[data-testid="table-layout"]');
        const grid = root.firstElementChild?.firstElementChild;
        if (!(grid instanceof HTMLElement)) throw new Error('Missing actual virtual scroll grid');
        const header = requiredElement<HTMLElement>(grid, '[role="row"]:not([data-row-index])');
        const first = requiredElement<HTMLElement>(grid, '[data-row-index="0"]');
        expect(header.getBoundingClientRect().height).toBe(HEADER_HEIGHT);
        expect(header.getBoundingClientRect().top).toBeCloseTo(grid.getBoundingClientRect().top, 1);
        expect(first.getBoundingClientRect().top).toBeCloseTo(header.getBoundingClientRect().bottom, 1);
        expect(first.getBoundingClientRect().height).toBe(ROW_HEIGHT);
        expect(grid.scrollHeight).toBe(TOTAL_HEIGHT);
        expect(header.querySelector('svg')).toBeNull();
        const labelCell = requiredElement<HTMLElement>(first, '[aria-colindex="1"]');
        expect(labelCell.textContent).toBe('Record 0:0');
        expect(labelCell.childElementCount).toBe(0);
        expect(getComputedStyle(labelCell).textOverflow).toBe('ellipsis');
        const text = document.createRange();
        text.selectNodeContents(labelCell);
        const labelBox = labelCell.getBoundingClientRect();
        const textBox = text.getBoundingClientRect();
        expect(Math.abs(textBox.top + textBox.bottom - labelBox.top - labelBox.bottom)).toBeLessThan(3);
        const initialLeftGap = requiredElement<HTMLElement>(first, '[data-rc-table-virtual-spacer="left"]');

        await fireEvent(grid, new WheelEvent('wheel', { deltaX: 800, bubbles: true, cancelable: true }));
        await settleWheel(grid, 'scrollLeft', 800);
        const horizontalFirst = requiredElement<HTMLElement>(grid, '[data-row-index="0"]');
        const spacers = Array.from(horizontalFirst.children).filter((element): element is HTMLElement => element instanceof HTMLElement && !element.hasAttribute('role'));
        expect(spacers).toHaveLength(2);
        for (const spacer of spacers) {
            expect(spacer.getBoundingClientRect().width).toBeGreaterThan(0);
            expect(getComputedStyle(spacer).verticalAlign).toBe('top');
        }
        expect(spacers[0]).toBe(initialLeftGap);
        expect(root.hasAttribute('data-fixed-left')).toBe(true);
        expect(root.hasAttribute('data-fixed-right')).toBe(true);
        expect(horizontalFirst.getBoundingClientRect().height).toBe(ROW_HEIGHT);
        expect(grid.scrollHeight).toBe(TOTAL_HEIGHT);

        await fireEvent(grid, new WheelEvent('wheel', { deltaY: 1_000_000, bubbles: true, cancelable: true }));
        await settleWheel(grid, 'scrollTop', TOTAL_HEIGHT - HEIGHT);
        const last = requiredElement<HTMLElement>(grid, '[data-row-index="199"]');
        expect(grid.scrollHeight).toBe(TOTAL_HEIGHT);
        expect(last.getBoundingClientRect().height).toBe(ROW_HEIGHT);
        expect(last.getBoundingClientRect().bottom).toBeCloseTo(grid.getBoundingClientRect().bottom, 1);
        for (const cell of last.querySelectorAll<HTMLElement>('[role="gridcell"]')) {
            expect(cell.getBoundingClientRect().bottom).toBeCloseTo(last.getBoundingClientRect().bottom, 1);
        }
    });

    it('keeps the full horizontal scroll extent when rows have no trailing controls', async () => {
        const leftPinnedColumns = columns.map(column => column.fixed === 'right' ? { ...column, fixed: undefined } : column);
        const { container } = await render(<><style>{compiledCss}</style><Table {...tableProps} columns={leftPinnedColumns} /></>);
        await settleLayout();
        const root = requiredElement<HTMLElement>(container, '[role="grid"]');
        const grid = root.firstElementChild?.firstElementChild;
        if (!(grid instanceof HTMLElement)) throw new Error('Missing actual virtual scroll grid');
        expect(grid.querySelector('[data-rc-table-virtual-spacer="right"]')).toBeNull();
        expect(grid.scrollWidth).toBe(2_400);
        await fireEvent(grid, new WheelEvent('wheel', { deltaX: 10_000, bubbles: true, cancelable: true }));
        await settleWheel(grid, 'scrollLeft', 2_400 - tableProps.width);
        const last = requiredElement<HTMLElement>(grid, '[data-row-index="0"] > [aria-colindex="20"]');
        expect(last.getBoundingClientRect().right).toBeCloseTo(grid.getBoundingClientRect().right, 1);
        expect(grid.querySelector('[data-rc-table-virtual-spacer="right"]')).toBeNull();
    });
});

// Preserve the existing fixed-column browser regressions in the same real
// published-style fixture, rather than leaving them behind an unregistered path.
const fixedRows: Row[] = Array.from({ length: 30 }, (_, id) => ({ id, dataRef: {} }));
const fixedColumns: ColumnType<Row>[] = [
    { name: 'left-1', title: 'Left 1', width: 80, fixed: 'left' },
    { name: 'left-2', title: 'Left 2', width: 100, fixed: 'left' },
    ...Array.from({ length: 8 }, (_, index): ColumnType<Row> => ({ name: `middle-${index}`, title: `Middle ${index}`, width: 160 })),
    { name: 'right-1', title: 'Right 1', width: 90, fixed: 'right' },
    { name: 'right-2', title: 'Right 2', width: 110, fixed: 'right' },
];

function getFixedCells(container: HTMLElement): HTMLElement[] {
    return Array.from(container.querySelectorAll<HTMLElement>('[role="columnheader"], [data-row-index="0"] > [role="gridcell"]'))
        .filter(cell => cell.style.left !== '' || cell.style.right !== '');
}

describe('Table sortable header layout', () => {
    for (const dir of ['ltr', 'rtl'] as const) {
        it(`keeps sort icons on the right and narrow labels visible in ${dir}`, async () => {
            const columns: ColumnType<Row>[] = [
                { name: '$.count', title: '件数', width: 75, align: 'right', sortable: true },
                { name: '$.days', title: '工龄（年）', width: 110, align: ['center', 'right'], sortable: true },
                { name: '$.name', title: '姓名', width: 140, align: 'left', sortable: true },
            ];
            const { container } = await render(<><style>{compiledCss}</style>
                <Table dir={dir} width={325} height={180} columns={columns} rows={fixedRows} resizable />
            </>);
            await settleLayout();
            const measure = () => columns.map((column, index) => {
                const header = requiredElement<HTMLElement>(container, `[role="columnheader"][aria-colindex="${index + 1}"]`);
                const title = requiredElement<HTMLElement>(header, 'span[title]');
                const icon = header.querySelector("svg")!;
                const handle = requiredElement<HTMLElement>(header, '[role="separator"]');
                expect(title.textContent).toBe(column.title);
                expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
                expect(getComputedStyle(title).textAlign).toBe(['right', 'center', 'left'][index]);
                expect(icon.getBoundingClientRect().left).toBeGreaterThanOrEqual(title.getBoundingClientRect().right);
                expect(icon.getBoundingClientRect().right).toBeLessThanOrEqual(handle.getBoundingClientRect().left);
                return icon.getBoundingClientRect().left;
            });
            const initial = measure();
            for (const state of ['ascending', 'descending', 'none']) {
                await fireEvent.click(requiredElement<HTMLElement>(container, '[aria-colindex="1"] [role="button"]'));
                await settleLayout();
                expect(requiredElement<HTMLElement>(container, '[role="columnheader"]').getAttribute('aria-sort')).toBe(state);
                expect(measure()).toEqual(initial);
            }
        });
    }
});

describe('Table fixed columns with real CSS and browser layout', () => {
    it('keeps pinned cells and virtual scrollbars below a sticky page toolbar', async () => {
        const { container } = await render(<>
            <style>{compiledCss}</style>
            <div data-page="" style={{ height: '180px', width: '620px', overflow: 'auto' }}>
                <div data-toolbar="" style={{ position: 'sticky', top: 0, height: '48px', zIndex: 1 }}>Toolbar</div>
                <Table width={600} height={240} rows={fixedRows} columns={fixedColumns} />
            </div>
        </>);
        await settleLayout();
        const page = requiredElement<HTMLElement>(container, '[data-page]');
        const toolbar = requiredElement<HTMLElement>(container, '[data-toolbar]');
        const grid = requiredElement<HTMLElement>(page, '[role="grid"]');
        const viewport = requiredElement<HTMLElement>(page, '[data-table-viewport]');
        expect(getComputedStyle(grid).isolation).toBe('isolate');
        expect(getComputedStyle(viewport.parentElement!).isolation).toBe('isolate');
        for (const offset of [48, 96]) {
            page.scrollTop = offset;
            await settleLayout();
            const rect = toolbar.getBoundingClientRect();
            expect(page.scrollTop).toBe(offset);
            for (const x of [40, 240, 540, 596]) {
                expect(document.elementFromPoint(rect.left + x, rect.top + 16)).toBe(toolbar);
            }
        }
    });

    it('previews flat column widths locally and rolls back on blur', async () => {
        const resized = mock.fn();
        const fields = [{ name: 'name', width: 120, title: 'Name' }, { name: 'more', width: 300, title: 'More' }];
        const { container } = await render(<><style>{compiledCss}</style>
            <Table width={300} height={180} rows={fixedRows} columns={fields} resizable onColumnResize={resized} /></>);
        await settleLayout();
        const handle = requiredElement<HTMLElement>(container, '[role="separator"]');
        const cell = requiredElement<HTMLElement>(container, '[data-row-index="0"] [aria-colindex="1"]');
        await fireEvent(handle, new MouseEvent('mousedown', { bubbles: true, clientX: 100 }));
        await fireEvent(document.body, new MouseEvent('mousemove', { bubbles: true, clientX: 160 }));
        await settleLayout();
        expect(cell.getBoundingClientRect().width).toBe(180);
        expect(handle.parentElement!.getBoundingClientRect().width).toBe(180);
        expect(handle.getAttribute('aria-valuenow')).toBe('180');
        expect(handle.getAttribute('aria-valuemax')).toBe('480');
        expect(resized).not.toHaveBeenCalled();
        window.dispatchEvent(new Event('blur'));
        await settleLayout();
        expect(cell.getBoundingClientRect().width).toBe(120);
        expect(handle.getAttribute('aria-valuenow')).toBe('120');
        expect(handle.getAttribute('aria-valuemax')).toBe('420');
        expect(resized).not.toHaveBeenCalled();
    });

    for (const controlled of [false, true]) {
        it(`commits a preview once with a ${controlled ? 'controlled' : 'notification-only'} resize callback`, async () => {
            const resized = mock.fn();
            function Fixture() {
                const [width, setWidth] = useState(120);
                const fields = [{ name: 'name', title: 'Name', width }, { name: 'more', title: 'More', width: 300 }];
                return <Table width={300} height={180} rows={fixedRows} columns={fields} resizable
                    onColumnResize={(name, next) => {
                        resized(name, next);
                        if (controlled) setWidth(Math.min(next, 160));
                    }} />;
            }
            const { container } = await render(<><style>{compiledCss}</style><Fixture /></>);
            await settleLayout();
            const handle = requiredElement<HTMLElement>(container, '[role="separator"]');
            await fireEvent(handle, new MouseEvent('mousedown', { bubbles: true, clientX: 100 }));
            await fireEvent(document.body, new MouseEvent('mousemove', { bubbles: true, clientX: 160 }));
            await settleLayout();
            await fireEvent(document.body, new MouseEvent('mouseup', { bubbles: true, clientX: 160 }));
            await settleLayout();
            expect(resized).toHaveBeenCalledTimes(1);
            expect(resized).toHaveBeenCalledWith('name', 180);
            expect(handle.getAttribute('aria-valuenow')).toBe(controlled ? '160' : '180');
            for (const selector of ['[role="columnheader"]', '[data-row-index="0"] [aria-colindex="1"]']) {
                expect(requiredElement<HTMLElement>(container, selector).getBoundingClientRect().width).toBe(controlled ? 160 : 180);
            }
        });
    }

    it('updates only the resized width and refreshes changed values in retained cells', async () => {
        const props = (width: number, more: string) => ({
            width: 300, height: 180, resizable: true,
            rows: [{ id: 1, dataRef: { name: "One", more } }],
            columns: [{ name: "$.name", title: "Name", width }, { name: "$.more", title: "More", width: 300 }],
        });
        const { container, updateProps } = await renderComponent(Table<Row>, props(120, "Old"));
        const cell = () => requiredElement<HTMLElement>(container, '[data-row-index="0"] [aria-colindex="2"]');
        const original = cell();
        await updateProps(props(160, "Old"));
        expect(cell()).toBe(original);
        expect(cell().style.width).toBe("300px");
        expect(requiredElement<HTMLElement>(container, '[data-row-index="0"] [aria-colindex="1"]').style.width).toBe("160px");
        await updateProps(props(160, "New"));
        expect(cell().textContent).toContain("New");
    });

    it('keeps shallow pinned groups above scrolling three-level headers', async () => {
        const fields: ColumnType<Row>[] = [
            { name: 'left', title: 'Left', fixed: 'left', children: [{ name: 'id', title: 'ID', width: 100 }] },
            ...Array.from({ length: 18 }, (_, i) => ({ name: 'field' + i, title: 'Field ' + i, width: 120 })),
            { name: 'deep', title: 'Deep', children: [
                { name: 'group', title: 'Group', children: [{ name: 'leaf', title: 'Leaf', width: 100 }] }
            ] },
            { name: 'right', title: 'Right', fixed: 'right', width: 110 },
        ];
        const { container } = await render(<><style>{compiledCss}</style><Table width={600} height={240}
            headerRowHeight={32} rows={fixedRows} columns={fields} /></>);
        const viewport = requiredElement<HTMLElement>(container, '[data-table-viewport]');
        for (const left of [59, 1040, 0]) {
            await fireEvent(viewport, new WheelEvent('wheel', { deltaX: left - viewport.scrollLeft, bubbles: true, cancelable: true }));
            await settleWheel(viewport, 'scrollLeft', left);
            const spans = Array.from(container.querySelectorAll<HTMLElement>('[data-table-span]'));
            for (const [title, height, offset] of [['Left', 32, 0], ['ID', 64, 32], ['Right', 96, 0]] as const) {
                const span = spans.find(node => node.textContent === title)!;
                const rect = span.getBoundingClientRect();
                expect(rect.height).toBe(height);
                expect(rect.top).toBeCloseTo(viewport.getBoundingClientRect().top + offset, 1);
                expect(getComputedStyle(span).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
            }
        }
    });

    it('pins both header and body columns throughout horizontal virtualization', async () => {
        const { container } = await render(<><style>{compiledCss}</style><Table width={600} height={200} rows={fixedRows} columns={fixedColumns} /></>);
        await settleLayout();
        const fixedCells = getFixedCells(container);
        expect(fixedCells).toHaveLength(8);
        const initialLefts = fixedCells.map(cell => cell.getBoundingClientRect().left);
        for (const cell of fixedCells) expect(getComputedStyle(cell).position).toBe('sticky');
        const scrollContainer = Array.from(container.querySelectorAll<HTMLElement>('div'))
            .find(element => getComputedStyle(element).overflowX === 'hidden'
                && element.scrollWidth > element.clientWidth && element.clientWidth === 600);
        if (!scrollContainer) throw new Error('Missing horizontal scroll viewport');
        for (const left of [200, 800, 1060, 0]) {
            await fireEvent(scrollContainer, new WheelEvent('wheel', { deltaX: left - scrollContainer.scrollLeft, bubbles: true, cancelable: true }));
            await settleWheel(scrollContainer, 'scrollLeft', left);
            const currentCells = getFixedCells(container);
            expect(currentCells).toHaveLength(8);
            currentCells.forEach((cell, index) => {
                expect(getComputedStyle(cell).position).toBe('sticky');
                expect(cell.getBoundingClientRect().left).toBeCloseTo(initialLefts[index], 1);
            });
        }
    });

    it('updates offsets after a width change and restores relative positioning when unfixed', async () => {
        const field = (nextColumns: ColumnType<Row>[]) => ({ width: 600, height: 200, rows: fixedRows, columns: nextColumns });
        await render(<style>{compiledCss}</style>);
        const { container, updateProps } = await renderComponent(Table<Row>, field(fixedColumns));
        const resized = fixedColumns.map((column, index) => index === 0 ? { ...column, width: 120 } : column);
        await updateProps(field(resized));
        await settleLayout();
        const fixedCells = getFixedCells(container);
        expect(fixedCells).toHaveLength(8);
        expect(fixedCells[1].style.left).toBe('120px');
        expect(fixedCells[5].style.left).toBe('120px');
        const unfixed = resized.map(column => ({ ...column, fixed: undefined }));
        await updateProps(field(unfixed));
        await settleLayout();
        expect(getFixedCells(container)).toHaveLength(0);
        for (const cell of container.querySelectorAll('[role="columnheader"], [role="gridcell"]')) {
            expect(getComputedStyle(cell).position).toBe('relative');
        }
    });
});

function horizontalViewport(root: HTMLElement): HTMLElement {
    const viewport = Array.from(root.querySelectorAll<HTMLElement>('div')).find(element =>
        getComputedStyle(element).overflowX === 'hidden'
        && element.scrollWidth > element.clientWidth && element.clientWidth === 600);
    if (!viewport) throw new Error('Missing 600px Table horizontal viewport');
    return viewport;
}

function assertPhysicalPins(root: HTMLElement, viewport: HTMLElement) {
    const bounds = viewport.getBoundingClientRect();
    for (const row of ['[role="row"]:has(> [role="columnheader"])', '[data-row-index="0"]']) {
        const current = requiredElement<HTMLElement>(root, row);
        for (const [index, left, width] of [[1, 0, 80], [2, 80, 100], [11, 400, 90], [12, 490, 110]] as const) {
            const cell = requiredElement<HTMLElement>(current, `[aria-colindex="${index}"]`);
            expect(getComputedStyle(cell).position).toBe('sticky');
            expect(cell.getBoundingClientRect().left).toBeCloseTo(bounds.left + left, 1);
            expect(cell.getBoundingClientRect().width).toBeCloseTo(width, 1);
        }
    }
}

function assertHorizontalThumb(viewport: HTMLElement) {
    const track = viewport.nextElementSibling;
    const thumb = track?.firstElementChild;
    if (!(track instanceof HTMLElement) || !(thumb instanceof HTMLElement)) throw new Error('Missing actual horizontal scrollbar');
    const bounds = track.getBoundingClientRect();
    const thumbBounds = thumb.getBoundingClientRect();
    const maximum = fixedColumns.reduce((total, column) => total + (column.width ?? 0), 0) - viewport.clientWidth;
    const expected = viewport.scrollLeft / maximum * (bounds.width - thumbBounds.width);
    expect(bounds.width).toBeCloseTo(viewport.clientWidth, 1);
    expect(thumbBounds.left - bounds.left).toBeCloseTo(expected, 1);
}

function assertPhysicalRowWidth(root: HTMLElement, viewport: HTMLElement) {
    const expectedWidth = fixedColumns.reduce((total, column) => total + (column.width ?? 0), 0);
    expect(viewport.scrollWidth).toBe(expectedWidth);
    for (const selector of ['[role="row"]:has(> [role="columnheader"])', '[data-row-index="0"]']) {
        const row = requiredElement<HTMLElement>(root, selector);
        expect(row.getBoundingClientRect().width).toBe(expectedWidth);
        expect(row.scrollWidth).toBe(expectedWidth);
    }
}

function textBounds(element: HTMLElement, text: string): DOMRect {
    const walker = document.createTreeWalker(element, globalThis.NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
        if (node.textContent?.trim() !== text) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect();
    }
    throw new Error(`Missing actual text range: ${text}`);
}

function assertPhysicalTextAlignment(cell: HTMLElement, text: string, side: 'left' | 'right') {
    const bounds = cell.getBoundingClientRect();
    const content = textBounds(cell, text);
    expect(content.width).toBeGreaterThan(0);
    expect(content.left).toBeGreaterThanOrEqual(bounds.left);
    expect(content.right).toBeLessThanOrEqual(bounds.right + 1);
    const leftGap = content.left - bounds.left;
    const rightGap = bounds.right - content.right;
    if (side === 'left') expect(leftGap).toBeLessThan(rightGap);
    else expect(rightGap).toBeLessThan(leftGap);
}

function DirectionProbe({ name, portal = false }: { name: string; portal?: boolean }) {
    const { direction } = useConfig();
    return <>
        <span data-direction-probe={name} data-context-direction={direction}>مرحبا {direction}</span>
        {portal && <Button type="button" data-testid="table-direction-button">Control</Button>}
        {portal && createPortal(
            <ConfigBoundary data-testid="table-direction-portal">
                <span data-portal-context-direction={direction}>مرحبا {direction}</span>
            </ConfigBoundary>,
            document.body,
        )}
    </>;
}

describe('Table physical data axis and RTL content boundaries', () => {
    for (const direction of ['ltr', 'rtl'] as const) {
        it(`keeps both physical pins, the column window and thumb aligned under ${direction}`, async () => {
            const { container } = await render(<>
                <style>{compiledCss}</style>
                <ConfigProvider direction={direction}>
                    <Table aria-label="Physical column axis" width={600} height={200} rows={fixedRows} columns={fixedColumns} />
                </ConfigProvider>
            </>);
            await settleLayout();
            const root = requiredElement<HTMLElement>(container, '[role="grid"][aria-label="Physical column axis"]');
            const viewport = horizontalViewport(root);
            expect(getComputedStyle(root).direction).toBe(direction);
            expect(getComputedStyle(viewport).direction).toBe('ltr');
            expect(viewport.scrollLeft).toBe(0);
            assertPhysicalPins(root, viewport);
            assertHorizontalThumb(viewport);
            assertPhysicalRowWidth(root, viewport);
            const largestMiddleColumn = () => Math.max(...Array.from(root.querySelectorAll<HTMLElement>('[role="columnheader"]'))
                .filter(cell => !cell.style.left && !cell.style.right)
                .map(cell => Number(cell.getAttribute('aria-colindex'))));
            const initialLast = largestMiddleColumn();
            await fireEvent(viewport, new WheelEvent('wheel', { deltaX: 320, bubbles: true, cancelable: true }));
            await settleWheel(viewport, 'scrollLeft', 320);
            expect(largestMiddleColumn()).toBeGreaterThan(initialLast);
            assertPhysicalPins(root, viewport);
            assertHorizontalThumb(viewport);
            assertPhysicalRowWidth(root, viewport);

            const target = requiredElement<HTMLElement>(root, '[role="columnheader"][aria-colindex="7"]');
            let nativeLeft = 0;
            await (async () => {
                target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
                nativeLeft = viewport.scrollLeft;
                // Native browser scroll events, without a manually dispatched scroll.
                await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
            })(); flushSync();
            expect(nativeLeft).toBeGreaterThan(320);
            expect(viewport.scrollLeft).toBe(nativeLeft);
            assertPhysicalPins(root, viewport);
            assertHorizontalThumb(viewport);
            const alignedHeader = requiredElement<HTMLElement>(root, '[role="columnheader"][aria-colindex="7"]');
            const alignedBody = requiredElement<HTMLElement>(root, '[data-row-index="0"] > [aria-colindex="7"]');
            expect(alignedBody.getBoundingClientRect().left).toBeCloseTo(alignedHeader.getBoundingClientRect().left, 1);
            expect(getComputedStyle(alignedBody).direction).toBe(direction);

            // Both fixed-right columns are always rendered separately. Cover a
            // partially remaining fixed tail, the fully visible tail, and reset
            // to the initial window; no width may appear twice or disappear.
            for (const left of [740, 1060, 0]) {
                await fireEvent(viewport, new WheelEvent('wheel', { deltaX: left - viewport.scrollLeft, bubbles: true, cancelable: true }));
                await settleWheel(viewport, 'scrollLeft', left);
                if (left === 740) {
                    // The trailing column is rendered by the fixed section.
                    const rightGap = requiredElement<HTMLElement>(viewport, '[data-row-index="0"] > [data-rc-table-virtual-spacer="right"]');
                    expect(rightGap.getBoundingClientRect().width).toBe(0);
                }
                assertPhysicalPins(root, viewport);
                assertHorizontalThumb(viewport);
                assertPhysicalRowWidth(root, viewport);
            }
        });
    }

    it('restores RTL content in filter, summary, grouped and expanded rows while explicit alignment stays physical', async () => {
        const contentRows: GeometryRow[] = [{ id: 'content', dataRef: { left: 'LEFT', middle: 'Middle', right: 'RIGHT' } }];
        const contentColumns: ColumnType<GeometryRow>[] = [
            { name: '$.left', title: 'Left title', width: 200, fixed: 'left', align: 'left', summaryRender: () => <span data-summary="left">Left sum</span> },
            { name: '$.middle', title: 'Middle', width: 200 },
            { name: '$.right', title: 'Right title', width: 200, fixed: 'right', align: 'right', summaryRender: () => <span data-summary="right">Right sum</span> },
        ];
        const field = (table: Child) => <><style>{compiledCss}</style><ConfigProvider direction="rtl">{table}</ConfigProvider></>;
        const view = await render(field(<Table key="filter-summary" aria-label="RTL table content" width={480} height={240}
            rows={contentRows} columns={contentColumns} filterBar showSummary
            renderDefaultFilterEditor={({ column, value, onValueChange }) => <input aria-label={`Filter ${column.name}`} value={value} onInput={event => onValueChange(event.currentTarget.value)} />} />));
        await settleLayout();
        const root = requiredElement<HTMLElement>(view.container, '[role="grid"]');
        for (const side of ['left', 'right'] as const) {
            const index = side === 'left' ? 1 : 3;
            const header = requiredElement<HTMLElement>(root, `[role="columnheader"][aria-colindex="${index}"]`);
            const body = requiredElement<HTMLElement>(root, `[data-row-index="0"] > [aria-colindex="${index}"]`);
            const input = requiredElement<HTMLInputElement>(root, `input[aria-label="Filter $.${side}"]`);
            const filterCell = input.closest<HTMLElement>('[role="gridcell"]');
            const summary = requiredElement<HTMLElement>(root, `[data-summary="${side}"]`);
            const summaryCell = summary.closest<HTMLElement>('[role="gridcell"]');
            if (!filterCell || !summaryCell) throw new Error('Missing filter or summary cell');
            for (const content of [header, body, input, summary]) expect(getComputedStyle(content).direction).toBe('rtl');
            expect(filterCell.getBoundingClientRect().left).toBeCloseTo(header.getBoundingClientRect().left, 1);
            expect(summaryCell.getBoundingClientRect().left).toBeCloseTo(header.getBoundingClientRect().left, 1);
            assertPhysicalTextAlignment(header, side === 'left' ? 'Left title' : 'Right title', side);
            assertPhysicalTextAlignment(body, side === 'left' ? 'LEFT' : 'RIGHT', side);
            assertPhysicalTextAlignment(summaryCell, side === 'left' ? 'Left sum' : 'Right sum', side);
        }

        await view.rerender(field(<Table key="grouped" aria-label="RTL grouped content" width={480} height={240}
            rows={contentRows} columns={contentColumns} groupBy={['$.left']} defaultExpandAll
            renderGroupCell={({ isGroupColumn, originalElement }) => isGroupColumn ? <div data-testid="rtl-group-content">{originalElement}</div> : null} />));
        await settleLayout();
        const group = requiredElement<HTMLElement>(view.container, '[data-testid="rtl-group-content"]');
        expect(getComputedStyle(group).direction).toBe('rtl');
        const groupCell = group.closest<HTMLElement>('[role="gridcell"]');
        if (!groupCell) throw new Error('Missing grouped cell');
        expect(getComputedStyle(groupCell).direction).toBe('rtl');
        expect(getComputedStyle(requiredElement(group, '[role="button"]')).direction).toBe('rtl');

        await view.rerender(field(<Table key="expanded" aria-label="RTL expanded content" width={480} height={240}
            rows={contentRows} columns={contentColumns} defaultExpandedRowKeys={new Set(['content'])}
            expandedRowHeight={80} expandedRowRender={() => <div data-testid="rtl-expanded-content">تفاصيل Record</div>} />));
        await settleLayout();
        expect(getComputedStyle(requiredElement(view.container, '[data-testid="rtl-expanded-content"]')).direction).toBe('rtl');
    });

    it('keeps explicit Table dir, nested controls and portal config consistent without changing the parent provider', async () => {
        const contextColumns: ColumnType<Row>[] = [{ name: 'context', title: 'Context', width: 300, render: () => <DirectionProbe name="cell" portal /> }];
        const contextRows: Row[] = [{ id: 'context', dataRef: {} }];
        const field = (parentDirection: 'ltr' | 'rtl', direction: 'ltr' | 'rtl') => <>
            <style>{compiledCss}</style>
            <ConfigProvider direction={parentDirection}>
                <DirectionProbe name="parent" />
                <Table aria-label="Explicit direction" dir={direction} width={300} height={160} rows={contextRows} columns={contextColumns} />
            </ConfigProvider>
        </>;
        const view = await render(field('ltr', 'rtl'));
        for (const [parentDirection, direction] of [['ltr', 'rtl'], ['rtl', 'ltr']] as const) {
            await view.rerender(field(parentDirection, direction));
            await settleLayout();
            const root = requiredElement<HTMLElement>(view.container, '[role="grid"][aria-label="Explicit direction"]');
            const cell = requiredElement<HTMLElement>(root, '[data-direction-probe="cell"]');
            const parent = requiredElement<HTMLElement>(view.container, '[data-direction-probe="parent"]');
            const portal = requiredElement<HTMLElement>(document.body, '[data-testid="table-direction-portal"]');
            const portalValue = requiredElement<HTMLElement>(portal, '[data-portal-context-direction]');
            expect(getComputedStyle(root).direction).toBe(direction);
            expect(getComputedStyle(cell).direction).toBe(direction);
            expect(getComputedStyle(requiredElement(root, '[data-testid="table-direction-button"]')).direction).toBe(direction);
            expect(cell.getAttribute('data-context-direction')).toBe(direction);
            expect(portal.getAttribute('dir')).toBe(direction);
            expect(getComputedStyle(portalValue).direction).toBe(direction);
            expect(portalValue.getAttribute('data-portal-context-direction')).toBe(direction);
            expect(parent.getAttribute('data-context-direction')).toBe(parentDirection);
        }
    });
});

describe('Keyboard resizing with pinned columns', () => {
    const fields: ColumnType<Row>[] = [
        { name: 'id', title: 'Record', width: 160, fixed: 'left', resizable: false },
        { name: 'code', title: 'Code', width: 160 },
        { name: 'title', title: 'Title', width: 310 },
        { name: 'more', title: 'More', width: 300 },
    ];
    it('exposes the actual resized width to assistive technology', async () => {
        const { container } = await render(<><style>{compiledCss}</style>
            <Table width={500} height={180} rows={fixedRows} columns={fields} resizable /></>);
        await settleLayout();
        const handle = requiredElement<HTMLElement>(container, '[aria-colindex="2"] [role="separator"]');
        expect(handle.getAttribute('aria-valuenow')).toBe('160');
        expect(handle.getAttribute('aria-valuemin')).toBe('30');
        expect(handle.getAttribute('aria-valuemax')).toBe('930');
        await fireEvent.keyDown(handle, { key: 'ArrowRight' });
        await settleLayout();
        expect(handle.getAttribute('aria-valuenow')).toBe('170');
        expect(handle.getAttribute('aria-valuemax')).toBe('940');
        expect(handle.getAttribute('aria-valuetext')).toContain('170');
    });

    it('keeps a keyboard resize handle clear of the overlaid vertical scrollbar', async () => {
        const { container } = await render(<><style>{compiledCss}</style>
            <Table width={320} height={180} rows={fixedRows} columns={fields} resizable /></>);
        await settleLayout();
        const handle = requiredElement<HTMLElement>(container, '[aria-colindex="2"] [role="separator"]');
        // Resize at the physical edge before a separate focus-scroll frame can run.
        handle.focus({ preventScroll: true });
        await fireEvent.keyDown(handle, { key: 'ArrowRight' });
        await settleLayout();
        const bounds = handle.getBoundingClientRect();
        expect(document.activeElement).toBe(handle);
        expect(handle.getAttribute('aria-valuenow')).toBe('170');
        expect(document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)).toBe(handle);
    });

    it('reveals a grouped handle behind the pinned right edge on reverse focus', async () => {
        const columns: ColumnType<Row>[] = [
            { name: 'details', title: 'Details', children: fields.slice(1) },
            { name: 'id', title: 'Record', fixed: 'right', width: 160 },
        ];
        const { container } = await render(<><style>{compiledCss}</style>
            <Table width={288} height={180} rows={fixedRows} columns={columns} resizable /></>);
        await settleLayout();
        const right = requiredElement<HTMLElement>(container, '[role="columnheader"][aria-colindex="4"]');
        const handle = requiredElement<HTMLElement>(container, '[aria-colindex="2"] [role="separator"]');
        requiredElement<HTMLElement>(right, '[role="separator"]').focus();
        handle.focus();
        await settleLayout();
        const bounds = handle.getBoundingClientRect();
        expect(bounds.right).toBeLessThanOrEqual(right.getBoundingClientRect().left);
        expect(document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)).toBe(handle);
    });
    for (const dir of ['ltr', 'rtl'] as const) {
        it('reveals the keyboard resize handle beyond the pinned edge in ' + dir, async () => {
            const { container } = await render(<><style>{compiledCss}</style>
                <Table dir={dir} width={288} height={180} rows={fixedRows} columns={fields} resizable /></>);
            await settleLayout();
            const handle = requiredElement<HTMLElement>(container, '[aria-colindex="3"] [role="separator"]');
            handle.focus();
            await settleLayout();
            const visible = () => {
                const bounds = handle.getBoundingClientRect();
                const pinned = requiredElement(container, '[role="columnheader"][aria-colindex="1"]').getBoundingClientRect();
                expect(bounds.left).toBeGreaterThanOrEqual(pinned.right);
                expect(document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)).toBe(handle);
            };
            visible();
            await fireEvent.keyDown(handle, { key: 'ArrowLeft' });
            await settleLayout();
            visible();
        });
    }
});
