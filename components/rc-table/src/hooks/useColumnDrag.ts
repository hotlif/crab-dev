import { bind, type DOMEvent, useEvent, useEffect, useRef, useState } from "@crab-dev/aot-dom";
import type { ColumnType, Row } from "../types.js";

export type DropSide = 'left' | 'right';

export interface DropIndicator {
    columnName: string;
    side: DropSide;
}

interface DragState {
    columnName: string;
    // null = 顶层列拖拽；string = 该父分组名下的子列拖拽
    groupName: string | null;
}

export function useColumnDrag<T extends Row>({ sColumns, onColumnOrderChange, onGroupColumnOrderChange }: {
    sColumns: ColumnType<T>[]
    onColumnOrderChange?: (orderedColumnNames: string[]) => void
    onGroupColumnOrderChange?: (groupName: string, orderedChildNames: string[]) => void
}): {
    draggingColumnName: string | null;
    draggingGroupName: string | null;
    dropIndicator: DropIndicator | null;
    handleDragStart: (columnName: string, groupName: string | null, e: DOMEvent<HTMLDivElement, DragEvent>) => void;
    handleDragOver: (columnName: string, groupName: string | null, e: DOMEvent<HTMLDivElement, DragEvent>, isSubCell?: boolean) => void;
    handleDrop: (columnName: string, groupName: string | null, e: DOMEvent<HTMLDivElement, DragEvent>) => void;
    handleDragEnd: () => void;
    handleDragLeave: (e: DOMEvent<HTMLDivElement, DragEvent>) => void;
} {

    const [draggingState, setDraggingState] = useState<DragState | null>(null);
    const [dropIndicator, setDropIndicator] = useState<DropIndicator | null>(null);

    const dropIndicatorRef = useRef<DropIndicator | null>(null);
    dropIndicatorRef.current = dropIndicator;

    const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => {
        if (clearTimerRef.current !== null) clearTimeout(clearTimerRef.current);
    }, []);

    // 顶层非固定列名（用于顶层重排）
    const readMovableTopNames = bind(
        () => sColumns.filter(c => !c.fixed).map(c => c.name),
        () => [sColumns]
    );

    // 分组名 → 子列名数组（用于组内重排）
    const readGroupChildrenMap = bind(() => {
        const map = new Map<string, string[]>();
        sColumns.forEach(col => {
            if (col.children && col.children.length > 0) {
                map.set(col.name, col.children.map(c => c.name));
            }
        });
        return map;
    }, () => [sColumns]);

    // groupName: null = 顶层列，string = 子列所属父分组名
    const handleDragStart = useEvent((columnName: string, groupName: string | null, e: DOMEvent<HTMLDivElement, DragEvent>) => {
        setDraggingState({ columnName, groupName });
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    });

    const resolveDropSide = (e: DOMEvent<HTMLDivElement, DragEvent>): DropSide => {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        return e.clientX < rect.left + rect.width / 2 ? 'left' : 'right';
    };

    /**
     * columnName: 目标列名（顶层或子列）
     * groupName:  null = 顶层 scope，string = 子列所在父分组名
     * isSubCell:  true 表示顶层拖拽时 r>0 的传播单元格，已在同一列上则不重算 side
     */
    const handleDragOver = useEvent((columnName: string, groupName: string | null, e: DOMEvent<HTMLDivElement, DragEvent>, isSubCell = false) => {
        if (!draggingState) return;

        // 取消待执行的 dragLeave 清除
        // 注：即使 scope 不匹配也先取消，防止鼠标临时经过无效区域（如顶层组头）时指示器消失
        if (clearTimerRef.current !== null) {
            clearTimeout(clearTimerRef.current);
            clearTimerRef.current = null;
        }

        // 拖拽 scope 必须与目标 scope 匹配
        if (draggingState.groupName !== groupName) return;
        if (columnName === draggingState.columnName) return;

        // 顶层拖拽时，目标必须是非固定的顶层列
        if (groupName === null) {
            const targetCol = sColumns.find(c => c.name === columnName);
            if (!targetCol || targetCol.fixed) return;
        }

        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';

        // 子单元格传播（顶层拖拽 r>0）：已在该列上则保持 side，防止抖动
        if (isSubCell && dropIndicatorRef.current?.columnName === columnName) return;

        const side = resolveDropSide(e);
        setDropIndicator(prev =>
            prev?.columnName === columnName && prev.side === side
                ? prev
                : { columnName, side }
        );
    });

    const handleDrop = useEvent((columnName: string, groupName: string | null, e: DOMEvent<HTMLDivElement, DragEvent>) => {
        e.preventDefault();
        const from = draggingState;
        const savedIndicator = dropIndicatorRef.current;

        setDraggingState(null);
        setDropIndicator(null);

        if (clearTimerRef.current !== null) {
            clearTimeout(clearTimerRef.current);
            clearTimerRef.current = null;
        }

        if (!from || columnName === from.columnName) return;
        if (from.groupName !== groupName) return;

        const side = savedIndicator?.columnName === columnName
            ? savedIndicator.side
            : resolveDropSide(e);

        const reorder = (names: string[], fromName: string, toName: string) => {
            const fromIdx = names.indexOf(fromName);
            const toIdx = names.indexOf(toName);
            if (fromIdx < 0 || toIdx < 0) return null;
            let insertAt = side === 'left' ? toIdx : toIdx + 1;
            names.splice(fromIdx, 1);
            if (fromIdx < insertAt) insertAt -= 1;
            names.splice(insertAt, 0, fromName);
            return names;
        };

        if (groupName === null) {
            const result = reorder([...readMovableTopNames()], from.columnName, columnName);
            if (result) onColumnOrderChange?.(result);
        } else {
            const childNames = readGroupChildrenMap().get(groupName) ?? [];
            const result = reorder([...childNames], from.columnName, columnName);
            if (result) onGroupColumnOrderChange?.(groupName, result);
        }
    });

    const handleDragEnd = useEvent(() => {
        setDraggingState(null);
        setDropIndicator(null);
        if (clearTimerRef.current !== null) {
            clearTimeout(clearTimerRef.current);
            clearTimerRef.current = null;
        }
    });

    const handleDragLeave = useEvent((e: DOMEvent<HTMLDivElement, DragEvent>) => {
        if ((e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) return;
        clearTimerRef.current = setTimeout(() => {
            setDropIndicator(null);
            clearTimerRef.current = null;
        }, 0);
    });

    return {
        get draggingColumnName() { return draggingState?.columnName ?? null; },
        get draggingGroupName() { return draggingState?.groupName ?? null; },
        get dropIndicator() { return dropIndicator; },
        get handleDragStart() { return handleDragStart; },
        get handleDragOver() { return handleDragOver; },
        get handleDrop() { return handleDrop; },
        get handleDragEnd() { return handleDragEnd; },
        get handleDragLeave() { return handleDragLeave; },
    };
}
