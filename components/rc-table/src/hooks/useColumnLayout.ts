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

    const topLevelHeaderCellOriginByColumn = readHeaderCellOriginByRow()[0] ?? [];

    const readHeaderGridTemplateRows = bind(
        () => Array.from({ length: readMaxDepth() }, () => headerRowHeight),
        () => [readMaxDepth(), headerRowHeight]
    );

    const readGridTemplateColumns = bind(() => {
        const cols = readBottomColumns();
        const getEffectiveWidth = (col: ColumnType<T>) => resizedWidths[col.name] ?? col.width;
        const fixedWidthTotal = cols.reduce((acc, col) => {
            const w = getEffectiveWidth(col);
            return acc + (w != null ? w : 0);
        }, 0);
        const autoColCount = cols.filter(col => getEffectiveWidth(col) == null).length;
        const autoColWidth = autoColCount > 0 ? Math.max(0, (width - fixedWidthTotal) / autoColCount): 0;
        return cols.map((column) => getEffectiveWidth(column) ?? autoColWidth);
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

    const readStickyLeftOffsets = bind(() => {
        const offsets: number[] = [];
        let offset = 0;
        for (let i = 0; i < readGridTemplateColumns().length; i += 1) {
            offsets[i] = offset;
            offset += readGridTemplateColumns()[i];
        }
        return offsets;
    }, () => [readGridTemplateColumns()]);

    const readStickyRightOffsets = bind(() => {
        const offsets: number[] = Array.from({ length: readGridTemplateColumns().length }, () => 0);
        let offset = 0;
        for (let i = readGridTemplateColumns().length - 1; i >= 0; i -= 1) {
            offsets[i] = offset;
            offset += readGridTemplateColumns()[i];
        }
        return offsets;
    }, () => [readGridTemplateColumns()]);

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

    const readGridTemplateRows = bind(() => {
        return displayRows.map((row, rowIndex) => {
            if (isGroupRow(row)) return row.height ?? groupRowHeight;
            // 展开内容行的高度在构造时已写入 row.height（expandedRowHeight 或逐行覆盖值）
            if (isExpandedContentRow(row)) return row.height ?? defaultRowHeight;
            // 上方两个守卫已排除分组 / 展开内容行，此处必为数据行（泛型守卫无法自动收窄联合）
            const dataRow = row as T;
            return getRowHeight?.(dataRow, rowIndex) ?? dataRow.height ?? defaultRowHeight;
        });
    }, () => [displayRows, getRowHeight, groupRowHeight, defaultRowHeight]);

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
        get topLevelHeaderCellOriginByColumn() { return topLevelHeaderCellOriginByColumn; },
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
        get gridTemplateRows() { return readGridTemplateRows(); },
        get skipCellSet() { return readSkipCellSetLayout().skipCellSet; },
        get mergeCellMap() { return readSkipCellSetLayout().mergeCellMap; },
        get mergeCellsByCoveredRow() { return readSkipCellSetLayout().mergeCellsByCoveredRow; },
        get mergeCellsByCoveredColumn() { return readSkipCellSetLayout().mergeCellsByCoveredColumn; },
        get getCellKey() { return readSkipCellSetLayout().getCellKey; },
    };
}
