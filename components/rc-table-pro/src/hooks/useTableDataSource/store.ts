import { rowPositionIndex, type RowPosition } from '@crab-dev/rc-table';
import { reuseRow } from '../../reuseRow.js';
import type { Key } from '@crab-dev/aot-dom';
import type { DataSnapshot, RowKey } from './types.js';

function isPage<T>(value: DataSnapshot<T>): value is Exclude<DataSnapshot<T>, readonly T[]> {
    return !Array.isArray(value);
}

/** Map preserves insertion order. Only materialize an array when a consumer reads it. */
export function createStore<T extends object, K extends Key>(
    initial: readonly T[], keyOf: RowKey<T, K>, publish: () => void,
) {
    let rows = new Map<K, T>();
    // Allocate a separate order only after a positional write.
    let order: K[] | undefined;
    let cached: T[] | undefined;
    let total = 0;
    let summary: Readonly<Record<string, string | number | null>> | undefined;
    let queued = false;

    function key(row: T) {
        const id = keyOf(row);
        if (id == null) throw new Error('Missing row key');
        return id;
    }

    function reset(result: DataSnapshot<T>, background = false) {
        const next = new Map<K, T>();
        const items = isPage(result) ? ('rows' in result ? result.rows : result.data) : result;
        let unchanged = background && cached?.length === items.length;
        for (const row of items) {
            const id = key(row);
            if (next.has(id)) throw new Error('Duplicate row key: ' + String(id));
            const value = background ? reuseRow(rows.get(id), row) : row;
            if (unchanged && cached?.[next.size] !== value) unchanged = false;
            next.set(id, value);
        }
        const nextTotal = isPage(result) ? result.total ?? next.size : next.size;
        const nextSummary = isPage(result) ? result.summary : undefined;
        if (unchanged && total === nextTotal && summary === nextSummary) return false;
        rows = next;
        order = undefined;
        summary = nextSummary;
        total = nextTotal;
        return true;
    }

    function change() {
        cached = undefined;
        if (queued) return;
        queued = true;
        queueMicrotask(() => {
            queued = false;
            publish();
        });
    }

    function put(row: T, id: K) {
        if (key(row) !== id) throw new Error('Cannot change a row key');
        if (!rows.has(id)) return;
        rows.set(id, row);
        change();
    }

    function insert(row: T, upsert = false, position?: RowPosition<K>) {
        const id = key(row);
        if (rows.has(id)) {
            if (!upsert) throw new Error('Duplicate row key: ' + String(id));
        } else {
            if (position) {
                const keys = order ?? Array.from(rows.keys());
                keys.splice(rowPositionIndex(keys, position), 0, id);
                order = keys;
            } else order?.push(id);
            total++;
        }
        rows.set(id, row);
        change();
    }

    function update(id: K, changes: Partial<T>) {
        const current = rows.get(id);
        if (!current) return;
        const row = reuseRow(current, { ...current, ...changes });
        if (row === current) return current;
        put(row, id);
        return row;
    }

    function remove(id: K) {
        if (!rows.delete(id)) return;
        if (order) order.splice(order.indexOf(id), 1);
        total--;
        change();
    }

    function move(id: K, position: RowPosition<K>) {
        if (!rows.has(id)) throw new Error('Unknown row key');
        const keys = order ?? Array.from(rows.keys());
        const from = keys.indexOf(id);
        const before = keys[from + 1];
        const after = keys[from - 1];
        const gap = rowPositionIndex(keys, position);
        const to = 'index' in position ? gap : gap - Number(gap > from);
        if (to >= keys.length) throw new RangeError('Invalid row index');
        if (from === to) return;
        keys.splice(from, 1);
        keys.splice(to, 0, id);
        order = keys;
        change();
        return () => {
            if (order !== keys || !rows.has(id)) return;
            move(id, before != null && rows.has(before) ? { beforeId: before }
                : after != null && rows.has(after) ? { afterId: after } : { index: Math.min(from, rows.size - 1) });
        };
    }

    reset(initial);
    return {
        get(id: K) { return rows.get(id); },
        get data() { return cached ??= order ? order.map(id => rows.get(id)!) : Array.from(rows.values()); },
        get summary() { return summary; },
        get total() { return total; },
        validateInsert(position: RowPosition<K>) {
            rowPositionIndex(order ?? Array.from(rows.keys()), position);
        },
        put, insert, update, remove, move,
        replace(result: DataSnapshot<T>, background = false) {
            if (reset(result, background)) change();
        },
    };
}
