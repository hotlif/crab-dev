import type { Row, SortColumn } from '../types.js';
import { getDataValueAccessor } from '../valueAccess.js';

interface Keys {
    values: unknown[];
    sign: number;
}

// Self-contained so the worker and main thread use exactly the same comparison rules.
function orderByKeys(length: number, keys: Keys[], collator: Intl.Collator,
    custom?: (((a: number, b: number) => number) | undefined)[], previous?: Uint32Array, changed?: Set<number>) {
    function compare(a: unknown, b: unknown) {
        if (a === b) return 0;
        if (a == null) return b == null ? 0 : 1;
        if (b == null) return -1;
        if (typeof a === 'number' && typeof b === 'number') return a - b;
        if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
        return collator.compare(String(a), String(b));
    }
    // Rank repeated labels once. Mixed columns and high-cardinality identifiers
    // keep their ordinary comparator. Equal collations must share the same rank.
    if (length >= 1024 && !previous) keys = keys.map(key => {
        const ranks = new Map<string, number>();
        const limit = Math.min(4096, length / 8);
        for (const value of key.values) {
            if (typeof value !== 'string' || ranks.size > limit) return key;
            ranks.set(value, 0);
        }
        if (!ranks.size) return key;
        const unique = [...ranks.keys()].sort((a, b) => collator.compare(a, b));
        let rank = 0;
        for (let i = 1; i < unique.length; i++) {
            if (collator.compare(unique[i - 1], unique[i])) rank++;
            ranks.set(unique[i], rank);
        }
        return { sign: key.sign, values: key.values.map(value => ranks.get(value as string)) };
    });
    function byIndex(a: number, b: number) {
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            const callback = custom?.[i];
            const diff = callback ? callback(a, b) : compare(key.values[a], key.values[b]);
            if (diff !== 0) return key.sign * diff;
        }
        return a - b;
    }
    const order = new Uint32Array(length);
    if (!previous || !changed) {
        for (let i = 0; i < length; i++) order[i] = i;
        if (!custom && keys.length === 1) {
            const { values, sign } = keys[0];
            if (values.every(value => typeof value === 'number')) {
                const numbers = values as number[];
                return order.sort((a, b) => sign * (numbers[a] - numbers[b]));
            }
            return order.sort((a, b) => sign * compare(values[a], values[b]));
        }
        return order.sort(byIndex);
    }
    // Merge the small sorted delta into the unchanged subsequence in one pass.
    const delta = [...changed].sort(byIndex);
    let next = 0;
    let out = 0;
    for (const index of previous) {
        if (index >= length || changed.has(index)) continue;
        while (next < delta.length && byIndex(delta[next], index) < 0) order[out++] = delta[next++];
        order[out++] = index;
    }
    while (next < delta.length) order[out++] = delta[next++];
    return order;
}

export function createSortIndex<T extends Row>() {
    let last: { rows: T[]; signature: string; keys: Keys[]; order: Uint32Array } | undefined;
    function sort(rows: T[], columns: SortColumn[], collator: Intl.Collator,
        sorter: (name: string) => ((a: T, b: T) => number) | undefined,
        publish?: (sorted: T[]) => void) {
        const signature = JSON.stringify([columns, collator.resolvedOptions().locale]);
        const callbacks = columns.map(c => sorter(c.columnName));
        const custom = callbacks.some(Boolean) ? callbacks.map(fn => fn && ((a: number, b: number) => fn(rows[a], rows[b]))) : undefined;
        const prior = !custom && last?.signature === signature ? last : undefined;
        const delta = new Set<number>();
        const limit = Math.max(8, rows.length / 32);
        if (prior) {
            for (let i = 0; i < rows.length && delta.size <= limit; i++) {
                if (rows[i] !== prior.rows[i]) delta.add(i);
            }
        }
        const incremental = prior && delta.size <= limit ? prior : undefined;
        const keys = columns.map((c, i) => {
            const get = getDataValueAccessor(c.columnName);
            const values = incremental ? incremental.keys[i].values.slice(0, rows.length) : [];
            if (incremental) {
                for (const j of delta) values[j] = get.get(rows[j].dataRef);
            } else if (!callbacks[i]) {
                for (let j = 0; j < rows.length; j++) values.push(get.get(rows[j].dataRef));
            }
            return { values, sign: c.direction === 'desc' ? -1 : 1 };
        });
        function project(order: Uint32Array) {
            last = custom ? undefined : { rows, signature, keys, order };
            const result = new Array<T>(rows.length);
            for (let i = 0; i < order.length; i++) result[i] = rows[order[i]];
            return result;
        }
        const sync = () => project(orderByKeys(rows.length, keys, collator, custom, incremental?.order, delta));
        if (!publish) return sync();
        if (!custom && !incremental && typeof globalThis.Worker !== 'undefined') {
            let worker: Worker | undefined;
            let url: string | undefined;
            try {
                const code = 'onmessage = ({data}) => {const order = (' + orderByKeys.toString() +
                    ')(data.length,data.keys,new Intl.Collator(data.locale,{numeric:true,sensitivity:"base"}));postMessage(order,[order.buffer])}';
                url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
                worker = new globalThis.Worker(url);
                const active = worker;
                active.onmessage = event => { active.terminate(); publish(project(event.data)); };
                active.onerror = event => { event.preventDefault(); active.terminate(); publish(sync()); };
                active.postMessage({ length: rows.length, keys, locale: collator.resolvedOptions().locale });
                return () => active.terminate();
            } catch {
                worker?.terminate();
            } finally {
                if (url) URL.revokeObjectURL(url);
            }
        }
        publish(sync());
        return () => {};
    }
    return { sort, clear() { last = undefined; } };
}
