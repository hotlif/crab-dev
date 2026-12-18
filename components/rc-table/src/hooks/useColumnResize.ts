import { type DOMEvent, type Ref, useEffect, useRef, useState } from "@crab-dev/aot-dom";

export function useColumnResize({ bottomColumnsRef, onColumnResize, rootRef }: {
    bottomColumnsRef: Ref<{ name: string }[]>
    rootRef?: Ref<HTMLElement | null>
    onColumnResize?: (columnName: string, width: number) => void
}): {
    resizedWidths: Record<string, number>;
    syncColumnWidths: (columns: { name: string; width?: number }[]) => void;
    handleResizeMouseDown: (columnIndex: number, e: DOMEvent<HTMLDivElement, MouseEvent>) => void;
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
    const resizeDragRef = useRef<{ columnName: string; startX: number; startWidth: number } | null>(null);
    const gridTemplateColumnsRef = useRef<number[]>([]) as Ref<number[]>;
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

    const handleResizeMouseDown = (columnIndex: number, e: DOMEvent<HTMLDivElement, MouseEvent>) => {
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
        pointer.current = 'pointerId' in e ? Number(e.pointerId) : null;
        resizeDragRef.current = {
            columnName: column.name,
            startX: e.clientX,
            startWidth: gridTemplateColumnsRef.current[columnIndex],
        };
        body.style.cursor = "col-resize";
        body.style.userSelect = "none";
    };

    const handleResizeKeyDown = (columnIndex: number, delta: number) => {
        const MIN_COL_WIDTH = 30;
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
        const MIN_COL_WIDTH = 30;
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
                if (pending) setResizedWidths(prev => ({ ...prev, [pending.columnName]: pending.width }));
            });
        };
        const onMouseUp = (e: MouseEvent) => {
            if (!resizeDragRef.current) return;
            const { columnName, startX, startWidth } = resizeDragRef.current;
            const newWidth = Math.max(MIN_COL_WIDTH, startWidth + e.clientX - startX);
            if (resizeFrameRef.current !== null) cancelAnimationFrame(resizeFrameRef.current);
            resizeFrameRef.current = null;
            pendingResizeRef.current = null;
            setResizedWidths(prev => ({ ...prev, [columnName]: newWidth }));
            onColumnResize?.(columnName, newWidth);
            resizeDragRef.current = null;
            restoreBodyStyles();
        };
        const pointerMove = (event: Event) => {
            if ((event as PointerEvent).pointerId === pointer.current) onMouseMove(event as PointerEvent);
        };
        const pointerEnd = (event: Event) => {
            if ((event as PointerEvent).pointerId !== pointer.current) return;
            onMouseUp(event as PointerEvent);
            pointer.current = null;
        };
        target.addEventListener('pointermove', pointerMove);
        target.addEventListener('pointerup', pointerEnd);
        target.addEventListener('pointercancel', pointerEnd);
        target.addEventListener("mousemove", onMouseMove as EventListener);
        target.addEventListener("mouseup", onMouseUp as EventListener);
        return () => {
            target.removeEventListener('pointermove', pointerMove);
            target.removeEventListener('pointerup', pointerEnd);
            target.removeEventListener('pointercancel', pointerEnd);
            target.removeEventListener("mousemove", onMouseMove as EventListener);
            target.removeEventListener("mouseup", onMouseUp as EventListener);
            if (resizeFrameRef.current !== null) cancelAnimationFrame(resizeFrameRef.current);
            resizeFrameRef.current = null;
            pendingResizeRef.current = null;
            resizeDragRef.current = null;
            restoreBodyStyles();
        };
    }, []);

    return { syncColumnWidths, get resizedWidths() { return resizedWidths; }, get handleResizeMouseDown() { return handleResizeMouseDown; }, get handleResizeKeyDown() { return handleResizeKeyDown; }, get gridTemplateColumnsRef() { return gridTemplateColumnsRef; } };
}
