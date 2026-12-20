import { flushSync } from "@crab-dev/aot-dom";
import { describe, expect, it } from '@crab-dev/wake/test';
import { renderHook } from '@crab-dev/wake/test/dom';
import { useDevicePixelRatio } from '../useDevicePixelRatio.js';

function owner() {
    const doc = document.implementation.createHTMLDocument('secondary display');
    const listeners = new Set<() => void>();
    const queries: Array<EventTarget & { media: string }> = [];
    const view = {
        devicePixelRatio: 1.5,
        addEventListener: (_name: string, notify: () => void) => listeners.add(notify),
        removeEventListener: (_name: string, notify: () => void) => listeners.delete(notify),
        matchMedia: (media: string) => { const query = Object.assign(new EventTarget(), { media }); queries.push(query); return query; },
    };
    Object.defineProperty(doc, 'defaultView', { configurable: true, value: view });
    return { ref: { current: doc.createElement('div') }, view, listeners, queries };
}

describe('document-owned pixel resolution', () => {
    it('uses the owning window and follows resize changes without changing the element', async () => {
        const target = owner();
        const { result, unmount } = await renderHook(() => useDevicePixelRatio(target.ref));
        expect(result.current()).toBe(1.5);
        flushSync(() => { target.view.devicePixelRatio = 2; target.listeners.forEach(notify => notify()); });
        expect(result.current()).toBe(2);
        expect(target.queries.at(-1)?.media).toBe('(resolution: 2dppx)');
        await unmount(); expect(target.listeners.size).toBe(0);
    });
    it('rearms the resolution query when moving between displays without a resize', async () => {
        const target = owner();
        const { result, unmount } = await renderHook(() => useDevicePixelRatio(target.ref));
        flushSync(() => { target.view.devicePixelRatio = 2.5; target.queries.at(-1)?.dispatchEvent(new Event('change')); });
        expect(result.current()).toBe(2.5);
        flushSync(() => { target.view.devicePixelRatio = 3; target.queries.at(-1)?.dispatchEvent(new Event('change')); });
        expect(result.current()).toBe(3);
        await unmount();
    });
    it('does not subscribe when the renderer has an explicit resolution', async () => {
        const target = owner();
        const { unmount } = await renderHook(() => useDevicePixelRatio(target.ref, false));
        expect(target.listeners.size).toBe(0); expect(target.queries.length).toBe(0);
        await unmount();
    });
    it('uses resize events without matchMedia and does not rearm an unchanged resolution', async () => {
        const target = owner();
        Reflect.deleteProperty(target.view, 'matchMedia');
        target.view.devicePixelRatio = 0;
        const view = await renderHook(() => useDevicePixelRatio(target.ref));
        expect(view.result.current()).toBe(1);
        flushSync(() => { target.view.devicePixelRatio = 2; target.listeners.forEach(notify => notify()); });
        expect(view.result.current()).toBe(2);
        expect(target.queries).toHaveLength(0);
        await view.unmount();
        expect(target.listeners.size).toBe(0);
    });
    it('stops both subscriptions while disabled and resamples the owner when enabled again', async () => {
        const target = owner();
        const view = await renderHook(props => useDevicePixelRatio(target.ref, () => props.enabled), {
            initialProps: { enabled: true },
        });
        const previous = target.queries[0];
        flushSync(() => target.listeners.forEach(notify => notify()));
        expect(target.queries).toHaveLength(1);
        await view.rerender({ enabled: false });
        expect(target.listeners.size).toBe(0);
        target.view.devicePixelRatio = 2;
        flushSync(() => previous.dispatchEvent(new Event('change')));
        expect(view.result.current()).toBe(1.5);
        await view.rerender({ enabled: true });
        expect(view.result.current()).toBe(2);
        expect(target.queries).toHaveLength(2);
        expect(target.listeners.size).toBe(1);
        await view.unmount();
        expect(target.listeners.size).toBe(0);
    });
});
