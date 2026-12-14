import { bind, type Key, useEvent, useState } from "@crab-dev/aot-dom";
import type { Row, TreeRowMeta } from "../types.js";
import { buildTreeDisplayRows } from "../util.js";

export function useTreeData<T extends Row>({
        rows, treeData = false, getChildRows,
        expandedRowIds, defaultExpandedRowIds,
        defaultTreeExpandAll = false, onExpandedRowIdsChange
    }: {
    rows: T[]
    treeData?: boolean
    getChildRows?: (row: T) => T[] | undefined | null
    expandedRowIds?: Set<Key>
    defaultExpandedRowIds?: Set<Key>
    defaultTreeExpandAll?: boolean
    onExpandedRowIdsChange?: (ids: Set<Key>) => void
}): {
    flatRows: T[]
    treeRowMetaMap: Map<Key, TreeRowMeta>
    isTree: boolean
    toggleTreeRow: (id: Key) => void
} {

    const [innerExpandedIds, setInnerExpandedIds] = useState<Set<Key> | null>(() => {
        if (defaultExpandedRowIds != null) return new Set(defaultExpandedRowIds);
        return null;
    });

    const currentExpandedSet: Set<Key> | null = expandedRowIds ?? innerExpandedIds;

    const readFlatRowsLayout = bind(() => {
        if (!treeData || !getChildRows) {
            return {
                flatRows: rows,
                treeRowMetaMap: new Map<Key, TreeRowMeta>(),
                allExpandableIds: [] as Key[]
            };
        }
        const result = buildTreeDisplayRows<T>({
            rows,
            getChildRows,
            expandedSet: currentExpandedSet,
            defaultExpanded: defaultTreeExpandAll
        });
        return {
            flatRows: result.displayRows,
            treeRowMetaMap: result.treeRowMetaMap,
            allExpandableIds: result.allExpandableIds
        };
    }, () => [rows, treeData, getChildRows, currentExpandedSet, defaultTreeExpandAll]);

    const isTree = treeData && !!getChildRows;

    const toggleTreeRow = useEvent((id: Key) => {
        const base: Set<Key> = (() => {
            if (currentExpandedSet != null) return new Set(currentExpandedSet);
            if (defaultTreeExpandAll) return new Set<Key>(readFlatRowsLayout().allExpandableIds);
            return new Set<Key>();
        })();
        if (base.has(id)) {
            base.delete(id);
        } else {
            base.add(id);
        }
        if (expandedRowIds == null) setInnerExpandedIds(base);
        onExpandedRowIdsChange?.(base);
    });

    return { get flatRows() { return readFlatRowsLayout().flatRows; }, get treeRowMetaMap() { return readFlatRowsLayout().treeRowMetaMap; }, get isTree() { return isTree; }, get toggleTreeRow() { return toggleTreeRow; } };
}
