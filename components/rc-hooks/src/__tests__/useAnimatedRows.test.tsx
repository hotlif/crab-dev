import { flushSync, useLayoutEffect, useRef } from '@crab-dev/aot-dom';
import { afterEach, beforeEach, describe, expect, it, mock } from '@crab-dev/wake/test';
import { renderComponent } from '@crab-dev/wake/test/dom';
import { useAnimatedRows } from '../useAnimatedRows.js';

const frames = new Map<number, FrameRequestCallback>();
const listeners = new Set<(event: { matches: boolean }) => void>();
let now = 0;
let handle = 0;
const nowDescriptor = Object.getOwnPropertyDescriptor(performance, 'now');
const matchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');

beforeEach(() => {
    frames.clear();
    listeners.clear();
    now = 0;
    handle = 0;
    Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
    mock.spyOn(globalThis, 'requestAnimationFrame').implement(callback => {
        frames.set(++handle, callback);
        return handle;
    });
    mock.spyOn(globalThis, 'cancelAnimationFrame').implement(id => { frames.delete(id); });
    const computedStyle = globalThis.getComputedStyle;
    mock.spyOn(globalThis, 'getComputedStyle').implement(element => {
        const style = computedStyle(element);
        Object.defineProperty(style, 'getPropertyValue', { configurable: true, value: () => '200ms linear' });
        return style;
    });
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({
        matches: false,
        addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => listeners.add(listener),
        removeEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => listeners.delete(listener),
    }) });
});

afterEach(() => {
    mock.restoreAll();
    if (nowDescriptor) Object.defineProperty(performance, 'now', nowDescriptor);
    else Reflect.deleteProperty(performance, 'now');
    if (matchMediaDescriptor) Object.defineProperty(window, 'matchMedia', matchMediaDescriptor);
    else Reflect.deleteProperty(window, 'matchMedia');
});

async function advance(ms: number) {
    flushSync(() => {
        now += ms;
        const pending = [...frames.values()];
        frames.clear();
        pending.forEach(callback => callback(now));
    });
}

function Subject(props: { ids: number[]; trigger?: string; enabled?: boolean }) {
    const rootRef = useRef<HTMLDivElement>(null);
    const rows = useAnimatedRows(() => props.ids, {
        keyFor: id => id, sizeFor: () => 40, get trigger() { return props.trigger ?? '' }, rootRef, get enabled() { return props.enabled ?? true }, motionProperty: '--row-motion',
    });
    return <div ref={rootRef}>{() => rows().map(row => <div key={row.key} data-id={row.key} data-size={row.size} inert={row.exiting} />)}</div>;
}

function size(container: HTMLElement, id: number) {
    return Number(container.querySelector(`[data-id="${id}"]`)?.getAttribute('data-size'));
}

describe('useAnimatedRows', () => {
    it('does not schedule a second commit or resolve CSS for a settled first projection', async () => {
        const commits = mock.fn();
        function Probe() {
            const rootRef = useRef<HTMLDivElement>(null);
            const rows = useAnimatedRows([1, 2], {
                rootRef, keyFor: id => id, sizeFor: () => 40, trigger: 'expanded', motionProperty: '--tree-row-motion',
            });
            useLayoutEffect(() => { commits(); });
            return <div ref={rootRef}>{() => rows().length}</div>;
        }
        const view = await renderComponent(Probe, {});
        flushSync();
        expect(view.container.textContent).toBe('2');
        expect(commits).toHaveBeenCalledTimes(1);
        expect(globalThis.getComputedStyle).not.toHaveBeenCalled();
    });

    it('does not read the CSS transition when a trigger changes without a size transition', async () => {
        const view = await renderComponent(Subject, { ids: [1, 2] });
        await view.updateProps({ ids: [2, 1], trigger: 'new-order' });
        expect([...view.container.querySelectorAll('[data-id]')].map(row => row.getAttribute('data-id'))).toEqual(['2', '1']);
        expect(frames.size).toBe(0);
        expect(globalThis.getComputedStyle).not.toHaveBeenCalled();
    });

    it('keeps a focused keyed row mounted while re-enabling motion', async () => {
        const view = await renderComponent(Subject, { ids: [1], enabled: false });
        const row = view.container.querySelector<HTMLElement>('[data-id="1"]')!;
        row.tabIndex = 0;
        row.focus();
        await view.updateProps({ ids: [1], enabled: true });
        expect(view.container.querySelector('[data-id="1"]')).toBe(row);
        expect(document.activeElement).toBe(row);
    });

    it('skips disabled projection that is not consumed and reuses active reads', async () => {
        let keys = 0;
        const sizeFor = mock.fn(() => 40);
        let read!: () => { size: number }[];
        function Probe(props: { ids: number[]; enabled: boolean }) {
            const rootRef = useRef<HTMLDivElement>(null);
            read = useAnimatedRows(() => props.ids, {
                keyFor: id => { keys++; return id; }, sizeFor, rootRef, trigger: '', motionProperty: '--row-motion',
                get enabled() { return props.enabled; },
            });
            return <div ref={rootRef} />;
        }
        const view = await renderComponent(Probe, { ids: [1, 2], enabled: false });
        await view.updateProps({ ids: [1, 2, 3], enabled: false });
        expect(keys).toBe(0);
        expect(sizeFor).not.toHaveBeenCalled();
        const ids = [1, 2, 3];
        await view.updateProps({ ids, enabled: true });
        const result = read();
        expect(result).toHaveLength(3);
        const calls = keys;
        expect(read()).toBe(result);
        expect(keys).toBe(calls);
    });

    it('retains closing rows in order and reverses from their current measured size', async () => {
        const view = await renderComponent(Subject, { ids: [1, 2, 3] });
        expect(frames.size).toBe(0);
        await view.updateProps({ ids: [1, 3], trigger: "collapse" });
        expect([...view.container.querySelectorAll('[data-id]')].map(row => row.getAttribute('data-id'))).toEqual(['1', '2', '3']);
        expect(view.container.querySelector('[data-id="2"]')?.hasAttribute('inert')).toBe(true);
        await advance(100);
        expect(size(view.container, 2)).toBeCloseTo(20, 2);
        await view.updateProps({ ids: [1, 2, 3], trigger: "expand" });
        expect(size(view.container, 2)).toBeCloseTo(20, 2);
        expect(view.container.querySelector('[data-id="2"]')?.hasAttribute('inert')).toBe(false);
        await advance(200);
        expect(size(view.container, 2)).toBe(40);
        expect(frames.size).toBe(0);
        await view.updateProps({ ids: [1, 3], trigger: "collapse-again" });
        await advance(200);
        expect(view.container.querySelector('[data-id="2"]')).toBeNull();
    });

    it('expands from zero and settles immediately when reduced motion changes', async () => {
        const view = await renderComponent(Subject, { ids: [1] });
        await view.updateProps({ ids: [1, 2], trigger: "expand" });
        expect(size(view.container, 2)).toBe(0);
        await advance(50);
        expect(size(view.container, 2)).toBeCloseTo(10, 2);
        flushSync(() => listeners.forEach(listener => listener({ matches: true })));
        expect(size(view.container, 2)).toBe(40);
        expect(frames.size).toBe(0);
        await view.updateProps({ ids: [1], trigger: "collapse" });
        expect(view.container.querySelector('[data-id="2"]')).toBeNull();
    });

    it('does not animate sorting, disabled motion, or large virtual lists', async () => {
        const view = await renderComponent(Subject, { ids: [1] });
        await view.updateProps({ ids: [2, 1] });
        expect(size(view.container, 2)).toBe(40);
        expect(frames.size).toBe(0);
        await view.updateProps({ ids: [1], trigger: "disabled", enabled: false });
        expect(frames.size).toBe(0);
        await view.updateProps({ ids: Array.from({ length: 120 }, (_, i) => i), trigger: "large" });
        expect(frames.size).toBe(0);
        expect(size(view.container, 119)).toBe(40);
    });

    it('cancels scheduled frames on unmount', async () => {
        const view = await renderComponent(Subject, { ids: [1] });
        await view.updateProps({ ids: [1, 2], trigger: "expand" });
        expect(frames.size).toBe(1);
        await view.unmount();
        expect(frames.size).toBe(0);
    });
});
