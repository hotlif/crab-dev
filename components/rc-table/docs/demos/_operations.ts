import type { Key } from "@crab-dev/aot-dom";
import type { OrderRow } from "./_mock.js";

export function matchesNumber(value: number, query: string): boolean {
    const normalized = query.trim().replaceAll(",", "").replaceAll("，", "");
    if (!normalized) return true;
    const range = /^(\d+(?:\.\d+)?)\s*[-~～]\s*(\d+(?:\.\d+)?)$/.exec(normalized);
    if (range) return value >= Number(range[1]) && value <= Number(range[2]);
    const comparison = /^(>=|<=|>|<|=)?\s*(\d+(?:\.\d+)?)$/.exec(normalized);
    if (!comparison) return false;
    const target = Number(comparison[2]);
    switch (comparison[1]) {
        case ">=": return value >= target;
        case "<=": return value <= target;
        case ">": return value > target;
        case "<": return value < target;
        default: return value === target;
    }
}
export function filterOrders(rows: OrderRow[], filters: Record<string, string>): OrderRow[] {
    const criteria = Object.entries(filters).flatMap(([path, value]) => {
        const trimmed = value.trim();
        if (!trimmed) return [];
        const key = path.replace(/^\$\./, "") as keyof OrderRow["dataRef"];
        const query = trimmed.toLocaleLowerCase("zh-CN");
        const exact = key === "status" || key === "region" || key === "paymentStatus";
        return [(row: OrderRow) => {
            const entry = Object.hasOwn(row.dataRef, key) ? row.dataRef[key] : undefined;
            if (typeof entry === "number") return matchesNumber(entry, query);
            if (exact) return entry === trimmed;
            return String(entry ?? "").toLocaleLowerCase("zh-CN").includes(query);
        }];
    });
    return criteria.length ? rows.filter(row => criteria.every(match => match(row))) : rows;
}
export function approveOrders(rows: OrderRow[], ids: Set<Key>): OrderRow[] {
    return rows.map(row => ids.has(row.id) && row.dataRef.status === "待审核"
        ? { ...row, dataRef: { ...row.dataRef, status: "待发货" } } : row);
}
export interface CopiedCell {
    rowId: Key; rowIndex: number; columnIndex: number; columnName: string; value: unknown;
}
export function buildTsv(cells: CopiedCell[]): string {
    if (!cells.length) return "";
    let minRow = Infinity, maxRow = -Infinity, minCol = Infinity, maxCol = -Infinity;
    const values = new Map<string, string>();
    for (const cell of cells) {
        minRow = Math.min(minRow, cell.rowIndex); maxRow = Math.max(maxRow, cell.rowIndex);
        minCol = Math.min(minCol, cell.columnIndex); maxCol = Math.max(maxCol, cell.columnIndex);
        const value = String(cell.value ?? "");
        values.set(cell.rowIndex + ":" + cell.columnIndex,
            /[\t\r\n"]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value);
    }
    return Array.from({ length: maxRow - minRow + 1 }, (_, r) =>
        Array.from({ length: maxCol - minCol + 1 }, (_, c) =>
            values.get((r + minRow) + ":" + (c + minCol)) ?? "").join("\t")).join("\n");
}
