import type { FormField } from './types.js';

export function matches<T extends object>(condition: FormField<T>['visibleWhen'], values: Readonly<T>) {
    if (typeof condition === 'function') return condition(values);
    return !condition || Object.is(values[condition.name], condition.equals);
}

export function size(value: number | undefined, fallback = 1) {
    return value && Number.isFinite(value) && value >= 1 ? Math.floor(value) : fallback;
}

interface Placement<T extends object> {
    field: FormField<T>;
    row: number;
    end: number;
    column: number;
    width: number;
}

// 按配置顺序从左到右排布。每列只需记录下一次可用的行号。
export function layout<T extends object>(fields: readonly FormField<T>[], columns: number) {
    // A regular grid only needs a name-to-index map. Derive placement for
    // visible fields and explicit focus requests, including the partial last row.
    if (fields.every(field => size(field.rowSpan) === 1 && size(field.colSpan) === 1)) {
        const positions = new Map<string, number>();
        for (let i = 0; i < fields.length; i++) {
            const name = fields[i].name;
            if (positions.has(name)) throw new Error('Duplicate form field: ' + name);
            positions.set(name, i);
        }
        function at(i: number): Placement<T> {
            const row = Math.floor(i / columns);
            return { field: fields[i], row, end: row + 1, column: i % columns, width: 1 };
        }
        return {
            at, count: fields.length, columns, rows: Math.ceil(fields.length / columns),
            lanes: [] as Placement<T>[][],
            get items() { return fields.map((_, i) => at(i)); },
            byName: { get(name: string) {
                const index = positions.get(name);
                return index === undefined ? undefined : at(index);
            } },
        };
    }
    const free = Array<number>(columns).fill(0);
    const lanes = Array.from({ length: columns }, () => [] as Placement<T>[]);
    const items: Placement<T>[] = [];
    const byName = new Map<string, Placement<T>>();
    let row = 0;
    let column = 0;
    for (const field of fields) {
        if (byName.has(field.name)) throw new Error('Duplicate form field: ' + field.name);
        const width = Math.min(columns, size(field.colSpan));
        while (true) {
            if (column + width > columns) {
                column = 0;
                row = Math.max(row + 1, Math.min(...free));
            }
            let index = column;
            while (index < column + width && free[index] <= row) index++;
            if (index === column + width) break;
            column = index + 1;
        }
        const end = row + size(field.rowSpan);
        const item = { field, row, end, column, width };
        byName.set(field.name, item);
        items.push(item);
        lanes[column].push(item);
        free.fill(end, column, column + width);
        column += width;
    }
    return { items, lanes, byName, rows: Math.max(...free), columns };
}

export function visible<T extends object>(grid: ReturnType<typeof layout<T>>, start: number, end: number) {
    const result: Placement<T>[] = [];
    if (grid.at) {
        const limit = Math.min(grid.count, (end + 1) * grid.columns);
        for (let i = Math.max(0, start) * grid.columns; i < limit; i++) result.push(grid.at(i));
        return result;
    }
    for (const lane of grid.lanes) {
        let low = 0;
        let high = lane.length;
        while (low < high) {
            const mid = (low + high) >>> 1;
            if (lane[mid].end <= start) low = mid + 1;
            else high = mid;
        }
        for (; low < lane.length && lane[low].row <= end; low++) result.push(lane[low]);
    }
    return result.sort((a, b) => a.row - b.row || a.column - b.column);
}
