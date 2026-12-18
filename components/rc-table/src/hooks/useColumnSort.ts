import { bind, useRef, useState } from "@crab-dev/aot-dom";
import type { ColumnType, Row, SortColumn, SortDirection } from "../types.js";
import { getDataValueAccessor } from "../valueAccess.js";
import { useLocale } from '@crab-dev/rc-config-provider';

function defaultCompare(a: unknown, b: unknown, collator: Intl.Collator): number {
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    if (typeof a === "number" && typeof b === "number") return a - b;
    if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
    return collator.compare(String(a), String(b));
}

export function useColumnSort<T extends Row>({ rows, columns, sortColumns: sortColumnsProp, defaultSortColumns, onSortColumnsChange, sortMode = 'client' }: {
    rows: T[]
    columns: ColumnType<T>[]
    sortColumns?: SortColumn[]
    sortMode?: 'client' | 'server'
    defaultSortColumns?: SortColumn[]
    onSortColumnsChange?: (columns: SortColumn[]) => void
}): {
    sortedRows: T[];
    sortColumns: SortColumn[];
    handleSort: (columnName: string, isMulti?: boolean) => void;
    getSortState: (columnName: string) => {
        direction: SortDirection;
        priority: number;
    } | null;
    isSortable: (columnName: string) => boolean;
} {
    const { locale } = useLocale();

    const isControlled = sortColumnsProp !== undefined;
    const [innerSortColumns, setInnerSortColumns] = useState<SortColumn[]>(defaultSortColumns ?? []);
    const sortColumns = isControlled ? sortColumnsProp : innerSortColumns;

    const onSortColumnsChangeRef = useRef(onSortColumnsChange);
    onSortColumnsChangeRef.current = onSortColumnsChange;

    // 构建 columnName → { sortable, sorter } 查找表（递归含子列）
    const readColumnInfoMap = bind(() => {
        const map = new Map<string, { sortable?: boolean; sorter?: (a: T, b: T) => number }>();
        const visit = (cols: ColumnType<T>[]) => {
            for (const col of cols) {
                map.set(col.name, { sortable: col.sortable, sorter: col.sorter as ((a: T, b: T) => number) | undefined });
                if (col.children?.length) visit(col.children);
            }
        };
        visit(columns);
        return map;
    }, () => [columns]);

    const handleSort = (columnName: string, isMulti: boolean = false) => {
        const current = sortColumns.find(sc => sc.columnName === columnName);
        let next: SortColumn[];

        if (isMulti) {
            // Shift+点击：追加/切换当前列，保留其余列排序
            if (!current) {
                next = [...sortColumns, { columnName, direction: "asc" as SortDirection }];
            } else if (current.direction === "asc") {
                next = sortColumns.map(sc => sc.columnName === columnName ? { ...sc, direction: "desc" as SortDirection } : sc);
            } else {
                next = sortColumns.filter(sc => sc.columnName !== columnName);
            }
        } else {
            // 普通点击：单列排序，asc → desc → 无，清除其余列
            if (!current) {
                next = [{ columnName, direction: "asc" as SortDirection }];
            } else if (current.direction === "asc") {
                next = [{ columnName, direction: "desc" as SortDirection }];
            } else {
                next = [];
            }
        }

        if (!isControlled) setInnerSortColumns(next);
        onSortColumnsChangeRef.current?.(next);
    };

    const readCollator = bind(() => new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }), () => [locale]);
    const readSortedRows = bind(() => {
        if (sortColumns.length === 0) return rows;
        const collator = readCollator();

        // 排序计划只构造一次，避免在 O(n log n) 次 comparator 调用中重复查列和解析路径。
        const sortPlan = sortColumns.map(sc => ({
            direction: sc.direction,
            sorter: readColumnInfoMap().get(sc.columnName)?.sorter,
            accessor: getDataValueAccessor(sc.columnName),
        }));

        // Extract each sort key once instead of resolving the same path for every comparison.
        const first = sortPlan[0];
        if (sortPlan.length === 1 && !first.sorter && rows.length > 32) {
            const direction = first.direction === "desc" ? -1 : 1;
            return rows.map(row => ({ row, value: first.accessor.get(row.dataRef) }))
                .sort((a, b) => direction * defaultCompare(a.value, b.value, collator))
                .map(entry => entry.row);
        }
        return [...rows].sort((a, b) => {
            for (const step of sortPlan) {
                let result: number;

                if (step.sorter) {
                    result = step.sorter(a, b);
                } else {
                    const aVal = step.accessor.get(a.dataRef);
                    const bVal = step.accessor.get(b.dataRef);
                    result = defaultCompare(aVal, bVal, collator);
                }

                if (step.direction === "desc") result = -result;
                if (result !== 0) return result;
            }
            return 0;
        });
    }, () => [rows, sortColumns, readColumnInfoMap(), locale]);

    const getSortState = (columnName: string): { direction: SortDirection; priority: number } | null => {
        const idx = sortColumns.findIndex(sc => sc.columnName === columnName);
        if (idx < 0) return null;
        return {
            direction: sortColumns[idx].direction,
            // priority > 0 表示多列排序，显示序号；0 = 单列，不显示
            priority: sortColumns.length > 1 ? idx + 1 : 0,
        };
    };

    const isSortable = (columnName: string): boolean => {
        return !!readColumnInfoMap().get(columnName)?.sortable;
    };

    return { get sortedRows() { return sortMode === 'server' ? rows : readSortedRows(); }, get sortColumns() { return sortColumns; }, get handleSort() { return handleSort; }, get getSortState() { return getSortState; }, get isSortable() { return isSortable; } };
}
