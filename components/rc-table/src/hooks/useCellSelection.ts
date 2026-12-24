import { bind, useLayoutEffect, type Key, type DOMEvent, type Ref, useEffect, useId, useRef, useState } from "@crab-dev/aot-dom";
import type { VirtualHandle } from '@crab-dev/rc-virtual';
import { edgeSpeed } from './useColumnDrag.js';
import { getPasteRecords } from '../clipboard.js';
import type { CellEditRecord, CellSelectionState, ColumnType, MergeCell, Row } from "../types.js";
import { KEY_SEP, isInternalRow, makeSelectKey } from "../util.js";
import type { InternalExpandedRow, InternalGroupRow } from "../util.js";
import { getDataValueAccessor } from "../valueAccess.js";

interface SelectionAnchor {
    rowId: Key
    columnIndex: number
}

const buildRectKeys = <T extends Row>(
    rows: Array<T | InternalGroupRow<T> | InternalExpandedRow<T>>,
    indexedRows: ReadonlyMap<number, T> | undefined,
    a: { rowIndex: number; columnIndex: number },
    b: { rowIndex: number; columnIndex: number },
    isSelectable: (rowIndex: number, columnIndex: number) => boolean
): Key[] => {
    const r1 = Math.min(a.rowIndex, b.rowIndex);
    const r2 = Math.max(a.rowIndex, b.rowIndex);
    const c1 = Math.min(a.columnIndex, b.columnIndex);
    const c2 = Math.max(a.columnIndex, b.columnIndex);
    const keys: Key[] = [];
    const appendRow = (r: number, row: T | InternalGroupRow<T> | InternalExpandedRow<T> | undefined) => {
        if (!row || isInternalRow(row)) return;
        for (let c = c1; c <= c2; c += 1) {
            if (!isSelectable(r, c)) continue;
            keys.push(makeSelectKey(row.id, c));
        }
    };
    if (indexedRows) {
        // A rectangle can span millions of unloaded rows. Visit the cached keys only.
        const indexes = [...indexedRows.keys()].filter(index => index >= r1 && index <= r2).sort((a, b) => a - b);
        for (const index of indexes) appendRow(index, indexedRows.get(index));
    } else {
        for (let index = r1; index <= r2; index += 1) appendRow(index, rows[index]);
    }
    return keys;
};

export function useCellSelection<T extends Row>({ displayRows, indexedRows, bottomColumnsRef, rootRef, selectCells, onSelectCellsChange, onCopy, onCtrlZ,
        isInteractionActive, ...params }: {
    displayRows: Array<T | InternalGroupRow<T> | InternalExpandedRow<T>>
    indexedRows?: ReadonlyMap<number, T>
    indexedRowCount?: number
    selectionViewport?: () => { virtual: VirtualHandle | null; left: number; right: number; top: number; bottom: number }
    findBrowseStart?: () => number
    bottomColumnsRef: Ref<ColumnType<T>[]>
    rootRef?: Ref<HTMLElement | null>
    selectCells?: Key[]
    onSelectCellsChange?: (cells: Key[]) => void
    onCopy?: (cells: Array<{ rowId: Key; rowIndex: number; columnIndex: number; columnName: string; value: unknown }>) => void
    editing: boolean
    isCovered: (row: number, column: number) => boolean
    onNavigate: (row: number, column: number) => void
    onPasteRecords?: (records: CellEditRecord[]) => void
    onCtrlY?: () => boolean
    onCtrlZ?: () => boolean
    isInteractionActive: () => boolean
}): {
    pasteError: string | undefined;
    dragRect: { anchor: { rowIndex: number; columnIndex: number }; end: { rowIndex: number; columnIndex: number } } | null;
    committedSelectCells: Key[];
    selectedKeySet: Set<string>;
    anchorCell: SelectionAnchor | null;
    rowIdToIndex: Map<Key, number>;
    emitSelectCells: (next: Key[]) => void;
    selectSingleCell: (rowIndex: number, columnIndex: number) => void;
    handleCellMouseDown: (rowIndex: number, columnIndex: number, event: DOMEvent<HTMLDivElement, MouseEvent>) => void;
    handleCellMouseEnter: (_rowIndex: number, _columnIndex: number, event: DOMEvent<HTMLDivElement, MouseEvent>) => void;
    getCellSelectionState: (rowIndex: number, columnIndex: number, mergeCell?: MergeCell) => CellSelectionState | undefined;
} {

    // Stable index lookup for the memoized cell handlers, in either row model.
    const getRow = (index: number) => indexedRows ? indexedRows.get(index) : displayRows[index];

    const instanceId = useId();
    const batchSequence = useRef(0);
    const rangeOrigin = useRef<SelectionAnchor | null>(null);
    const [pasteError, setPasteError] = useState<string>();
    const onCopyRef = useRef(onCopy);
    onCopyRef.current = onCopy;
    const onCtrlZRef = useRef(onCtrlZ);
    onCtrlZRef.current = onCtrlZ;

    const [innerSelectCells, setInnerSelectCells] = useState<Key[]>([]);
    const [anchorCell, setAnchorCell] = useState<SelectionAnchor | null>(null);
    const [dragRect, setDragRect] = useState<{
        anchor: { rowIndex: number; columnIndex: number }
        end: { rowIndex: number; columnIndex: number }
    } | null>(null);
    const isDraggingRef = useRef(false);
    const dragRectRef = useRef<typeof dragRect>(null);
    dragRectRef.current = dragRect;
    const pendingDragEndRef = useRef<{ rowIndex: number; columnIndex: number } | null>(null);
    const dragFrameRef = useRef<number | null>(null);

    const cancelDragFrame = () => {
        if (dragFrameRef.current == null) return;
        if (typeof globalThis.cancelAnimationFrame === "function") {
            globalThis.cancelAnimationFrame(dragFrameRef.current);
        } else {
            globalThis.clearTimeout(dragFrameRef.current);
        }
        dragFrameRef.current = null;
    };

    const scheduleDragEnd = (end: { rowIndex: number; columnIndex: number }) => {
        pendingDragEndRef.current = end;
        if (dragFrameRef.current != null) return;
        const flush = () => {
            dragFrameRef.current = null;
            const nextEnd = pendingDragEndRef.current;
            pendingDragEndRef.current = null;
            if (!nextEnd) return;
            setDragRect((prev) => {
                if (!prev || (prev.end.rowIndex === nextEnd.rowIndex && prev.end.columnIndex === nextEnd.columnIndex)) {
                    return prev;
                }
                const next = { anchor: prev.anchor, end: nextEnd };
                dragRectRef.current = next;
                return next;
            });
        };
        // 先写哨兵，兼容测试环境提供的同步 requestAnimationFrame。
        dragFrameRef.current = -1;
        const frameId = typeof globalThis.requestAnimationFrame === "function"
            ? globalThis.requestAnimationFrame(flush)
            : globalThis.setTimeout(flush, 16) as unknown as number;
        if (dragFrameRef.current === -1) dragFrameRef.current = frameId;
    };

    const committedSelectCells = selectCells ?? innerSelectCells;

    // The keyboard handler only needs a row lookup once it has an anchor.
    const emptyIndex = new Map<Key, number>();
    const readRowIdToIndex = bind(() => {
        const map = new Map<Key, number>();
        (indexedRows ?? displayRows).forEach((row, index) => map.set(row.id, index));
        return map;
    }, () => [displayRows, indexedRows]);

    const canCopy = onCopy !== undefined;
    const readSerializedRowMap = bind(() => {
        const map = new Map<string, { row: T; rowIndex: number }>();
        if (!canCopy) return map;
        (indexedRows ?? displayRows).forEach((row, rowIndex) => {
            if (isInternalRow(row)) return;
            const serializedId = String(row.id);
            // 保持旧版 displayRows.find 的“第一个同字符串 id 命中”语义。
            if (!map.has(serializedId)) map.set(serializedId, { row: row as T, rowIndex });
        });
        return map;
    }, () => [displayRows, indexedRows, canCopy]);

    const emitSelectCells = (next: Key[]) => {
        if (selectCells == null) setInnerSelectCells(next);
        onSelectCellsChange?.(next);
    };

    const readSelectedKeySet = bind(() => {
        const set = new Set<string>();
        committedSelectCells.forEach((key) => set.add(String(key)));
        return set;
    }, () => [committedSelectCells]);

    const isCellSelected = (rowIndex: number, columnIndex: number): boolean => {
        const row = getRow(rowIndex);
        if (!row || isInternalRow(row)) return false;
        if (bottomColumnsRef.current[columnIndex]?.selectable === false) return false;
        if (dragRect) {
            const minRow = Math.min(dragRect.anchor.rowIndex, dragRect.end.rowIndex);
            const maxRow = Math.max(dragRect.anchor.rowIndex, dragRect.end.rowIndex);
            const minColumn = Math.min(dragRect.anchor.columnIndex, dragRect.end.columnIndex);
            const maxColumn = Math.max(dragRect.anchor.columnIndex, dragRect.end.columnIndex);
            return rowIndex >= minRow && rowIndex <= maxRow
                && columnIndex >= minColumn && columnIndex <= maxColumn;
        }
        return readSelectedKeySet().has(makeSelectKey(row.id, columnIndex));
    };

    const readAnchorRowIndex = bind(() => {
        if (!anchorCell) return -1;
        return readRowIdToIndex().get(anchorCell.rowId) ?? -1;
    }, () => [anchorCell, displayRows, indexedRows]);

    // rows 重排后若锚点行已不存在，清除锚点与选区
    useLayoutEffect(() => {
        if (anchorCell && !readRowIdToIndex().has(anchorCell.rowId)) {
            setAnchorCell(null);
            if (committedSelectCells.length > 0) emitSelectCells([]);
        }
    }, () => [anchorCell, displayRows, indexedRows, committedSelectCells, emitSelectCells]);

    const activeElement = (doc: Document) =>
        ((rootRef?.current?.getRootNode?.() as ShadowRoot | undefined)?.activeElement ?? doc.activeElement) as HTMLElement | null;
    const handleCellMouseDown = (rowIndex: number, columnIndex: number, event: DOMEvent<HTMLDivElement, MouseEvent>) => {
        if (event.button !== 0) return;
        const row = getRow(rowIndex);
        if (!row || isInternalRow(row)) return;
        if (bottomColumnsRef.current[columnIndex]?.selectable === false) return;
        rangeOrigin.current = null;
        const cell = { rowIndex, columnIndex };
        const keyString = makeSelectKey(row.id, columnIndex);

        if (event.shiftKey && anchorCell && readAnchorRowIndex() >= 0) {
            const nextRect = { anchor: { rowIndex: readAnchorRowIndex(), columnIndex: anchorCell.columnIndex }, end: cell };
            dragRectRef.current = nextRect;
            setDragRect(nextRect);
            isDraggingRef.current = true;
        } else if (event.ctrlKey || event.metaKey) {
            const next = readSelectedKeySet().has(keyString)
                ? committedSelectCells.filter((k) => String(k) !== keyString)
                : [...committedSelectCells, keyString];
            emitSelectCells(next);
            setAnchorCell({ rowId: row.id, columnIndex });
        } else {
            setAnchorCell({ rowId: row.id, columnIndex });
            const nextRect = { anchor: cell, end: cell };
            dragRectRef.current = nextRect;
            setDragRect(nextRect);
            isDraggingRef.current = true;
        }
        const document = event.currentTarget?.ownerDocument ?? rootRef?.current?.ownerDocument ?? globalThis.document;
        activeElement(document)?.blur?.();
        event.preventDefault();
    };

    const handleCellMouseEnter = (_rowIndex: number, _columnIndex: number, event: DOMEvent<HTMLDivElement, MouseEvent>) => {
        if (!isDraggingRef.current) return;
        if (event.buttons === 0) {
            isDraggingRef.current = false;
            cancelDragFrame();
            pendingDragEndRef.current = null;
            return;
        }
        const row = getRow(_rowIndex);
        if (!row || isInternalRow(row)) return;
        scheduleDragEnd({ rowIndex: _rowIndex, columnIndex: _columnIndex });
    };

    const getCellSelectionState = (rowIndex: number, columnIndex: number, mergeCell?: MergeCell): CellSelectionState | undefined => {
        if (!dragRect && readSelectedKeySet().size === 0) return undefined;
        const row = getRow(rowIndex);
        if (!row || isInternalRow(row)) return undefined;
        if (bottomColumnsRef.current[columnIndex]?.selectable === false) return undefined;
        if (!isCellSelected(rowIndex, columnIndex)) return undefined;
        const bottomRowIdx = rowIndex + (mergeCell ? mergeCell.rowSpan + 1 : 1);
        const rightColIdx = columnIndex + (mergeCell ? mergeCell.colSpan + 1 : 1);
        return {
            selected: true,
            isAnchor: anchorCell?.rowId === row.id && anchorCell?.columnIndex === columnIndex,
            edgeTop: !isCellSelected(rowIndex - 1, columnIndex),
            edgeBottom: !isCellSelected(bottomRowIdx, columnIndex),
            edgeLeft: !isCellSelected(rowIndex, columnIndex - 1),
            edgeRight: !isCellSelected(rowIndex, rightColIdx)
        };
    };

    const selectable = (rowIndex: number, columnIndex: number) =>
        bottomColumnsRef.current[columnIndex]?.selectable !== false && !params.isCovered(rowIndex, columnIndex);
    const canBrowse = () => {
        const root = rootRef?.current;
        const active = root && activeElement(root.ownerDocument);
        return root && isInteractionActive() && !params.editing
            && (!active || active === root || active === root.ownerDocument.body);
    };
    const handleBrowseKey = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.isComposing || event.altKey || !canBrowse()) return false;
        if (event.ctrlKey || event.metaKey) {
            const key = event.key.toLowerCase();
            if ((key === 'y' && !event.shiftKey) || (key === 'z' && event.shiftKey)) {
                if (params.onCtrlY?.()) event.preventDefault();
                return true;
            }
            return false;
        }
        const directions: Record<string, [number, number]> = {
            ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
        };
        const delta = directions[event.key];
        if (!delta) return false;
        const columns = bottomColumnsRef.current;
        let r = readAnchorRowIndex();
        let c = anchorCell?.columnIndex ?? -1;
        if (r < 0 || c < 0 || c >= columns.length) {
            r = params.findBrowseStart?.() ?? displayRows.findIndex(row => !isInternalRow(row));
            c = r < 0 ? -1 : columns.findIndex((_, index) => selectable(r, index));
        } else {
            let nextRow;
            do {
                r += delta[0];
                c += delta[1];
                nextRow = getRow(r);
            } while (nextRow && columns[c] && (isInternalRow(nextRow) || !selectable(r, c)));
        }
        event.preventDefault();
        const row = getRow(r);
        if (!columns[c]) return true;
        if (!row) {
            if (r >= 0 && r < (params.indexedRowCount ?? 0)) params.onNavigate(r, c);
            return true;
        }
        const target = { rowId: row.id, columnIndex: c };
        if (!event.shiftKey || !rangeOrigin.current) rangeOrigin.current = event.shiftKey ? anchorCell ?? target : target;
        const origin = rangeOrigin.current;
        const originRow = readRowIdToIndex().get(origin.rowId) ?? r;
        emitSelectCells(buildRectKeys(displayRows, indexedRows, { rowIndex: originRow, columnIndex: origin.columnIndex },
            { rowIndex: r, columnIndex: c }, selectable));
        setAnchorCell(target);
        rootRef?.current?.focus({ preventScroll: true });
        params.onNavigate(r, c);
        return true;
    };
    const handlePaste = (event: ClipboardEvent) => {
        if (event.defaultPrevented || !canBrowse() || !params.onPasteRecords || !anchorCell || readAnchorRowIndex() < 0 || !event.clipboardData) return;
        if (!Array.from(event.clipboardData.types).includes('text/plain')) return;
        event.preventDefault();
        try {
            const records = getPasteRecords(event.clipboardData.getData('text/plain'), readAnchorRowIndex(), anchorCell.columnIndex,
                displayRows, bottomColumnsRef.current, params.isCovered, instanceId + '-' + (++batchSequence.current));
            params.onPasteRecords(records);
            setPasteError(undefined);
        } catch (error) {
            setPasteError(error instanceof Error ? error.message : String(error));
        }
    };
    const finishRange = (a: { rowIndex: number; columnIndex: number }, b: typeof a) =>
        emitSelectCells(buildRectKeys(displayRows, indexedRows, a, b, selectable));

    useLayoutEffect(() => {
        const root = rootRef?.current;
        const doc = root?.ownerDocument ?? globalThis.document;
        const win = doc.defaultView!;
        const scope = root?.getRootNode() as Document | ShadowRoot;
        let x = 0, y = 0, frame = 0, last = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let touch = false;
        const cellAt = () => {
            const el = scope?.elementFromPoint?.(x, y)?.closest('[role=gridcell]');
            const row = el?.closest<HTMLElement>('[data-row-index]');
            if (!row || row.closest('[role=grid]') !== root) return;
            const rowIndex = Number(row.dataset.rowIndex);
            const columnIndex = Number(el?.getAttribute('aria-colindex')) - 1;
            if (columnIndex >= 0 && selectable(rowIndex, columnIndex)) return { rowIndex, columnIndex };
        };
        function tick(now: number) {
            frame = 0;
            if (!isDraggingRef.current || !root || !params.selectionViewport) return;
            const bounds = root.getBoundingClientRect();
            const { left, right, top, bottom, virtual } = params.selectionViewport();
            const dx = edgeSpeed(x - bounds.left - left, bounds.width - left - right);
            const dy = edgeSpeed(y - bounds.top - top, bounds.height - top - bottom);
            const view = root.querySelector<HTMLElement>('[data-table-viewport]');
            const horizontal = view && (dx < 0 ? view.scrollLeft > 0 : dx > 0 && view.scrollLeft + view.clientWidth < view.scrollWidth);
            const vertical = view && (dy < 0 ? view.scrollTop > 0 : dy > 0 && view.scrollTop + view.clientHeight < view.scrollHeight);
            if (view && (horizontal || vertical) && x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) {
                const dt = (last ? Math.min(now - last, 32) : 16) / 1000;
                virtual?.scrollTo({ left: view.scrollLeft + dx * dt, top: view.scrollTop + dy * dt });
                last = now;
                frame = win.requestAnimationFrame(tick);
            } else last = 0;
            const end = cellAt();
            if (end && (touch || dx || dy)) scheduleDragEnd(end);
        }
        function move(point: MouseEvent | Touch) {
            if (!isDraggingRef.current) return;
            x = point.clientX;
            y = point.clientY;
            if (!frame) frame = win.requestAnimationFrame(tick);
        }
        function finish() {
            clearTimeout(timer);
            touch = false;
            if (frame) win.cancelAnimationFrame(frame);
            frame = last = 0;
            if (!isDraggingRef.current) return;
            isDraggingRef.current = false;
            const rect = dragRectRef.current;
            if (rect) finishRange(rect.anchor, pendingDragEndRef.current ?? rect.end);
            cancelDragFrame();
            pendingDragEndRef.current = null;
            dragRectRef.current = null;
            setDragRect(null);
        }
        // A normal swipe still scrolls. Reserve touch selection for a deliberate hold.
        function startTouch(e: TouchEvent) {
            clearTimeout(timer);
            if (e.touches.length !== 1 || !(e.target instanceof Element)
                || e.target.closest('input,button,textarea,a,[contenteditable], [role=separator]')) return;
            x = e.touches[0].clientX;
            y = e.touches[0].clientY;
            const anchor = cellAt();
            if (!anchor) return;
            timer = setTimeout(() => {
                const row = getRow(anchor.rowIndex);
                if (!row || isInternalRow(row) || params.editing) return;
                touch = true;
                setAnchorCell({ rowId: row.id, columnIndex: anchor.columnIndex });
                dragRectRef.current = { anchor, end: anchor };
                setDragRect(dragRectRef.current);
                isDraggingRef.current = true;
            }, 350);
        }
        function moveTouch(e: TouchEvent) {
            if (!touch) {
                const point = e.touches[0];
                if (!point || Math.hypot(point.clientX - x, point.clientY - y) > 6) clearTimeout(timer);
                return;
            }
            if (e.cancelable) e.preventDefault();
            if (e.touches.length) move(e.touches[0]);
        }
        win.addEventListener('mousemove', move);
        win.addEventListener('mouseup', finish);
        win.addEventListener('blur', finish);
        root?.addEventListener('touchstart', startTouch, { passive: true });
        root?.addEventListener('touchmove', moveTouch, { passive: false });
        root?.addEventListener('touchend', finish);
        root?.addEventListener('touchcancel', finish);
        return () => {
            clearTimeout(timer);
            if (frame) win.cancelAnimationFrame(frame);
            win.removeEventListener('mousemove', move);
            win.removeEventListener('mouseup', finish);
            win.removeEventListener('blur', finish);
            root?.removeEventListener('touchstart', startTouch);
            root?.removeEventListener('touchmove', moveTouch);
            root?.removeEventListener('touchend', finish);
            root?.removeEventListener('touchcancel', finish);
        };
    }, []);

    useLayoutEffect(() => {
        const document = rootRef?.current?.ownerDocument ?? globalThis.document;
        const target = document.defaultView ?? document;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (!isInteractionActive() || event.defaultPrevented || event.isComposing || handleBrowseKey(event)) return;
            const isMod = event.ctrlKey || event.metaKey;

            // Ctrl/Cmd+Z：撤销
            if (isMod && !event.shiftKey && event.key === "z") {
                const tag = activeElement(document)?.tagName?.toLowerCase();
                if (tag !== "input" && tag !== "textarea" && tag !== "select") {
                    if (onCtrlZRef.current?.()) event.preventDefault();
                    return;
                }
            }

            // Ctrl/Cmd+C：复制选区数据
            if (isMod && !event.shiftKey && event.key === "c") {
                const tag = activeElement(document)?.tagName?.toLowerCase();
                if (tag !== "input" && tag !== "textarea" && tag !== "select") {
                    if (committedSelectCells.length > 0 && onCopyRef.current) {
                        const cells = committedSelectCells.flatMap((key) => {
                            const str = String(key);
                            const sepIdx = str.indexOf(KEY_SEP);
                            const rowIdRaw = str.substring(0, sepIdx);
                            const columnIndex = Number(str.substring(sepIdx + 1));
                            const column = bottomColumnsRef.current[columnIndex];
                            if (!column) return [];
                            const rowEntry = readSerializedRowMap().get(rowIdRaw);
                            if (indexedRows && !rowEntry) return [];
                            const value = rowEntry
                                ? getDataValueAccessor(column.name).get(rowEntry.row.dataRef)
                                : undefined;
                            return [{
                                rowId: rowEntry?.row.id ?? rowIdRaw as Key,
                                rowIndex: rowEntry?.rowIndex ?? -1,
                                columnIndex,
                                columnName: column.name,
                                value,
                            }];
                        });
                        onCopyRef.current(cells);
                        event.preventDefault();
                    }
                    return;
                }
            }

            // Esc：清空选区与锚点
            if (event.key !== "Escape") return;
            if (committedSelectCells.length === 0 && anchorCell == null && dragRectRef.current == null) return;
            rangeOrigin.current = null;
            setPasteError(undefined);
            setAnchorCell(null);
            setDragRect(null);
            isDraggingRef.current = false;
            if (committedSelectCells.length > 0) emitSelectCells([]);
        };

        target.addEventListener('paste', handlePaste as EventListener);
        target.addEventListener("keydown", handleKeyDown as EventListener);
        return () => {
            target.removeEventListener('paste', handlePaste as EventListener);
            target.removeEventListener("keydown", handleKeyDown as EventListener);
        };
    }, () => [rootRef, indexedRows, emitSelectCells, committedSelectCells, anchorCell, displayRows, canCopy && committedSelectCells.length ? readSerializedRowMap() : null, bottomColumnsRef, isInteractionActive, cancelDragFrame]);

    useEffect(() => () => {
        cancelDragFrame();
        pendingDragEndRef.current = null;
    }, []);

    const selectSingleCell = (rowIndex: number, columnIndex: number) => {
        const row = getRow(rowIndex);
        if (!row || isInternalRow(row)) return;
        if (bottomColumnsRef.current[columnIndex]?.selectable === false) return;
        rangeOrigin.current = null;
        setAnchorCell({ rowId: row.id, columnIndex });
        dragRectRef.current = null;
        setDragRect(null);
        emitSelectCells([makeSelectKey(row.id, columnIndex)]);
    };

    return {
        get pasteError() { return pasteError; },
        get dragRect() { return dragRect; },
        get committedSelectCells() { return committedSelectCells; },
        get selectedKeySet() { return readSelectedKeySet(); },
        get anchorCell() { return anchorCell; },
        get rowIdToIndex() { return anchorCell ? readRowIdToIndex() : emptyIndex; },
        get emitSelectCells() { return emitSelectCells; },
        get selectSingleCell() { return selectSingleCell; },
        get handleCellMouseDown() { return handleCellMouseDown; },
        get handleCellMouseEnter() { return handleCellMouseEnter; },
        get getCellSelectionState() { return getCellSelectionState; },
    };
}
