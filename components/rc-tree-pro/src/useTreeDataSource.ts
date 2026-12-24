import { useCell, useEffect } from '@crab-dev/aot-dom';
import type { TreeNodeId as Id } from '@crab-dev/rc-tree';
import { onDiscard, type TreeDataSource, type TreeInput, type TreeRecord } from './types.js';
import { indexRecords, matches, subtree } from './records.js';

export function useTreeDataSource<T extends TreeRecord = TreeRecord>(input: TreeInput<T>): TreeDataSource<T> {
    const api = typeof input === 'object' && 'query' in input ? input : undefined;
    const initial: readonly T[] = typeof input === 'function' || 'query' in input ? [] : input;
    const snapshot = (nodes: readonly T[]) => ({ nodes, index: indexRecords(nodes) });
    const [base, setBase] = useCell(snapshot(initial));
    const [results, setResults] = useCell(snapshot([]));
    const [keyword, setKeyword] = useCell('');
    const view = () => keyword() ? results() : base();
    const [searching, setSearching] = useCell(false);
    const [saving, setSaving] = useCell(false);
    const [error, setError] = useCell<Error | null>(null);
    const [pendingKeys, notify] = useCell<(Id | null)[]>([]);
    const listeners = new Set<(removed?: ReadonlySet<Id>) => void>();
    const loaded = new Set<Id | null>();
    const pending = new Map<Id | null, Promise<boolean>>();
    let reads = new AbortController();
    let searchRequest: AbortController | undefined;
    const writes = new AbortController();
    const fail = (reason: unknown) => setError(reason instanceof Error ? reason : new Error(String(reason)));

    function load(id: Id | null): Promise<boolean> {
        if (id != null && saving() && !loaded.has(id)) return Promise.resolve(false);
        if (id != null && !base().index.has(id)) return Promise.resolve(false);
        if (loaded.has(id) || (!api && (id != null || typeof input !== 'function'))) return Promise.resolve(true);
        const previous = pending.get(id);
        if (previous) return previous;
        const { signal } = reads;
        setError(null);
        const task = Promise.resolve().then(async () => {
            if (signal.aborted) return false;
            if (api) {
                const rows = await api.query(id, signal);
                if (signal.aborted) return false;
                const children = rows.map(row => {
                    if (row.parentId != null && row.parentId !== id) throw new Error('Unexpected parent for ' + row.id);
                    return id == null ? row : { ...row, parentId: id };
                });
                setBase(snapshot(id == null ? children : [...base().nodes, ...children]));
            } else if (typeof input === 'function') {
                const rows = await input(signal);
                if (signal.aborted) return false;
                setBase(snapshot(rows));
            }
            loaded.add(id);
            return true;
        }).catch(reason => {
            if (!signal.aborted) fail(reason);
            return false;
        }).finally(() => {
            if (signal.aborted) return;
            pending.delete(id);
            notify([...pending.keys()]);
        });
        pending.set(id, task);
        notify([...pending.keys()]);
        return task;
    }

    async function search(value: string) {
        const term = value.trim();
        searchRequest?.abort();
        const request = new AbortController();
        searchRequest = request;
        setKeyword(term);
        setResults(snapshot([]));
        setError(null);
        setSearching(!!term);
        if (!term) return true;
        try {
            if (!api?.search && !await load(null)) return false;
            if (request.signal.aborted) return false;
            const rows = api?.search ? await api.search(term, request.signal) : matches(base().nodes, base().index, term);
            if (request.signal.aborted) return false;
            setResults(snapshot(rows));
            return true;
        } catch (reason) {
            if (!request.signal.aborted) fail(reason);
            return false;
        } finally {
            if (!request.signal.aborted) setSearching(false);
        }
    }

    const writable = () => !keyword() && !saving() && !source.pending(null) && !writes.signal.aborted;
    async function save(action: () => Promise<void> | undefined, commit: () => readonly T[]) {
        if (!writable()) return false;
        setSaving(true);
        setError(null);
        try {
            await action();
            if (writes.signal.aborted) return false;
            setBase(snapshot(commit()));
            return true;
        } catch (reason) {
            if (!writes.signal.aborted) fail(reason);
            return false;
        } finally {
            if (!writes.signal.aborted) setSaving(false);
        }
    }

    const source: TreeDataSource<T> = {
        get nodes() { return view().nodes; },
        get keyword() { return keyword(); },
        get loading() { return pendingKeys().length > 0; },
        get pendingKeys() { return pendingKeys(); },
        get saving() { return saving(); },
        get searching() { return searching(); },
        get error() { return error(); },
        get writable() { return writable(); },
        get: id => view().index.get(id),
        pending(id) { pendingKeys(); return pending.has(id); },
        [onDiscard](listener) {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
        load, search,
        async reload() {
            if (saving()) return false;
            reads.abort();
            reads = new AbortController();
            loaded.clear();
            for (const listener of listeners) listener();
            pending.clear();
            void search('');
            setBase(snapshot(initial));
            return load(null);
        },
        canMove(id, targetId, position) {
            if (!writable() || api && !api.move) return false;
            const { index, nodes } = base();
            const row = index.get(id);
            const target = index.get(targetId);
            if (!row || !target || row.disabled || target.disabled) return false;
            let cursor: T | undefined = target;
            while (cursor) {
                if (cursor.id === id) return false;
                cursor = cursor.parentId == null ? undefined : index.get(cursor.parentId);
            }
            return position !== 'inside' || !!target.hasChildren || nodes.some(n => n.parentId === targetId);
        },
        async move(id, targetId, position) {
            if (!source.canMove(id, targetId, position)) return false;
            if (position === 'inside' && !await load(targetId)) return false;
            if (!source.canMove(id, targetId, position)) return false;
            const parentId = position === 'inside' ? targetId : base().index.get(targetId)!.parentId ?? null;
            return save(() => api?.move?.({ id, targetId, position, parentId }, writes.signal), () => {
                const rows = base().nodes.filter(row => row.id !== id);
                const at = position === 'inside' ? rows.length : rows.findIndex(row => row.id === targetId) + Number(position === 'after');
                rows.splice(at, 0, { ...base().index.get(id)!, parentId });
                return rows;
            });
        },
        async insert(record) {
            if (api && !api.insert || !writable()) return false;
            if (record.parentId != null && !await load(record.parentId)) return false;
            if (base().index.has(record.id)) return false;
            return save(() => api?.insert?.(record, writes.signal), () => [...base().nodes, record]);
        },
        async update(record) {
            const old = base().index.get(record.id);
            if (!old || old.disabled || api && !api.update || (old.parentId ?? null) !== (record.parentId ?? null)) return false;
            return save(() => api?.update?.(record, writes.signal), () => base().nodes.map(row => row.id === record.id ? record : row));
        },
        async remove(id) {
            const row = base().index.get(id);
            if (source.loading || !row || row.disabled || api && !api.remove) return false;
            return save(() => api?.remove?.(id, writes.signal), () => {
                const ids = subtree(base().nodes, id);
                for (const key of ids) loaded.delete(key);
                for (const listener of listeners) listener(ids);
                return base().nodes.filter(node => !ids.has(node.id));
            });
        },
    };
    useEffect(() => {
        void load(null);
        return () => {
            reads.abort();
            searchRequest?.abort();
            writes.abort();
        };
    }, []);
    return source;
}
