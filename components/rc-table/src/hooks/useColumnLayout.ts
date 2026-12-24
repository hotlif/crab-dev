import { bind, type Ref, useEffect } from "@crab-dev/aot-dom";
import type { ColumnType, MergeCell, Row } from "../types.js";
import { buildMergeCellLookup, getBottomColumns, getHeaderCellsTwoDimensionalArray, getMaxDepth, isExpandedContentRow, isGroupRow, sortColumns } from "../util.js";
import type { HeaderCellType } from "../util.js";
import type { InternalExpandedRow, InternalGroupRow } from "../util.js";

export const buildHeaderCellOrigins = <T extends Row>(
    headerCells: (HeaderCellType<T> | null)[][],
    columnCount: number,
): number[][] => headerCells.map((row) => {
        const origins = Array.from({ length: columnCount }, () => -1);
        row.forEach((cell) => {
            if (!cell) return;
            for (let columnIndex = cell.columnIndex; columnIndex <= cell.columnIndex + cell.colSpan; columnIndex += 1) {
                origins[columnIndex] = cell.columnIndex;
            }
        });
        return origins;
    });

// Delay allocating a height vector until the first differing row. A custom
// height function can depend on the index, so evaluate it exactly once per row.
export function rowAxis<T extends Row>(rows: Array<T | InternalGroupRow<T> | InternalExpandedRow<T>>,
    fallback: number, group: number, measure?: (row: T, index: number) => number | undefined,
    materialize = false) {
    let sizes = materialize ? new Array<number>(rows.length) : undefined;
    let first = fallback;
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const height = isGroupRow(row) ? row.height ?? group
            : isExpandedContentRow(row) ? row.height ?? fallback
            : measure?.(row as T, i) ?? row.height ?? fallback;
        if (i === 0) first = height;
        if (!sizes && first !== height) sizes = new Array<number>(rows.length).fill(first, 0, i);
        if (sizes) sizes[i] = height;
    }
    return sizes ?? { count: rows.length, itemSize: first };
}

const noHeights: number[] = [];

export function useColumnLayout<T extends Row>({
        columns, width, resizedWidths, isGrouped, isTree, isExpansion, groupBy, headerRowHeight,
        displayRows, getRowHeight, groupRowHeight, defaultRowHeight, mergeCells, bottomColumnsRef
    }: {
    columns: ColumnType<T>[]
    width: number
    resizedWidths: Record<string, number>
    isGrouped: boolean
    isTree: boolean
    isExpansion: boolean
    groupBy: string[]
    headerRowHeight: number
    displayRows: Array<T | InternalGroupRow<T> | InternalExpandedRow<T>>
    getRowHeight?: (row: T, rowIndex: number) => number | undefined
    groupRowHeight: number
    defaultRowHeight: number
    mergeCells: MergeCell[]
    bottomColumnsRef: Ref<ColumnType<T>[]>
}): {
    sColumns: ColumnType<T>[];
    bottomColumns: ColumnType<T>[];
    maxDepth: number;
    headerCells: (HeaderCellType<T> | null)[][];
    headerCellOriginByRow: number[][];
    topLevelHeaderCellOriginByColumn: number[];
    headerGridTemplateRows: number[];
    gridTemplateColumns: number[];
    fixedLeftColumns: ColumnType<T>[];
    fixedRightColumns: ColumnType<T>[];
    fixedLeftColumnsIdx: number[];
    fixedRightColumnsIdx: number[];
    actualHeight: number;
    stickyLeftOffsets: number[];
    stickyRightOffsets: number[];
    columnByName: Map<string, ColumnType<T>>;
    gridTemplateRows: number[];
    uniformRows?: { count: number; itemSize: number };
    skipCellSet: Set<string>;
    mergeCellMap: Map<string, MergeCell>;
    mergeCellsByCoveredRow: Map<number, MergeCell[]>;
    mergeCellsByCoveredColumn: Map<number, MergeCell[]>;
    getCellKey: (rowIndex: number, columnIndex: number) => string;
} {

    const readGroupBySet = bind(() => new Set(groupBy), () => [groupBy]);

    const readSColumns = bind(() => {
        const normalizeColumns = (source: ColumnType<T>[]): ColumnType<T>[] => source.flatMap((column) => {
            if (column.hidden === true) return [];

            const originalChildren = column.children as ColumnType<T>[] | undefined;
            const visibleChildren = originalChildren ? normalizeColumns(originalChildren): undefined;
            // 分组节点的子列全部隐藏时，父节点也不应退化成一个没有数据意义的叶子列。
            if (originalChildren && originalChildren.length > 0 && visibleChildren?.length === 0) return [];

            let normalized: ColumnType<T> = visibleChildren && visibleChildren !== originalChildren
                ? { ...column, children: visibleChildren }
                : column;
            if (isGrouped && normalized.name && readGroupBySet().has(normalized.name)) {
                normalized = { ...normalized, render: () => null, editRender: undefined };
            }
            return [normalized];
        });

        return sortColumns(normalizeColumns(columns));
    }, () => [columns, isGrouped, readGroupBySet()]);

    const readBottomColumns = bind(() => getBottomColumns(readSColumns()), () => [readSColumns()]);

    useEffect(() => {
        bottomColumnsRef.current = readBottomColumns();
    });

    const readMaxDepth = bind(() => getMaxDepth(readSColumns()), () => [readSColumns()]);

    const readHeaderCells = bind(() => getHeaderCellsTwoDimensionalArray(readSColumns()), () => [readSColumns()]);

    const readHeaderCellOriginByRow = bind(
        () => buildHeaderCellOrigins(readHeaderCells(), readBottomColumns().length),
        () => [readHeaderCells(), readBottomColumns().length]
    );

    const readHeaderGridTemplateRows = bind(
        () => Array.from({ length: readMaxDepth() }, () => headerRowHeight),
        () => [readMaxDepth(), headerRowHeight]
    );

    // Preserve axis identity across controlled updates that only replace column objects.
    let previousWidths: number[] | undefined;
    const readGridTemplateColumns = bind(() => {
        const cols = readBottomColumns();
        const widths = new Array<number>(cols.length);
        const auto: number[] = [];
        let total = 0;
        for (let i = 0; i < cols.length; i++) {
            const col = cols[i];
            const value = resizedWidths[col.name] ?? col.width;
            if (value == null) auto.push(i);
            else {
                widths[i] = value;
                total += value;
            }
        }
        if (auto.length) {
            const share = Math.max(0, (width - total) / auto.length);
            for (const i of auto) widths[i] = share;
        }
        if (previousWidths?.length === widths.length && widths.every((w, i) => w === previousWidths?.[i])) return previousWidths;
        previousWidths = widths;
        return widths;
    }, () => [readBottomColumns(), width, resizedWidths]);

    const readFixedLeftColumnsLayout = bind(() => {
        const leftColumns: ColumnType<T>[] = [];
        const rightColumns: ColumnType<T>[] = [];
        const leftColumnsIdx: number[] = [];
        const rightColumnsIdx: number[] = [];
        readBottomColumns().forEach((column, index) => {
            if (column.fixed === "left") { leftColumns.push(column); leftColumnsIdx.push(index); }
            else if (column.fixed === "right") { rightColumns.push(column); rightColumnsIdx.push(index); }
        });
        return {
            fixedLeftColumns: leftColumns,
            fixedRightColumns: rightColumns,
            fixedLeftColumnsIdx: leftColumnsIdx,
            fixedRightColumnsIdx: rightColumnsIdx
        };
    }, () => [readBottomColumns()]);

    const readActualHeight = bind(
        () => readGridTemplateColumns().reduce((acc, cur) => acc + cur, 0),
        () => [readGridTemplateColumns()]
    );

    // Stop at the innermost pinned leaf. A group may mix fixed and ordinary
    // children, so include any intervening widths in the prefix/suffix.
    const stickyOffsets = (side: "left" | "right") => {
        let previous: number[] = [];
        return bind(() => {
            const layout = readFixedLeftColumnsLayout();
            const indices = side === "left" ? layout.fixedLeftColumnsIdx : layout.fixedRightColumnsIdx;
            const widths = readGridTemplateColumns();
            const offsets: number[] = [];
            const step = side === "left" ? 1 : -1;
            let cursor = step === 1 ? 0 : widths.length - 1;
            let offset = 0;
            let changed = false;
            for (let i = 0; i < indices.length; i++) {
                const index = indices[step === 1 ? i : indices.length - 1 - i];
                while (cursor !== index) {
                    offset += widths[cursor];
                    cursor += step;
                }
                offsets[index] = offset;
                if (previous[index] !== offset) changed = true;
            }
            if (!changed && previous.length === offsets.length) return previous;
            previous = offsets;
            return offsets;
        }, () => [readGridTemplateColumns(), readFixedLeftColumnsLayout()]);
    };
    const readStickyLeftOffsets = stickyOffsets("left");
    const readStickyRightOffsets = stickyOffsets("right");

    const readColumnByName = bind(() => {
        const map = new Map<string, ColumnType<T>>();
        const walk = (cols: ColumnType<T>[]) => {
            cols.forEach((col) => {
                if (col.name) map.set(col.name, col);
                if (col.children && col.children.length > 0) walk(col.children as ColumnType<T>[]);
            });
        };
        walk(columns);
        return map;
    }, () => [columns]);

    const heights = bind(() => rowAxis<T>(displayRows, defaultRowHeight, groupRowHeight, getRowHeight, mergeCells.length > 0),
        () => [displayRows, getRowHeight, groupRowHeight, defaultRowHeight, mergeCells.length]);

    const readSkipCellSetLayout = bind(() => {
        // 分组 / 树 / 行展开均会插入或移除视图行，使 mergeCells 的 rowIndex 失准，故一并禁用合并
        if (isGrouped || isTree || isExpansion) return buildMergeCellLookup([]);
        return buildMergeCellLookup(mergeCells);
    }, () => [mergeCells, isGrouped, isTree, isExpansion]);

    return {
        get sColumns() { return readSColumns(); },
        get bottomColumns() { return readBottomColumns(); },
        get maxDepth() { return readMaxDepth(); },
        get headerCells() { return readHeaderCells(); },
        get headerCellOriginByRow() { return readHeaderCellOriginByRow(); },
        get topLevelHeaderCellOriginByColumn() { return readHeaderCellOriginByRow()[0] ?? []; },
        get headerGridTemplateRows() { return readHeaderGridTemplateRows(); },
        get gridTemplateColumns() { return readGridTemplateColumns(); },
        get fixedLeftColumns() { return readFixedLeftColumnsLayout().fixedLeftColumns; },
        get fixedRightColumns() { return readFixedLeftColumnsLayout().fixedRightColumns; },
        get fixedLeftColumnsIdx() { return readFixedLeftColumnsLayout().fixedLeftColumnsIdx; },
        get fixedRightColumnsIdx() { return readFixedLeftColumnsLayout().fixedRightColumnsIdx; },
        get actualHeight() { return readActualHeight(); },
        get stickyLeftOffsets() { return readStickyLeftOffsets(); },
        get stickyRightOffsets() { return readStickyRightOffsets(); },
        get columnByName() { return readColumnByName(); },
        get gridTemplateRows() { const axis = heights(); return Array.isArray(axis) ? axis : noHeights; },
        get uniformRows() { const axis = heights(); return Array.isArray(axis) ? undefined : axis; },
        get skipCellSet() { return readSkipCellSetLayout().skipCellSet; },
        get mergeCellMap() { return readSkipCellSetLayout().mergeCellMap; },
        get mergeCellsByCoveredRow() { return readSkipCellSetLayout().mergeCellsByCoveredRow; },
        get mergeCellsByCoveredColumn() { return readSkipCellSetLayout().mergeCellsByCoveredColumn; },
        get getCellKey() { return readSkipCellSetLayout().getCellKey; },
    };
}
