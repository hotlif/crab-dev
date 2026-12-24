import { expect, it } from '@crab-dev/wake/test';
import { renderHook } from '@crab-dev/wake/test/dom';
import { flushSync, useEffect } from '@crab-dev/aot-dom';
import { useTableDataSource, type SubscribeContext } from '../index.js';

type Item = { id: number; name: string };
const first = { id: 1, name: 'Alice' };
const second = { id: 2, name: 'Bob' };

function deferred<T>() {
    let resolve!: (result: T) => void;
    const promise = new Promise<T>(done => { resolve = done; });
    return { promise, resolve };
}

it('reads local edits immediately, preserves other rows and publishes once per turn', async () => {
    const input = [first, second];
    const seen: string[] = [];
    const view = await renderHook(() => {
        const source = useTableDataSource(input);
        useEffect(() => { seen.push(source.data.map(item => item.name).join()); });
        return source;
    });
    const users = view.result.current;
    const old = users.data;
    const writes = [users.update(1, { name: 'Ann' }), users.insert({ id: 3, name: 'Eve' }), users.remove(3)];
    expect(users.data[0].name).toBe('Ann');
    expect(users.data[1]).toBe(second);
    expect(users.total).toBe(2);
    expect(input).toEqual([first, second]);
    expect(old[0]).toBe(first);
    await Promise.all(writes);
    flushSync();
    expect(seen).toEqual(['Alice,Bob', 'Ann,Bob']);
    expect('query' in users).toBe(false);
});

it('uses a custom key and rejects duplicate or changed keys atomically', async () => {
    const { result } = await renderHook(() => useTableDataSource([{ code: 'a', cost: 1 }], row => row.code));
    const source = result.current;
    await expect(source.insert({ code: 'a', cost: 2 })).rejects.toThrow();
    await expect(source.update('a', { code: 'b' })).rejects.toThrow();
    expect(() => source.replace([{ code: 'x', cost: 2 }, { code: 'x', cost: 3 }])).toThrow();
    expect(source.data).toEqual([{ code: 'a', cost: 1 }]);
});

it('loads on demand, ignores late results, reuses params and cancels on replace', async () => {
    const calls: { page: number; signal: AbortSignal }[] = [];
    const slow = deferred<Item[]>();
    const { result } = await renderHook(() => useTableDataSource(async (page: number, signal: AbortSignal) => {
        calls.push({ page, signal });
        return page === 1 ? slow.promise : { data: [second], total: 42 };
    }));
    const users = result.current;
    expect(calls.length).toBe(0);
    expect('remove' in users).toBe(false);
    const pending = users.query(1);
    expect(users.loading).toBe(true);
    await users.query(2);
    expect(calls[0].signal.aborted).toBe(true);
    expect(users.total).toBe(42);
    await users.query();
    expect(calls[2].page).toBe(2);
    const replaced = users.query(1);
    users.replace({ data: [second], total: 9 });
    expect(calls[3].signal.aborted).toBe(true);
    slow.resolve([first]);
    await Promise.all([pending, replaced]);
    expect(users.data).toEqual([second]);
    expect(users.total).toBe(9);
    expect(users.loading).toBe(false);
});

it('keeps the snapshot after failure and clears query errors on recovery', async () => {
    let failed = false;
    const { result } = await renderHook(() => useTableDataSource(async () => {
        if (failed) throw new Error('offline');
        return [first];
    }));
    await result.current.query();
    failed = true;
    await result.current.query();
    expect(result.current.error?.message).toBe('offline');
    expect(result.current.data).toEqual([first]);
    expect(result.current.loading).toBe(false);
    failed = false;
    await result.current.query();
    expect(result.current.error).toBeNull();
});

it('uses server rows, rejects failed writes and exposes only implemented methods', async () => {
    const { result } = await renderHook(() => useTableDataSource({
        query: async () => ({ data: [first], total: 8 }),
        insert: async (name: string) => ({ id: 2, name: name.toUpperCase() }),
        update: async (id: number, name: string) => {
            if (!name) throw new Error('missing name');
            return { id, name: name.toUpperCase() };
        },
    }));
    const source = result.current;
    await source.query();
    expect('remove' in source).toBe(false);
    await source.insert('eve');
    expect(source.total).toBe(9);
    expect(source.data[1].name).toBe('EVE');
    await source.update(1, 'ann');
    await expect(source.update(1, '')).rejects.toThrow();
    expect(source.data[0].name).toBe('ANN');
    expect(source.error).toBeNull();
});

it('isolates subscriptions by query, never echoes pushes and cleans up on unmount', async () => {
    const streams: SubscribeContext<Item, number, number>[] = [];
    let writes = 0;
    let closed = 0;
    const view = await renderHook(() => useTableDataSource({
        query: async (page: number) => page === 1 ? [first] : [second],
        remove: async (_id: number) => { writes++; },
        subscribe(context) {
            streams.push(context);
            return () => { closed++; };
        },
    }));
    const users = view.result.current;
    expect(streams.length).toBe(0);
    await users.query(1);
    streams[0].remove(1);
    expect(writes).toBe(0);
    await streams[0].refresh!();
    expect(users.data).toEqual([first]);
    await users.query(2);
    expect(streams[0].signal.aborted).toBe(true);
    streams[0].replace([]);
    expect(users.data).toEqual([second]);
    await users.remove(2);
    expect(writes).toBe(1);
    await view.unmount();
    expect(closed).toBe(streams.length);
    expect(streams.at(-1)?.signal.aborted).toBe(true);
});

it('starts push-only sources on mount and ignores late notifications', async () => {
    let push!: SubscribeContext<Item, undefined, number>;
    const view = await renderHook(() => useTableDataSource<Item>({
        subscribe(context) { push = context; },
    }));
    expect(push.refresh).toBeUndefined();
    push.insert(first);
    push.update(1, { name: 'Ann' });
    expect(view.result.current.data[0].name).toBe('Ann');
    await view.unmount();
    push.remove(1);
    expect(view.result.current.total).toBe(1);
});

it('keeps the latest success when two edits of one key finish out of order', async () => {
    const slow = deferred<Item>();
    const view = await renderHook(() => useTableDataSource({
        query: async () => [first],
        update: async (id: number, name: string) => name === 'slow' ? slow.promise : { id, name },
    }));
    const users = view.result.current;
    await users.query();
    const older = users.update(1, 'slow');
    await users.update(1, 'new');
    slow.resolve({ id: 1, name: 'old' });
    await older;
    expect(users.data[0].name).toBe('new');
});

it('aborts a pending query on unmount and never connects its subscription', async () => {
    const slow = deferred<Item[]>();
    let signal!: AbortSignal;
    let subscribed = false;
    const view = await renderHook(() => useTableDataSource({
        query: (_params: void, current: AbortSignal) => { signal = current; return slow.promise; },
        subscribe() { subscribed = true; },
    }));
    const active = view.result.current.query();
    await view.unmount();
    expect(signal.aborted).toBe(true);
    slow.resolve([first]);
    await active;
    expect(subscribed).toBe(false);
    expect(view.result.current.data).toEqual([]);
});

it('does not mutate a retained snapshot read during a burst', async () => {
    const view = await renderHook(() => useTableDataSource([first]));
    const source = view.result.current;
    const pending = source.insert(second);
    const between = source.data;
    await source.remove(first.id);
    await pending;
    expect(between).toEqual([first, second]);
    expect(source.data).toEqual([second]);
});

it('reports a failed push-only connection and invalidates its callbacks', async () => {
    let context!: SubscribeContext<Item>;
    const view = await renderHook(() => useTableDataSource<Item>({
        subscribe(ctx) {
            context = ctx;
            throw new Error('Connection failed');
        },
    }));
    expect(view.result.current.error?.message).toBe('Connection failed');
    expect(context.signal.aborted).toBe(true);
    context.insert(first);
    expect(view.result.current.data).toEqual([]);
    await view.unmount();
});

it('blocks explicit row write restrictions before calling a mutation', async () => {
    const view = await renderHook(() => useTableDataSource([{ id: 1, dataRef: { price: 30 }, permissions: { edit: false, remove: false } }]));
    const source = view.result.current;
    await expect(source.update(1, { dataRef: { price: 40 } })).rejects.toThrow();
    await expect(source.remove(1)).rejects.toThrow();
    expect(source.data[0].dataRef.price).toBe(30);
    await view.unmount();
});

it('inserts and moves by index or anchor without changing the input', async () => {
    const { result } = await renderHook(() => useTableDataSource([first, second]));
    const source = result.current;
    await source.insert({ id: 3, name: 'C' }, { beforeId: 2 });
    expect(source.data.map(row => row.id)).toEqual([1, 3, 2]);
    await source.move(1, { afterId: 2 });
    await source.move(2, { index: 0 });
    expect(source.data.map(row => row.id)).toEqual([2, 3, 1]);
    await expect(source.move(1, { beforeId: 9 })).rejects.toThrow();
    expect(source.total).toBe(3);
});

it('rolls back only the order when a save fails during a push', async () => {
    let push!: SubscribeContext<Item, undefined, number>;
    const gate = deferred<void>();
    const { result } = await renderHook(() => useTableDataSource({
        subscribe(context: SubscribeContext<Item, undefined, number>) { push = context; },
        async move(id: number) { await gate.promise; throw new Error(String(id)); },
    }));
    const source = result.current;
    source.replace([first, second]);
    const pending = source.move(2, { beforeId: 1 });
    expect(source.data[0].id).toBe(2);
    push.update(1, { name: 'Edited' });
    gate.resolve();
    await expect(pending).rejects.toThrow('2');
    expect(source.data.map(row => row.name)).toEqual(['Edited', 'Bob']);
});

it('does not submit out-of-range inserts to a remote adapter', async () => {
    let calls = 0;
    const { result } = await renderHook(() => useTableDataSource({
        query: async () => [first],
        async insert(row: Item) { calls++; return row; },
    }));
    await result.current.query();
    await expect(result.current.insert(second, { index: 3 })).rejects.toThrow();
    expect(calls).toBe(0);
});

it('ignores failed move rollback after replacement and blocks overlapping saves', async () => {
    const gate = deferred<void>();
    const { result } = await renderHook(() => useTableDataSource({
        query: async () => [first, second],
        async move() { await gate.promise; throw new Error('Conflict'); },
    }));
    const source = result.current;
    await source.query();
    const pending = source.move(2, { index: 0 });
    await expect(source.move(1, { index: 0 })).rejects.toThrow();
    source.replace([second, first]);
    gate.resolve();
    await expect(pending).rejects.toThrow();
    expect(source.data).toEqual([second, first]);
});

it('prevents manual movement of protected rows', async () => {
    const { result } = await renderHook(() => useTableDataSource([
        { id: 1, dataRef: {}, permissions: { move: false } }, { id: 2, dataRef: {} },
    ]));
    await expect(result.current.move(1, { afterId: 2 })).rejects.toThrow();
    expect(result.current.data[0].id).toBe(1);
});

it('avoids publishing identical local field writes', async () => {
    const { result } = await renderHook(() => useTableDataSource([first, second]));
    const before = result.current.data;
    await result.current.update(1, { name: first.name });
    expect(result.current.data).toBe(before);
});
