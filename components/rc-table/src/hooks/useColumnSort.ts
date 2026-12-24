import { bind, useCell, useLayoutEffect, useRef, useState } from "@crab-dev/aot-dom";
import type { ColumnType, Row, SortColumn, SortDirection } from "../types.js";
import { useLocale } from '@crab-dev/rc-config-provider';

import { createSortIndex } from './sortIndex.js';

export function useColumnSort<T extends Row>({ rows, columns, sortColumns: sortColumnsProp, defaultSortColumns, onSortColumnsChange, sortMode = 'client' }: {
    rows: T[]
    columns: ColumnType<T>[]
    sortColumns?: SortColumn[]
    sortMode?: 'client' | 'server' | 'worker'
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
    const engine = createSortIndex<T>();
    const lookup = (name: string) => readColumnInfoMap().get(name)?.sorter;
    const [completed, setCompleted] = useCell<{ input: T[]; result: T[] } | undefined>(undefined);
    const dependencies = () => [rows, sortColumns, readColumnInfoMap(), locale, sortMode];
    useLayoutEffect(() => {
        if (!sortColumns.length || sortMode === 'server') engine.clear();
        if (sortMode !== 'worker' || !sortColumns.length) {
            setCompleted(undefined);
            return;
        }
        const input = rows;
        const cancel = engine.sort(input, sortColumns, readCollator(), lookup, result => setCompleted({ input, result }));
        if (typeof cancel === 'function') return cancel;
    }, dependencies);
    const readSortedRows = bind(() => {
        if (!sortColumns.length || sortMode === 'server') return rows;
        if (sortMode === 'worker') {
            const done = completed();
            return done?.input === rows ? done.result : rows;
        }
        return engine.sort(rows, sortColumns, readCollator(), lookup) as T[];
    }, () => [...dependencies(), completed()]);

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
