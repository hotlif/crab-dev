import { useEvent, useState } from "@crab-dev/aot-dom";
import type { ColumnType, Row } from "../types.js";

export function useTableFilter<T extends Row>({ filterBar, filters, bottomColumns, onFilterChange }: {
    filterBar?: boolean
    filters?: Record<string, string>
    bottomColumns: ColumnType<T>[]
    onFilterChange?: (filters: Record<string, string>) => void
}): {
    filterKeywordMap: Record<string, string>;
    isFilterEnabled: boolean;
    handleFilterValueChange: (columnIndex: number, keyword: string) => void;
} {

    const [innerFilterKeywordMap, setInnerFilterKeywordMap] = useState<Record<string, string>>({});

    const filterKeywordMap = filters ?? innerFilterKeywordMap;
    const isFilterEnabled = filterBar === true;

    const handleFilterValueChange = useEvent((columnIndex: number, keyword: string) => {
        const column = bottomColumns[columnIndex];
        if (!column) return;
        const next = { ...filterKeywordMap };
        if (keyword.trim() === "") {
            delete next[column.name];
        } else {
            next[column.name] = keyword;
        }
        const normalizedNext = Object.entries(next).reduce<Record<string, string>>((acc, [key, value]) => {
            if (value.trim() !== "") acc[key] = value;
            return acc;
        }, {});
        if (filters == null) setInnerFilterKeywordMap(normalizedNext);
        onFilterChange?.(normalizedNext);
    });

    return { get filterKeywordMap() { return filterKeywordMap; }, get isFilterEnabled() { return isFilterEnabled; }, get handleFilterValueChange() { return handleFilterValueChange; } };
}
