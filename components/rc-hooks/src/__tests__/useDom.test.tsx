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
    disconnect() { }
    trigger(size: {
        width: number;
        height: number;
    }) {
        this.cb([{ contentRect: size } as ResizeObserverEntry], this as unknown as ResizeObserver);
    }
}
describe("useSize", () => {
    afterEach(() => {
        MockResizeObserver.instances = [];
        Reflect.deleteProperty(globalThis, "ResizeObserver");
    });
    it("测量前为 undefined，随 ResizeObserver 回调更新尺寸", async () => {
        globalThis.ResizeObserver =
            MockResizeObserver as unknown as typeof ResizeObserver;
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
});
