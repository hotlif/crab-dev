import { expect, it } from '@crab-dev/wake/test';
import { createPrefetch } from '../../hooks/prefetch.js';
import { getVirtualItemStart, createVirtualAxisMetrics } from '../../hooks/useVirtualItemRange.js';

it('warms only scattered seeks and never changes fractional coordinates', async () => {
    const sizes = Array.from({ length: 300000 }, (_, i) => i % 5 ? 30.125 : 37.25);
    const service = createPrefetch();
    let clock = 0;
    let calls = 0;
    let completed = false;
    const axis = createVirtualAxisMetrics(sizes, undefined, {
        cancel: service.cancel,
        now: () => ++clock,
        request(values, from, base, done, count) {
            calls++;
            service.request(values, from, base, ends => { done(ends); completed = true; }, count);
        },
    });
    try {
        for (let i = 0; i < 20; i++) getVirtualItemStart(axis, i * 512 + 1);
        expect(calls).toBe(0);
        for (let i = 0; i < 20; i++) getVirtualItemStart(axis, 65537 + i * 2048);
        expect(calls).toBe(1);
        for (let i = 0; i < 90 && !completed; i++) await new Promise(resolve => requestAnimationFrame(resolve));
        expect(completed).toBe(true);
        expect(getVirtualItemStart(axis, 100000)).toBe(3155000);
    } finally { service.cancel(); }
});

it('cancels deferred work before replacing the axis or unmounting', async () => {
    const service = createPrefetch();
    let calls = 0;
    service.request([2, 4, 8], 0, 0, () => calls++);
    service.cancel();
    await new Promise(resolve => setTimeout(resolve, 100));
    expect(calls).toBe(0);
});

it('yields while staging slow inputs and stops reading after cancellation', async () => {
    let elapsed = 0;
    let reads = 0;
    let completed = false;
    const sizes = Array<number>(65536).fill(40);
    for (let i = 0; i < sizes.length; i += 512) {
        Object.defineProperty(sizes, i, { get() { elapsed += 2; reads++; return 40; } });
    }
    const service = createPrefetch(() => elapsed);
    service.request(sizes, 0, 0, () => { completed = true; });
    await new Promise(resolve => setTimeout(resolve, 0));
    service.cancel();
    expect(reads).toBeGreaterThan(0);
    expect(reads).toBeLessThan(128);
    const atCancel = reads;
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(reads).toBe(atCancel);
    expect(completed).toBe(false);
});
