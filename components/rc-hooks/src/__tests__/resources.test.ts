import { afterEach, expect, it, mock } from '@crab-dev/wake/test';
import { createFrameTask, createLruCache, createRequestScope } from '../resources.js';

it('limits unique entries and preserves recently used values', () => {
    const cache = createLruCache<string, number>(2);
    cache.set('a', 0);
    cache.set('b', 1);
    expect(cache.get('a')).toBe(0);
    cache.set('c', 2);
    expect(cache.get('b')).toBeUndefined();
    for (let i = 0; i < 20000; i++) cache.set(String(i), i);
    expect(cache.size).toBe(2);
    cache.clear();
    expect(cache.size).toBe(0);
});

it('invalidates replaced requests independently and aborts pending work on disposal', () => {
    const scope = createRequestScope<string>();
    const first = scope.start('a');
    const second = scope.start('a');
    const other = scope.start('b');
    expect(first.signal.aborted).toBe(true);
    first.finish();
    expect(second.signal.aborted).toBe(false);
    other.finish();
    scope.clear();
    expect(second.signal.aborted).toBe(true);
    expect(other.signal.aborted).toBe(false);
});

it('retains a replacement started synchronously by an abort listener during clear', () => {
    const requests = createRequestScope<string>();
    const first = requests.start('preview');
    const canceled: string[] = [];
    first.signal.addEventListener('abort', () => {
        const next = requests.start('preview');
        next.signal.addEventListener('abort', () => canceled.push('next'));
    });
    requests.clear();
    expect(first.signal.aborted).toBe(true);
    expect(canceled).toEqual([]);
    first.finish();
    requests.clear();
    expect(canceled).toEqual(['next']);
});

afterEach(() => mock.restoreAll());

it('queues a redraw requested while painting and lets the owner cancel that next frame', () => {
    const frames = new Map<number, FrameRequestCallback>();
    let id = 0;
    mock.spyOn(globalThis, 'requestAnimationFrame').implement(callback => {
        frames.set(++id, callback);
        return id;
    });
    mock.spyOn(globalThis, 'cancelAnimationFrame').implement(key => { frames.delete(key); });
    const task = createFrameTask(() => {
        task.schedule();
        task.schedule();
    });
    task.schedule();
    task.schedule();
    expect(frames.size).toBe(1);
    const [current] = frames.values();
    frames.clear();
    current(16);
    expect(frames.size).toBe(1);
    task.cancel();
    task.cancel();
    expect(frames.size).toBe(0);
});
