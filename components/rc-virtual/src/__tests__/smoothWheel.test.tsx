
import { fireEvent, renderComponent } from "@crab-dev/wake/test/dom";
import { afterEach, expect, it, mock } from "@crab-dev/wake/test";
import Virtual, { type VirtualHandle } from "../virtual.js";
import { flushSync } from "@crab-dev/aot-dom";

const mediaDescriptor = Object.getOwnPropertyDescriptor(window, "matchMedia");
afterEach(() => {
    mock.restoreAll();
    if (mediaDescriptor) Object.defineProperty(window, "matchMedia", mediaDescriptor);
    else Reflect.deleteProperty(window, "matchMedia");
});

async function renderGrid(recordColumns?: (end: number) => void) {
    let now = 0;
    const frames = new Map<number, FrameRequestCallback>();
    let id = 0;
    mock.spyOn(globalThis, "requestAnimationFrame").implement(callback => {
        frames.set(++id, callback);
        return id;
    });
    mock.spyOn(globalThis, "cancelAnimationFrame").implement(handle => { frames.delete(handle); });
    const gridRef = ({ current: null as VirtualHandle | null });
    const Subject = (props: { count: number }) => recordColumns ? <Virtual smoothWheel gridRef={gridRef}
        gridTemplateRows={{ count: props.count, itemSize: 40 }} gridTemplateColumns={{ count: 20, itemSize: 100 }}
        viewportHeight={200} viewportWidth={300} overscanColumnCount={3}
        renderWindow={(_, columns) => { recordColumns(columns[1]); return null; }} />
        : <Virtual smoothWheel gridRef={gridRef}
        gridTemplateRows={{ count: props.count, itemSize: 40 }} gridTemplateColumns={{ count: 20, itemSize: 100 }}
        viewportHeight={200} viewportWidth={300} renderRows={() => null} />;
    const view = await renderComponent(Subject, { count: 100 });
    const grid = view.container.firstElementChild!.firstElementChild as HTMLElement;
    mock.spyOn(performance, "now").implement(() => now);
    return {
        grid, gridRef, frames, unmount: view.unmount,
        resize: (count: number) => view.updateProps({ count }),
        async wheel(deltaY: number, options: WheelEventInit = {}) {
            const event = new WheelEvent("wheel", { deltaY, deltaMode: 0, cancelable: true, ...options });
            // Wake DOM 的 WheelEvent 构造器未保留键盘修饰键。
            if (options.shiftKey) Object.defineProperty(event, "shiftKey", { value: true });
            await fireEvent(grid, event);
            return event.defaultPrevented;
        },
        async advance(ms: number) {
            now += ms;
            const callbacks = [...frames.values()];
            frames.clear();
            await (async () => { for (const callback of callbacks) callback(now); })(); flushSync();
        },
    };
}

it("eases a discrete wheel step over 140ms and lands exactly on the logical target", async () => {
    const { grid, wheel, advance, frames } = await renderGrid();
    expect(await wheel(120)).toBe(true);
    await advance(70);
    expect(grid.scrollTop).toBe(105);
    await advance(70);
    expect(grid.scrollTop).toBe(120);
    expect(frames.size).toBe(0);
});

it("keeps fine pixel input direct, including larger deltas during the same gesture", async () => {
    const { grid, wheel, advance, frames } = await renderGrid();
    await wheel(4.5);
    await advance(8);
    expect(grid.scrollTop).toBe(4.5);
    await wheel(55);
    await advance(8);
    expect(grid.scrollTop).toBe(59.5);
    expect(frames.size).toBe(0);
    await advance(160);
    await wheel(120);
    await advance(70);
    expect(grid.scrollTop).toBe(164.5);
});

it("adds successive steps to the outstanding target and reverses from the visible position", async () => {
    const { grid, wheel, advance, frames } = await renderGrid();
    await wheel(120);
    await wheel(120);
    expect(frames.size).toBe(1);
    await advance(70);
    expect(grid.scrollTop).toBe(210);
    await wheel(80);
    await advance(70);
    expect(grid.scrollTop).toBeCloseTo(306.25);
    await wheel(-80);
    await advance(140);
    expect(grid.scrollTop).toBeCloseTo(226.25);
});

it("keeps both axes when a Shift-wheel step is added during vertical easing", async () => {
    const { grid, wheel, advance } = await renderGrid();
    await wheel(120);
    await advance(70);
    await wheel(80, { shiftKey: true });
    await advance(140);
    expect(grid.scrollLeft).toBe(80);
    expect(grid.scrollTop).toBe(120);
});

it("observes reduced motion before input and while a step is in progress", async () => {
    const media = { matches: true };
    Object.defineProperty(window, "matchMedia", {
        configurable: true, value: (query: string) => query === "(prefers-reduced-motion: reduce)" ? media : { matches: false },
    });
    const { grid, wheel, advance, frames } = await renderGrid();
    await wheel(120);
    await advance(16);
    expect(grid.scrollTop).toBe(120);
    media.matches = false;
    await wheel(120);
    await advance(70);
    expect(grid.scrollTop).toBe(225);
    media.matches = true;
    await advance(16);
    expect(grid.scrollTop).toBe(240);
    expect(frames.size).toBe(0);
});

it("hands wheel input to the page only after the viewport reaches its boundary", async () => {
    const { grid, wheel, advance } = await renderGrid();
    expect(await wheel(-120)).toBe(false);
    expect(await wheel(4000)).toBe(true);
    await advance(70);
    expect(await wheel(120)).toBe(true);
    await advance(70);
    expect(grid.scrollTop).toBe(3800);
    expect(await wheel(120)).toBe(false);
});

it("clamps an ongoing step when rows shrink and does not replay it after growth", async () => {
    const { grid, wheel, advance, resize } = await renderGrid();
    await wheel(400);
    await advance(70);
    await resize(7);
    await advance(16);
    expect(grid.scrollTop).toBe(80);
    await resize(100);
    await advance(140);
    expect(grid.scrollTop).toBe(80);
});

it("releases its animation frame on unmount", async () => {
    const { wheel, advance, unmount, frames } = await renderGrid();
    await wheel(120);
    await advance(16);
    expect(frames.size).toBe(1);
    await unmount();
    expect(frames.size).toBe(0);
});

for (const input of ["scrollTo", "scrollToCell", "native", "drag"] as const) {
    it(`stops wheel motion when ${input} takes over`, async () => {
        const { grid, gridRef, wheel, advance, frames } = await renderGrid();
        await wheel(120);
        await advance(70);
        flushSync(() => {
            if (input === "scrollTo") gridRef.current!.scrollTo({ top: 400 });
            if (input === "scrollToCell") gridRef.current!.scrollToCell({ rowIndex: 3 });
            if (input === "native") {
                grid.scrollTop = 160;
                grid.dispatchEvent(new Event("scroll"));
            }
            if (input === "drag") {
                const thumb = grid.parentElement!.lastElementChild!.firstElementChild!;
                thumb.dispatchEvent(new PointerEvent("pointerdown", { button: 0, bubbles: true }));
            }
        });
        await advance(140);
        expect(grid.scrollTop).toBe(input === "scrollTo" ? 400 : input === "native" ? 160 : 105);
        expect(frames.size).toBe(0);
    });
}

it("refills the horizontal buffer after easing and cancels queued work on unmount", async () => {
    const ends: number[] = [];
    const { grid, wheel, advance, frames, unmount } = await renderGrid(end => ends.push(end));
    expect(ends.at(-1)).toBe(5);
    await wheel(0, { deltaX: 240 });
    await advance(70);
    expect(grid.scrollLeft).toBe(210);
    await advance(70);
    expect(grid.scrollLeft).toBe(240);
    expect(ends.at(-1)).toBe(5);
    await advance(16);
    expect(ends.at(-1)).toBe(8);
    await wheel(0, { deltaX: 240 });
    await advance(140);
    expect(grid.scrollLeft).toBe(480);
    expect(frames.size).toBe(1);
    await unmount();
    expect(frames.size).toBe(0);
});
