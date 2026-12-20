import { flushSync } from "@crab-dev/aot-dom";
import { afterEach, describe, expect, it, mock } from "@crab-dev/wake/test";
import { renderHook } from "@crab-dev/wake/test/dom";
import { useRef } from "@crab-dev/aot-dom";
import { useKeyDown } from "../useKeyDown.js";
import { useMediaQuery } from "../useMediaQuery.js";
import { useSize } from "../useResizeObserver.js";

describe("useKeyDown", () => {
    it("tracks both keyboard phases and releases only the unmounted subscriber", async () => {
        const first = await renderHook(() => useKeyDown());
        const second = await renderHook(() => useKeyDown());
        const [firstEvent] = first.result.current;
        const [secondEvent] = second.result.current;
        expect(firstEvent.current).toBeNull();
        const down = new KeyboardEvent("keydown", { key: "Shift", shiftKey: true });
        window.dispatchEvent(down);
        expect(firstEvent.current).toBe(down);
        expect(secondEvent.current).toBe(down);
        await first.unmount();
        const detached = firstEvent.current;
        const up = new KeyboardEvent("keyup", { key: "Shift" });
        window.dispatchEvent(up);
        expect(firstEvent.current).toBe(detached);
        expect(secondEvent.current).toBe(up);
        await second.unmount();
        const released = secondEvent.current;
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
        expect(secondEvent.current).toBe(released);
    });
});

// ── useMediaQuery：mock window.matchMedia ──────────────────────────────────
type MediaChangeListener = (e: MediaQueryListEvent) => void;
const createMatchMedia = (initial: boolean) => {
    let listener: MediaChangeListener | null = null;
    const mql = {
        matches: initial,
        media: "",
        addEventListener: (_type: string, l: MediaChangeListener) => {
            listener = l;
        },
        removeEventListener: () => {
            listener = null;
        },
    };
    const emit = (matches: boolean) => {
        mql.matches = matches;
        listener?.({ matches } as MediaQueryListEvent);
    };
    return { mql, emit };
};
describe("useMediaQuery", () => {
    afterEach(() => {
        Reflect.deleteProperty(window, "matchMedia");
    });
    it("反映 matchMedia 的初始匹配结果并订阅变化", async () => {
        const { mql, emit } = createMatchMedia(true);
        window.matchMedia = mock.fn(() => mql) as unknown as typeof window.matchMedia;
        const { result } = await renderHook(() => useMediaQuery("(max-width: 768px)"));
        expect(result.current()).toBe(true);
        flushSync(() => emit(false));
        expect(result.current()).toBe(false);
    });
    it("环境无 matchMedia 时降级为 false", async () => {
        Reflect.deleteProperty(window, "matchMedia");
        const { result } = await renderHook(() => useMediaQuery("(max-width: 768px)"));
        expect(result.current()).toBe(false);
    });
    it("stops listening to the old query on replacement and to the current query on unmount", async () => {
        const first = createMatchMedia(false);
        const next = createMatchMedia(true);
        window.matchMedia = mock.fn((query: string) => query === "print" ? first.mql : next.mql) as unknown as typeof window.matchMedia;
        const view = await renderHook(props => useMediaQuery(() => props.query), { initialProps: { query: "print" } });
        expect(view.result.current()).toBe(false);
        await view.rerender({ query: "screen" });
        expect(view.result.current()).toBe(true);
        flushSync(() => first.emit(false));
        expect(view.result.current()).toBe(true);
        flushSync(() => next.emit(false));
        expect(view.result.current()).toBe(false);
        const read = view.result.current;
        await view.unmount();
        flushSync(() => next.emit(true));
        expect(read()).toBe(false);
    });
});
// ── useSize：mock ResizeObserver ───────────────────────────────────────────
type ResizeCallback = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void;
class MockResizeObserver {
    static instances: MockResizeObserver[] = [];
    private cb: ResizeCallback;
    constructor(cb: ResizeCallback) {
        this.cb = cb;
        MockResizeObserver.instances.push(this);
    }
    observe() { }
    unobserve() { }
    disconnect = mock.fn();
    trigger(size: {
        width: number;
        height: number;
    }) {
        this.cb([{ contentRect: size } as ResizeObserverEntry], this);
    }
}
describe("useSize", () => {
    afterEach(() => {
        MockResizeObserver.instances = [];
        Reflect.deleteProperty(globalThis, "ResizeObserver");
    });
    it("测量前为 undefined，随 ResizeObserver 回调更新尺寸", async () => {
        globalThis.ResizeObserver = MockResizeObserver;
        const el = document.createElement("div");
        const { result } = await renderHook(() => {
            const ref = useRef<HTMLDivElement | null>(el);
            return useSize(ref);
        });
        expect(result.current()).toBeUndefined();
        flushSync(() => {
            MockResizeObserver.instances[0]?.trigger({ width: 100, height: 50 });
        });
        expect(result.current()).toEqual({ width: 100, height: 50 });
    });
    it("leaves an absent target unmeasured and observes it only while attached", async () => {
        globalThis.ResizeObserver = MockResizeObserver;
        const initialProps: { current: HTMLDivElement | null } = { current: null };
        const view = await renderHook(props => useSize(props), { initialProps });
        expect(MockResizeObserver.instances).toHaveLength(0);
        expect(view.result.current()).toBeUndefined();
        await view.rerender({ current: document.createElement("div") });
        const observer = MockResizeObserver.instances[0];
        flushSync(() => observer.trigger({ width: 0, height: 0 }));
        expect(view.result.current()).toEqual({ width: 0, height: 0 });
        await view.rerender({ current: null });
        expect(observer.disconnect).toHaveBeenCalledTimes(1);
        expect(view.result.current()).toBeUndefined();
        expect(MockResizeObserver.instances).toHaveLength(1);
    });
    it("clears a previous target's size until the replacement reports its own measurement", async () => {
        globalThis.ResizeObserver = MockResizeObserver;
        const first = document.createElement("div");
        const second = document.createElement("div");
        const view = await renderHook(props => useSize(props), { initialProps: { current: first } });
        const initial = MockResizeObserver.instances[0];
        flushSync(() => initial.trigger({ width: 250, height: 100 }));
        expect(view.result.current()).toEqual({ width: 250, height: 100 });
        await view.rerender({ current: second });
        expect(initial.disconnect).toHaveBeenCalledTimes(1);
        expect(view.result.current()).toBeUndefined();
        const replacement = MockResizeObserver.instances[1];
        flushSync(() => replacement.trigger({ width: 125.5, height: 0 }));
        const measured = view.result.current();
        expect(measured).toEqual({ width: 125.5, height: 0 });
        flushSync(() => replacement.trigger({ width: 125.5, height: 0 }));
        expect(view.result.current()).toBe(measured);
        flushSync(() => initial.trigger({ width: 75, height: 10 }));
        expect(view.result.current()).toBe(measured);
        await view.unmount();
        expect(replacement.disconnect).toHaveBeenCalledTimes(1);
    });
});
