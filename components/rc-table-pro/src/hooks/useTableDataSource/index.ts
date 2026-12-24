import { useCell, useEffect, type Key } from '@crab-dev/aot-dom';
import type { Row, RowPosition } from '@crab-dev/rc-table';
import type { TableQuery, TableRemoteRows, TablePermissions, TableServices } from '../../types.js';
import { tableBinding, type BlockSource, type TableLoad } from './types.js';
import { createStore } from './store.js';
import type {
    DataQuery, DataRequest, DataSnapshot, DataSourceAdapter, DataState, DataSubscribe,
    DataWrites, DefaultKey, RowKey,
} from './types.js';

type KeyArgs<T, K extends Key> = [T] extends [{ id: Key }]
    ? [rowKey?: RowKey<T, K>] : [rowKey: RowKey<T, K>];

type Writes<T, K extends Key, A> =
    (A extends { insert: (data: infer C) => Promise<T> } ? { insert(data: C, position?: RowPosition<K>): Promise<T> } : {})
    & (A extends { move: (id: K, position: RowPosition<K>) => Promise<void> } ? { move(id: K, position: RowPosition<K>): Promise<void> } : {})
    & (A extends { update: (id: K, changes: infer U) => Promise<T> } ? { update(id: K, changes: U): Promise<T> } : {})
    & (A extends { remove: (id: K) => Promise<void> } ? { remove(id: K): Promise<void> } : {});

export function useTableDataSource<T extends Row>(source: DataRequest<T, TableQuery>): DataState<T> & DataQuery<TableQuery>;
export function useTableDataSource<T extends Row>(source: { blocks: TableRemoteRows<T> }): BlockSource<T>;
export function useTableDataSource<T extends object, K extends Key = DefaultKey<T>>(
    source: readonly T[], ...key: KeyArgs<T, K>
): DataState<T> & DataWrites<T, K, T, Partial<T>>;
export function useTableDataSource<T extends object, Q = TableQuery, K extends Key = DefaultKey<T>>(
    source: DataRequest<T, Q>, ...key: KeyArgs<T, K>
): DataState<T> & DataQuery<Q>;
export function useTableDataSource<T extends object, Q = TableQuery, K extends Key = DefaultKey<T>, A extends object = {}>(
    source: A & TableServices & { query: DataRequest<T, Q>; subscribe?: DataSubscribe<T, Q, K> }
        & Partial<DataWrites<T, K, never, never>>, ...key: KeyArgs<T, K>
): DataState<T> & DataQuery<Q> & Writes<T, K, A>;
export function useTableDataSource<T extends object, K extends Key = DefaultKey<T>, A extends object = {}>(
    source: A & TableServices & { query?: never; subscribe: DataSubscribe<T, undefined, K> }
        & Partial<DataWrites<T, K, never, never>>, ...key: KeyArgs<T, K>
): DataState<T> & Writes<T, K, A>;
export function useTableDataSource<T extends object, Q, K extends Key>(
    source: { blocks: TableRemoteRows<Row> } | readonly T[] | DataRequest<T, Q> | DataSourceAdapter<T, Q, K, T, Partial<T>>,
    rowKey?: RowKey<T, K>,
) {
    if ('blocks' in source) return { [tableBinding]: 'blocks' as const, blocks: source.blocks };
    const isLocal = (value: typeof source): value is readonly T[] => Array.isArray(value);
    const local = isLocal(source);
    const api = local ? undefined : typeof source === 'function' ? { query: source } : source;
    const [revision, notify] = useCell(0);
    const [moving, setMoving] = useCell(false);
    const [loading, setLoading] = useCell(false);
    const [error, setError] = useCell<Error | null>(null);
    let disposed = false;
    let request: AbortController | undefined;
    let poll: AbortController | undefined;
    let stream: AbortController | undefined;
    let cleanup: (() => void) | void;
    let params: Q;
    let tableParams: TableQuery | undefined;
    let snapshot = 0;
    // Hold ordering information only while writes to the same key overlap.
    const edits = new Map<K, { issued: number; applied: number; pending: number }>();
    const store = createStore(local ? source : [], rowKey ?? (row => Reflect.get(row, "id") as K), () => {
        if (!disposed) notify(n => n + 1);
    });

    function stopStream() {
        stream?.abort();
        stream = undefined;
        const stop = cleanup;
        cleanup = undefined;
        stop?.();
    }

    function applySnapshot(result: DataSnapshot<T>, background = false) {
        store.replace(result, background);
        snapshot++;
        edits.clear();
    }

    function replace(result: DataSnapshot<T>) {
        if (disposed) return;
        applySnapshot(result);
        request?.abort();
        request = undefined;
        setLoading(false);
        setError(null);
    }

    function removeRow(id: K) {
        edits.delete(id);
        store.remove(id);
    }

    function subscribe() {
        if (!api?.subscribe || disposed || stream) return;
        const connection = new AbortController();
        stream = connection;
        const { signal } = connection;
        try {
            const release = api.subscribe({
                params, signal,
                insert(row, position) { if (!signal.aborted) store.insert(row, true, position); },
                update(id, changes) { if (!signal.aborted) store.update(id, changes); },
                remove(id) { if (!signal.aborted) removeRow(id); },
                replace(result) { if (!signal.aborted) replace(result); },
                refresh: api.query ? async () => { if (!signal.aborted) await query(); } : undefined,
            });
            if (signal.aborted) release?.();
            else cleanup = release;
        } catch (reason) {
            stopStream();
            setError(reason instanceof Error ? reason : new Error(String(reason)));
        }
    }

    async function query(next?: Q, table?: TableLoad) {
        if (disposed || !api?.query) return;
        request?.abort();
        const active = table?.controller ?? new AbortController();
        request = active;
        if (table?.background) poll = active;
        // The table can unmount while its source stays mounted and the transport ignores abort.
        const finish = () => {
            if (poll === active) poll = undefined;
            if (request !== active) return;
            request = undefined;
            if (!disposed) setLoading(false);
        };
        active.signal.addEventListener('abort', finish, { once: true });
        setError(null);
        if (!table?.background) setLoading(true);
        try {
            if (next !== undefined && !Object.is(params, next)) {
                stopStream();
                params = next;
                tableParams = table?.params;
            }
            // A manual refresh must not reuse the previous table request's signal.
            if (tableParams) params = { ...tableParams, signal: active.signal } as Q;
            let result = await api.query(params, active.signal);
            active.signal.throwIfAborted();
            // Keep the last good page visible until the corrected page arrives.
            while (table?.correctPage && tableParams) {
                const total = 'total' in result ? result.total : undefined;
                if (total === undefined || !Number.isFinite(total)) break;
                const page = Math.max(1, Math.ceil(total / tableParams.pageSize));
                if (page >= tableParams.page) break;
                table.correctPage(page);
                tableParams = { ...tableParams, page };
                params = tableParams as Q;
                result = await api.query(params, active.signal);
                active.signal.throwIfAborted();
            }
            applySnapshot(result, table?.background);
            subscribe();
        } catch (reason) {
            if (!active.signal.aborted) setError(reason instanceof Error ? reason : new Error(String(reason)));
            if (table) throw active.signal.aborted ? active.signal.reason : reason;
        } finally {
            active.signal.removeEventListener('abort', finish);
            finish();
        }
    }

    useEffect(() => {
        if (!api?.query) subscribe();
        return () => {
            disposed = true;
            edits.clear();
            request?.abort();
            stopStream();
        };
    }, []);

    // Table emits view ids. An adapter can use a different business key.
    function sourceKey(id: Key): K {
        if (!rowKey) return id as K;
        const row = store.data.find(item => 'id' in item && item.id === id);
        if (!row) throw new Error('Unknown view row');
        return rowKey(row);
    }
    async function moveFromTable(id: Key, position: RowPosition) {
        const target = 'beforeId' in position ? { beforeId: sourceKey(position.beforeId) }
            : 'afterId' in position ? { afterId: sourceKey(position.afterId) } : position;
        await state.move?.(sourceKey(id), target);
    }
    const state: DataState<T> & Partial<DataWrites<T, K, T, Partial<T>> & DataQuery<Q>> = {
        [tableBinding]: {
            services: api, local,
            get moving() { return moving(); },
            get move() { return state.move ? moveFromTable : undefined; },
            get rows() { revision(); return store.data; },
            get summary() { revision(); return store.summary; },
            load: table => query(table.params as Q, table),
        },
        get data() { revision(); return store.data; },
        get total() { revision(); return store.total; },
        get loading() { return loading(); },
        get error() { return error(); },
        replace,
    };
    if (api?.query) state.query = query;
    if (local || api?.insert) state.insert = async (data, position) => {
        const epoch = snapshot;
        if (position && api?.insert) store.validateInsert(position);
        const row = api?.insert ? await api.insert(data, position) : data;
        if (!disposed && epoch === snapshot) store.insert(row, !local, position);
        return row;
    };
    function rights(id: K): TablePermissions | undefined {
        const row = store.get(id);
        return row && 'dataRef' in row ? (row as { permissions?: TablePermissions }).permissions : undefined;
    }
    if (local || api?.move) state.move = async (id, position) => {
        if (moving()) throw new Error('Row move already pending');
        if (rights(id)?.move === false) throw new Error('没有排序权限');
        const rollback = store.move(id, position);
        if (!rollback || !api?.move) return;
        poll?.abort();
        setMoving(true);
        try {
            await api.move(id, position);
        } catch (reason) {
            if (!disposed) rollback();
            throw reason;
        } finally {
            if (!disposed) setMoving(false);
        }
    };
    if (local || api?.update) state.update = async (id, changes) => {
        if (rights(id)?.edit === false) throw new Error('没有编辑权限');
        if (!api?.update) {
            const row = store.update(id, changes);
            if (!row) throw new Error('Unknown row key: ' + String(id));
            return row;
        }
        const edit = edits.get(id) ?? { issued: 0, applied: 0, pending: 0 };
        edits.set(id, edit);
        const order = ++edit.issued;
        edit.pending++;
        try {
            const row = await api.update(id, changes);
            if (edits.get(id) === edit && order > edit.applied) {
                store.put(row, id);
                edit.applied = order;
            }
            return row;
        } finally {
            if (--edit.pending === 0 && edits.get(id) === edit) edits.delete(id);
        }
    };
    if (local || api?.remove) state.remove = async id => {
        const epoch = snapshot;
        if (rights(id)?.remove === false) throw new Error('没有删除权限');
        if (api?.remove) await api.remove(id);
        if (!disposed && epoch === snapshot) removeRow(id);
    };
    return state;
}
