import { bind, type Key, useEvent, useState } from "@crab-dev/aot-dom";
import { buildGroupedDisplayRows, KEY_SEP } from "../util.js";
import type { Row } from "../types.js";

export function useRowGroup<T extends Row>({
        rows, groupBy: groupByProp, expandedGroupIds,
        defaultExpandedGroupIds, defaultExpandAll = true, onExpandedGroupIdsChange
    }: {
    rows: T[]
    groupBy?: string[]
    expandedGroupIds?: Set<Key>
    defaultExpandedGroupIds?: Set<Key>
    defaultExpandAll?: boolean
    onExpandedGroupIdsChange?: (ids: Set<Key>) => void
}): {
    groupBy: string[];
    displayRows: (T | import("../util.js").InternalGroupRow<T>)[];
    isGrouped: boolean;
    toggleGroup: (groupId: Key) => void;
} {

    // 稳定化引用，避免字面量数组每次创建新引用导致下游 memo 雪崩
    const readGroupBy = bind(() => groupByProp ?? [], () => [(groupByProp ?? []).join(KEY_SEP)]);

    const [innerExpandedGroupIds, setInnerExpandedGroupIds] = useState<Set<Key> | null>(() => {
        if (defaultExpandedGroupIds != null) return new Set(defaultExpandedGroupIds);
        // null 表示"采用 defaultExpandAll 策略"，区别于显式空集合（全部收起）
        return null;
    });

    const currentExpandedSet: Set<Key> | null = expandedGroupIds ?? innerExpandedGroupIds;

    const readDisplayRowsLayout = bind(() => {
        return buildGroupedDisplayRows<T>({
            rows,
            groupBy: readGroupBy(),
            expandedSet: currentExpandedSet,
            defaultExpanded: defaultExpandAll
        });
    }, () => [rows, readGroupBy(), currentExpandedSet, defaultExpandAll]);

    const isGrouped = readGroupBy().length > 0;

    const toggleGroup = useEvent((groupId: Key) => {
        const base: Set<Key> = (() => {
            if (currentExpandedSet != null) return new Set(currentExpandedSet);
            if (defaultExpandAll) return new Set<Key>(readDisplayRowsLayout().allPossibleGroupIds);
            return new Set<Key>();
        })();
        if (base.has(groupId)) {
            base.delete(groupId);
        } else {
            base.add(groupId);
        }
        if (expandedGroupIds == null) setInnerExpandedGroupIds(base);
        onExpandedGroupIdsChange?.(base);
    });

    return { get groupBy() { return readGroupBy(); }, get displayRows() { return readDisplayRowsLayout().displayRows; }, get isGrouped() { return isGrouped; }, get toggleGroup() { return toggleGroup; } };
}
