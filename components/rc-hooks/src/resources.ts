/** Bound caches keyed by application data. Reads promote hot entries. */
export function createLruCache<K, V>(capacity: number): { readonly size: number; get(key: K): V | undefined; set(key: K, value: V): void; clear(): void } {
    if (!Number.isSafeInteger(capacity) || capacity < 1) throw new RangeError('Invalid cache capacity');
    const entries = new Map<K, V>();
    return {
        get size() { return entries.size; },
        get(key: K) {
            const value = entries.get(key);
            if (value !== undefined) {
                entries.delete(key);
                entries.set(key, value);
            }
            return value;
        },
        set(key: K, value: V) {
            entries.delete(key);
            entries.set(key, value);
            if (entries.size > capacity) entries.delete(entries.keys().next().value!);
        },
        clear() { entries.clear(); },
    };
}

/** One active request per owner key. A late completion cannot release its successor. */
export function createRequestScope<K>(): { start(key: K): { signal: AbortSignal; finish(): void }; clear(): void } {
    const active = new Map<K, AbortController>();
    return {
        start(key: K) {
            const previous = active.get(key);
            const controller = new AbortController();
            active.set(key, controller);
            previous?.abort();
            return {
                signal: controller.signal,
                finish() {
                    if (active.get(key) === controller) active.delete(key);
                },
            };
        },
        clear() {
            const pending = [...active.values()];
            active.clear();
            for (const controller of pending) controller.abort();
        },
    };
}

/** Coalesce invalidations and release the pending frame together with subscriptions. */
export function createFrameTask(draw: () => void): { schedule(): void; cancel(): void } {
    let frame: number | undefined;
    return {
        schedule() {
            frame ??= requestAnimationFrame(() => {
                frame = undefined;
                draw();
            });
        },
        cancel() {
            if (frame !== undefined) cancelAnimationFrame(frame);
            frame = undefined;
        },
    };
}
