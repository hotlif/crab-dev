import { bind, useState, type Key } from "@crab-dev/aot-dom";
import type { Row, RowSelection, RowSelectionChangeDetails } from "../types.js";

type RowSelectionEvent = RowSelectionChangeDetails<Row>['event'];

interface UseRowSelectionOptions<T extends Row> {
    dataRows: T[]
    rowSelection: RowSelection<T> | undefined
}

export interface UseRowSelectionResult {
    selectedRowIds: Set<Key>
    isAllSelected: boolean
    isIndeterminate: boolean
    toggleRow: (rowId: Key, event?: RowSelectionEvent) => void
    selectAllRows: (event?: RowSelectionEvent) => void
    clearAllRows: (event?: RowSelectionEvent) => void
}

export function useRowSelection<T extends Row>({
    dataRows,
    rowSelection,
}: UseRowSelectionOptions<T>): UseRowSelectionResult {
    const getDisabled = rowSelection?.getDisabled;
    const isControlled = rowSelection?.selectedRowIds !== undefined;

    const [uncontrolledIds, setUncontrolledIds] = useState<Set<Key>>(
        () => rowSelection?.defaultSelectedRowIds ?? new Set()
    );

    const selectedRowIds = isControlled
        ? (rowSelection!.selectedRowIds as Set<Key>)
        : uncontrolledIds;

    const readEnabledRows = bind(
        () => getDisabled ? dataRows.filter(row => !getDisabled(row)) : dataRows,
        () => [dataRows, getDisabled]
    );

    const readEnabledIdSet = bind(() => new Set(readEnabledRows().map(row => row.id)), () => [readEnabledRows()]);
    const readSelectedEnabledCount = bind(() => {
        let count = 0;
        // 常见的少量选中场景只遍历 selectedRowIds，避免每点一行都扫描全量 rows。
        if (selectedRowIds.size <= readEnabledIdSet().size) {
            selectedRowIds.forEach(id => { if (readEnabledIdSet().has(id)) count += 1; });
        } else {
            readEnabledIdSet().forEach(id => { if (selectedRowIds.has(id)) count += 1; });
        }
        return count;
    }, () => [selectedRowIds, readEnabledIdSet()]);
    const allSelected = () => selectedRowIds.size > 0 && readEnabledRows().length > 0 && readSelectedEnabledCount() === readEnabledRows().length;

    const readRowMap = bind(() => {
        const map = new Map<Key, T>();
        dataRows.forEach(row => map.set(row.id, row));
        return map;
    }, () => [dataRows]);

    const applyChange = (nextIds: Set<Key>, reason: 'row' | 'all' | 'clear', event?: RowSelectionEvent) => {
        const rm = readRowMap();
        if (!isControlled) setUncontrolledIds(nextIds);
        const nextRows = Array.from(nextIds)
            .map(id => rm.get(id))
            .filter((r): r is T => r !== undefined);
        rowSelection?.onSelectedRowIdsChange?.(nextIds, { rows: nextRows, reason, ...(event ? { event } : {}) });
    };

    const toggleRow = (rowId: Key, event?: RowSelectionEvent) => {
        if (rowSelection?.type === 'radio') {
            applyChange(new Set<Key>([rowId]), 'row', event);
            return;
        }
        const next = new Set(selectedRowIds);
        if (next.has(rowId)) next.delete(rowId);
        else next.add(rowId);
        applyChange(next, 'row', event);
    };

    const selectAllRows = (event?: RowSelectionEvent) => {
        const next = new Set(selectedRowIds);
        readEnabledRows().forEach(row => next.add(row.id));
        applyChange(next, 'all', event);
    };

    const clearAllRows = (event?: RowSelectionEvent) => {
        applyChange(new Set<Key>(), 'clear', event);
    };

    return {
        get selectedRowIds() { return selectedRowIds; },
        get isAllSelected() { return allSelected(); },
        get isIndeterminate() { return selectedRowIds.size > 0 && readSelectedEnabledCount() > 0 && !allSelected(); },
        toggleRow, selectAllRows, clearAllRows,
    };
}
