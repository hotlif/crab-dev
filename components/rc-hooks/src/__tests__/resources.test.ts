import { expect, it } from '@crab-dev/wake/test';
import { createLruCache, createRequestScope } from '../resources.js';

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
