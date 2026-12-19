import { type DOMEvent, type Ref, useEffect, useRef, useState } from "@crab-dev/aot-dom";

export const MIN_COL_WIDTH = 30;

// Native Tab scrolling ignores pinned headers. Correct the final position
// after the browser scroll and any controlled width update have committed.
function revealResizeHandle(handle: HTMLElement, win: Window) {
    if (!handle.isConnected || handle.ownerDocument.activeElement !== handle) return;
    const viewport = handle.closest<HTMLElement>('[data-table-viewport]');
    if (!viewport || !viewport.offsetWidth) return;
    const rect = viewport.getBoundingClientRect();
    const scale = rect.width / viewport.offsetWidth;
    if (!scale) return;
    const css = win.getComputedStyle(viewport);
    const left = rect.left + (parseFloat(css.getPropertyValue('--rc-table-fixed-left-width')) || 0) * scale;
    let right = rect.right - (parseFloat(css.getPropertyValue('--rc-table-fixed-right-width')) || 0) * scale;
    const bounds = handle.getBoundingClientRect();
    // Virtual overlays its scrollbar beside the scroll box, so clientWidth
    // includes pixels that cannot receive pointer events. Use the visible
    // track's actual edge, including theme sizing and transforms.
    const centerY = bounds.top + bounds.height / 2;
    for (let overlay = viewport.nextElementSibling; overlay; overlay = overlay.nextElementSibling) {
        const track = overlay.getBoundingClientRect();
        if (track.right >= right && track.left < right && track.top <= centerY && track.bottom > centerY) {
            right = track.left;
        }
    }
    if (right - left < bounds.width) return;
    if (bounds.left < left) viewport.scrollLeft += Math.floor((bounds.left - left) / scale);
    else if (bounds.right > right) viewport.scrollLeft += Math.ceil((bounds.right - right) / scale);
}

// A flat grid with explicit widths can preview a drag on the mounted column.
// Keep the virtual geometry authoritative for grouped, pinned and auto-size changes.
function previewColumn(handle: HTMLElement, index: number, start: number) {
    const viewport = handle.closest<HTMLElement>('[data-table-viewport]');
    const group = handle.closest<HTMLElement>('[role="rowgroup"]');
    if (!viewport || !group) return;
    const total = parseFloat(group.style.width);
    if (!Number.isFinite(total) || total <= viewport.clientWidth) return;
    const rows = [group, ...viewport.querySelectorAll<HTMLElement>(
        ':scope > [data-row-index], :scope > [role="rowgroup"] > [role="row"]')];
    const cells = rows.flatMap(row => {
        const cell = row.querySelector<HTMLElement>(`:scope > [aria-colindex="${index + 1}"]`);
        return cell ? [cell] : [];
    });
    const left = viewport.scrollLeft;
    const top = viewport.scrollTop;
    // Shrinking beyond mounted columns needs a fresh virtual window to avoid a blank strip.
    const headers = group.querySelectorAll<HTMLElement>('[role="columnheader"]');
    const edge = headers[headers.length - 1];
    if (!edge) return;
    const spare = edge.getBoundingClientRect().right - viewport.getBoundingClientRect().right;
    const write = (width: number) => {
        // The current content span is the separator's accessible range. It
        // grows with the column and does not cap the user's drag distance.
        const span = total + width - start;
        handle.setAttribute('aria-valuemin', String(Math.min(MIN_COL_WIDTH, width)));
        handle.setAttribute('aria-valuemax', String(Math.max(width, span)));
        handle.setAttribute('aria-valuenow', String(width));
        handle.setAttribute('aria-valuetext', width + ' px');
        for (const cell of cells) cell.style.width = width + 'px';
        for (const row of rows) row.style.width = span + 'px';
    };
    return {
        update(width: number) {
            if (left !== viewport.scrollLeft || top !== viewport.scrollTop ||
                start - width > spare || total + width - start < left + viewport.clientWidth) return false;
            write(width);
            return true;
        },
        restore() { write(start); },
    };
}

export function useColumnResize({ bottomColumnsRef, onColumnResize, rootRef, canPreview }: {
    canPreview?: (index: number) => boolean
    bottomColumnsRef: Ref<{ name: string }[]>
    rootRef?: Ref<HTMLElement | null>
    onColumnResize?: (columnName: string, width: number) => void
}): {
    resizedWidths: Record<string, number>;
    syncColumnWidths: (columns: { name: string; width?: number }[]) => void;
    handleResizeMouseDown: (columnIndex: number, e: DOMEvent<HTMLDivElement, MouseEvent>) => void;
    scheduleResizeReveal: (handle: HTMLElement) => void;
    handleResizeKeyDown: (columnIndex: number, delta: number) => void;
    gridTemplateColumnsRef: Ref<number[]>;
} {

    const [resizedWidths, setResizedWidths] = useState<Record<string, number>>({});
    // Drop local overrides only when the owner changes the declared width.
    const declaredWidths = useRef(new Map<string, number | undefined>());
    const syncColumnWidths = (columns: { name: string; width?: number }[]) => {
        const previous = declaredWidths.current;
        const next = new Map(columns.map(column => [column.name, column.width] as const));
        declaredWidths.current = next;
        const changed = Object.keys(resizedWidths).filter(name => previous.get(name) !== next.get(name));
        if (!changed.length) return;
        setResizedWidths(current => {
            const remaining = { ...current };
            for (const name of changed) delete remaining[name];
            return remaining;
        });
    };
    const resizeDragRef = useRef<{ handle: HTMLElement; columnName: string; startX: number; startWidth: number } | null>(null);
    const gridTemplateColumnsRef = useRef<number[]>([]) as Ref<number[]>;
    const preview = useRef<ReturnType<typeof previewColumn>>(undefined);
    const pendingCommit = useRef(0);
    const pointer = useRef<number | null>(null);
    const resizeFrameRef = useRef<number | null>(null);
    const pendingResizeRef = useRef<{ columnName: string; width: number } | null>(null);
    const previousBodyStyleRef = useRef<{ body: HTMLElement; cursor: string; userSelect: string } | null>(null);
    // 全局 mouseup 监听通过实时属性读取最新回调。

    const restoreBodyStyles = () => {
        const previous = previousBodyStyleRef.current;
        if (!previous) return;
        previous.body.style.cursor = previous.cursor;
        previous.body.style.userSelect = previous.userSelect;
        previousBodyStyleRef.current = null;
    };

    const endResize = () => {
        const drag = resizeDragRef.current;
        if (!drag) return;
        preview.current?.restore();
        preview.current = undefined;
        resizeDragRef.current = null;
        if (resizeFrameRef.current !== null) cancelAnimationFrame(resizeFrameRef.current);
        resizeFrameRef.current = null;
        pendingResizeRef.current = null;
        drag.handle.removeAttribute('data-resizing');
        drag.handle.setAttribute('data-resize-released', '');
        if (pointer.current !== null && drag.handle.hasPointerCapture?.(pointer.current)) {
            drag.handle.releasePointerCapture(pointer.current);
        }
        pointer.current = null;
        restoreBodyStyles();
    };

    const handleResizeMouseDown = (columnIndex: number, e: DOMEvent<HTMLDivElement, MouseEvent>) => {
        if (e.button !== 0 || resizeDragRef.current) return;
        e.preventDefault();
        e.stopPropagation();
        const column = bottomColumnsRef.current[columnIndex];
        if (!column) return;
        const body = e.currentTarget?.ownerDocument.body ?? rootRef?.current?.ownerDocument.body ?? globalThis.document.body;
        if (!previousBodyStyleRef.current) {
            previousBodyStyleRef.current = {
                body,
                cursor: body.style.cursor,
                userSelect: body.style.userSelect,
            };
        }
        pendingCommit.current++;
        pointer.current = 'pointerId' in e ? Number(e.pointerId) : null;
        const handle = e.currentTarget;
        if (pointer.current !== null && e.isTrusted) handle.setPointerCapture?.(pointer.current);
        handle.setAttribute('data-resizing', '');
        resizeDragRef.current = {
            handle,
            columnName: column.name,
            startX: e.clientX,
            startWidth: gridTemplateColumnsRef.current[columnIndex],
        };
        if (canPreview?.(columnIndex)) {
            preview.current = previewColumn(handle, columnIndex, resizeDragRef.current.startWidth);
        }
        body.style.cursor = "col-resize";
        body.style.userSelect = "none";
    };

    const revealFrame = useRef<{ win: Window; id: number } | null>(null);
    const cancelReveal = () => {
        const frame = revealFrame.current;
        if (frame) frame.win.cancelAnimationFrame(frame.id);
        revealFrame.current = null;
    };
    const scheduleResizeReveal = (handle: HTMLElement) => {
        const win = handle.ownerDocument.defaultView;
        if (!win || handle.ownerDocument.activeElement !== handle) return;
        cancelReveal();
        const id = win.requestAnimationFrame(() => {
            revealFrame.current = null;
            revealResizeHandle(handle, win);
        });
        revealFrame.current = { win, id };
    };

    const handleResizeKeyDown = (columnIndex: number, delta: number) => {
        const column = bottomColumnsRef.current[columnIndex];
        if (!column) return;
        const currentWidth = gridTemplateColumnsRef.current[columnIndex] ?? MIN_COL_WIDTH;
        const newWidth = Math.max(MIN_COL_WIDTH, currentWidth + delta);
        setResizedWidths(prev => ({ ...prev, [column.name]: newWidth }));
        onColumnResize?.(column.name, newWidth);
    };

    useEffect(() => {
        const document = rootRef?.current?.ownerDocument ?? globalThis.document;
        const target = document.defaultView ?? document;
        const onMouseMove = (e: MouseEvent) => {
            if (!resizeDragRef.current) return;
            const { columnName, startX, startWidth } = resizeDragRef.current;
            const newWidth = Math.max(MIN_COL_WIDTH, startWidth + e.clientX - startX);
            pendingResizeRef.current = { columnName, width: newWidth };
            if (resizeFrameRef.current !== null) return;
            resizeFrameRef.current = requestAnimationFrame(() => {
                resizeFrameRef.current = null;
                const pending = pendingResizeRef.current;
                pendingResizeRef.current = null;
                if (!pending || preview.current?.update(pending.width)) return;
                preview.current?.restore();
                preview.current = undefined;
                setResizedWidths(prev => ({ ...prev, [pending.columnName]: pending.width }));
            });
        };
        const onMouseUp = (e: MouseEvent) => {
            if (!resizeDragRef.current) return;
            const { columnName, startX, startWidth } = resizeDragRef.current;
            const newWidth = Math.max(MIN_COL_WIDTH, startWidth + e.clientX - startX);
            const localPreview = preview.current;
            endResize();
            const commit = () => setResizedWidths(prev => prev[columnName] === newWidth
                ? prev : { ...prev, [columnName]: newWidth });
            if (!localPreview || !onColumnResize) {
                commit();
                onColumnResize?.(columnName, newWidth);
                return;
            }
            // Let a controlled owner supply the authoritative width first. A listener
            // that only records the event still gets the local update before paint.
            const ticket = ++pendingCommit.current;
            const declared = declaredWidths.current.get(columnName);
            onColumnResize(columnName, newWidth);
            queueMicrotask(() => {
                if (pendingCommit.current === ticket && declaredWidths.current.get(columnName) === declared
                    && startWidth !== newWidth) commit();
            });
        };
        const pointerMove = (event: Event) => {
            if ((event as PointerEvent).pointerId === pointer.current) onMouseMove(event as PointerEvent);
        };
        const pointerEnd = (event: Event) => {
            if ((event as PointerEvent).pointerId !== pointer.current) return;
            if (event.type === 'pointercancel') endResize();
            else onMouseUp(event as PointerEvent);
        };
        target.addEventListener('blur', endResize);
        target.addEventListener('pointermove', pointerMove);
        target.addEventListener('pointerup', pointerEnd);
        target.addEventListener('pointercancel', pointerEnd);
        target.addEventListener("mousemove", onMouseMove as EventListener);
        target.addEventListener("mouseup", onMouseUp as EventListener);
        return () => {
            pendingCommit.current++;
            cancelReveal();
            target.removeEventListener('pointermove', pointerMove);
            target.removeEventListener('pointerup', pointerEnd);
            target.removeEventListener('pointercancel', pointerEnd);
            target.removeEventListener("mousemove", onMouseMove as EventListener);
            target.removeEventListener("mouseup", onMouseUp as EventListener);
            target.removeEventListener('blur', endResize);
            endResize();
        };
    }, []);

    return { syncColumnWidths, scheduleResizeReveal, get resizedWidths() { return resizedWidths; }, get handleResizeMouseDown() { return handleResizeMouseDown; }, get handleResizeKeyDown() { return handleResizeKeyDown; }, get gridTemplateColumnsRef() { return gridTemplateColumnsRef; } };
}
