import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { render } from "@crab-dev/wake/test/dom";
import Virtual, { type VirtualHandle, type VirtualProps } from "../../virtual.js";
import type { VirtualAxis } from "../../types.js";
import docsMotionCss from "../../../.fixtures/docs-motion.json";
import { flushSync } from "@crab-dev/aot-dom";

const COUNT = 1_000_000;
const HEIGHT = 400;

async function mountGrid(
    rowHeight: number,
    headerHeight = 0,
    footerHeight = 0,
    rows: VirtualAxis = new Array<number>(COUNT).fill(rowHeight),
    options: Pick<VirtualProps, "onScrollPositionChange" | "nativeVerticalScroll"> = {},
) {
    const gridRef = ({ current: null as VirtualHandle | null });
    const { container } = await render(
        <>
            <style>{`
                [data-virtual-browser-test] { overflow: hidden; overflow-anchor: none; position: relative; }
                .virtual-test-top { height: var(--crab-rc-virtual-top-padding-height); }
                .virtual-test-bottom { height: var(--crab-rc-virtual-bottom-padding-height); }
                .virtual-test-header { position: sticky; top: 0; }
                .virtual-test-footer { position: sticky; bottom: 0; }
                [data-virtual-browser-test] > [data-row] + [data-row] { margin-top: ${Array.isArray(rows) ? 0 : rows.gap ?? 0}px; }
            `}</style>
            <Virtual
                data-virtual-browser-test=""
                gridRef={gridRef}
                gridTemplateRows={rows}
                gridTemplateColumns={[300]}
                viewportWidth={300}
                viewportHeight={HEIGHT}
                reservedTopHeight={headerHeight}
                reservedBottomHeight={footerHeight}
                overscanRowCount={4}
                {...options}
                renderRows={([start, end]) => (
                    <>
                        <div className="virtual-test-header" ref={node => { if (node) node.style.height = `${headerHeight}px`; }} />
                        <div className="virtual-test-top" />
                        {Array.from({ length: end - start + 1 }, (_, offset) => (
                            <div key={start + offset} data-row={start + offset} ref={node => { if (node) node.style.height = `${Array.isArray(rows) ? rows[start + offset] : rowHeight}px`; }}>
                                {start + offset}
                            </div>
                        ))}
                        <div className="virtual-test-bottom" />
                        <div className="virtual-test-footer" ref={node => { if (node) node.style.height = `${footerHeight}px`; }} />
                    </>
                )}
            />
        </>
    );
    const grid = container.querySelector<HTMLElement>("[data-virtual-browser-test]");
    if (!grid) throw new Error("Missing grid");
    return { gridRef, grid, container };
}

async function wheel(grid: HTMLElement, deltaY: number, deltaX = 0) {
    await (async () => {
        grid.dispatchEvent(new WheelEvent("wheel", { deltaY, deltaX, bubbles: true, cancelable: true }));
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    })(); flushSync();
}

describe("Million-row browser layout", () => {
    it("retains covered rows for wheel frames and refills once the buffer is crossed", async () => {
        const starts: number[] = [];
        const { container } = await render(
            <Virtual data-row-window="" gridTemplateRows={{ count: 100, itemSize: 20 }}
                gridTemplateColumns={[100]} viewportWidth={100} viewportHeight={100} overscanRowCount={3}
                renderWindow={([start, end], _, padding) => {
                    starts.push(start);
                    return <div style={{ paddingTop: padding.top + "px", paddingBottom: padding.bottom + "px" }}>
                        {Array.from({ length: end - start + 1 }, (_, index) =>
                            <div key={index + start} style={{ height: "20px" }}>{index + start}</div>)}
                    </div>;
                }} />
        );
        const grid = container.querySelector<HTMLElement>("[data-row-window]")!;
        grid.style.overflow = "hidden";
        const initial = starts.length;
        await wheel(grid, 40);
        expect(grid.scrollTop).toBe(40);
        expect(starts.length).toBe(initial);
        await wheel(grid, 120);
        expect(grid.scrollTop).toBe(160);
        expect(starts[starts.length - 1]).toBeGreaterThan(0);
    });

    it("positions a wide horizontal wheel step before replacing the mounted columns", async () => {
        const gridRef = ({ current: null as VirtualHandle | null });
        const { container } = await render(
            <>
                <style>{`
                    [data-window-scroll] { overflow: hidden; overflow-anchor: none; white-space: nowrap; }
                    [data-window-scroll] > div { display: inline-block; height: 40px; vertical-align: top; }
                `}</style>
                <Virtual
                    data-window-scroll=""
                    gridRef={gridRef}
                    gridTemplateRows={[40]}
                    gridTemplateColumns={{ count: 40, itemSize: 120 }}
                    viewportWidth={300}
                    viewportHeight={40}
                    overscanColumnCount={1}
                    renderWindow={(_, [start, end], padding) => (
                        <>
                            <div style={{ width: `${padding.left}px` }} />
                            {Array.from({ length: end - start + 1 }, (_, offset) => (
                                <div key={start + offset} data-window-column={start + offset} style={{ width: "120px" }} />
                            ))}
                            <div style={{ width: `${padding.right}px` }} />
                        </>
                    )}
                />
            </>,
        );
        const grid = container.querySelector<HTMLElement>("[data-window-scroll]");
        const { get, set } = Object.getOwnPropertyDescriptor(Element.prototype, "scrollLeft") ?? {};
        if (!grid || !get || !set) throw new Error("Missing native scroll viewport");

        const writes: { left: number; firstColumn: string | null | undefined }[] = [];
        Object.defineProperty(grid, "scrollLeft", {
            configurable: true,
            get: () => get.call(grid),
            set: (left: number) => {
                writes.push({ left, firstColumn: grid.querySelector("[data-window-column]")?.getAttribute("data-window-column") });
                set.call(grid, left);
            },
        });
        try {
            await wheel(grid, 0, 80);
            expect(grid.scrollLeft).toBe(80);
            expect(Array.from(grid.querySelectorAll("[data-window-column]"), cell => cell.getAttribute("data-window-column")))
                .toEqual(["0", "1", "2", "3"]);
            writes.length = 0;

            await wheel(grid, 0, 820);
            expect(writes).toEqual([{ left: 900, firstColumn: "0" }]);
            expect(grid.scrollLeft).toBe(900);
            expect(gridRef.current?.getScrollCellPosition().columnIndex).toBe(7);
            const first = grid.querySelector<HTMLElement>("[data-window-column]");
            expect(first?.getAttribute("data-window-column")).toBe("6");
            expect(first?.getBoundingClientRect().left).toBeLessThanOrEqual(grid.getBoundingClientRect().left);
        } finally {
            Reflect.deleteProperty(grid, "scrollLeft");
        }
    });

    for (const trigger of ["focus", "scrollIntoView"] as const) {
        it(`synchronizes native ${trigger} scrolling with the rendered columns and thumb`, async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const onScrollPositionChange = mock.fn();
            const { container } = await render(
                <>
                    <style>{`
                        [data-native-scroll-test] { overflow: hidden; overflow-anchor: none; position: relative; white-space: nowrap; }
                        .native-test-left, .native-test-right, [data-native-column] { display: inline-block; height: 40px; vertical-align: top; }
                        [data-native-column] { width: 120px; }
                        .native-test-left { width: var(--crab-rc-virtual-left-padding-width); }
                        .native-test-right { width: var(--crab-rc-virtual-right-padding-width); }
                    `}</style>
                    <Virtual
                        data-native-scroll-test=""
                        gridRef={gridRef}
                        gridTemplateRows={{ count: 1, itemSize: 40 }}
                        gridTemplateColumns={{ count: 40, itemSize: 120 }}
                        viewportWidth={300}
                        viewportHeight={40}
                        overscanColumnCount={4}
                        onScrollPositionChange={onScrollPositionChange}
                        renderRows={(_, [start, end]) => [
                            <div key="leading" className="native-test-left" />,
                            ...Array.from({ length: end - start + 1 }, (_, offset) => (
                                <div key={start + offset} data-native-column={start + offset}>
                                    <button key="action" type="button">Column {start + offset}</button>
                                </div>
                            )),
                            <div key="trailing" className="native-test-right" />,
                        ]}
                    />
                </>,
            );
            const grid = container.querySelector<HTMLElement>("[data-native-scroll-test]");
            const target = grid?.querySelector<HTMLButtonElement>('[data-native-column="5"] button');
            if (!grid || !target) throw new Error("Missing offscreen mounted button");
            let nativeLeft = 0;
            await (async () => {
                if (trigger === "focus") target.focus();
                else target.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
                nativeLeft = grid.scrollLeft;
                // Real browser-generated scroll, without dispatching a synthetic event.
                await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
            })(); flushSync();
            expect(nativeLeft).toBeGreaterThan(0);
            expect(gridRef.current?.getScrollCellPosition().columnIndex).toBe(Math.floor(nativeLeft / 120));
            expect(onScrollPositionChange).toHaveBeenCalledWith({ left: nativeLeft, top: 0 });
            const track = grid.nextElementSibling as HTMLElement;
            const thumb = track.firstElementChild as HTMLElement;
            expect(thumb.getBoundingClientRect().left - track.getBoundingClientRect().left)
                .toBeCloseTo(nativeLeft * 280 / 4500, 1);
            const columns = grid.querySelectorAll<HTMLElement>("[data-native-column]");
            expect(columns[0].getBoundingClientRect().left).toBeLessThanOrEqual(grid.getBoundingClientRect().left);
            expect(columns[columns.length - 1].getBoundingClientRect().right).toBeGreaterThanOrEqual(grid.getBoundingClientRect().right);
            if (trigger === "focus") expect(document.activeElement).toBe(target);
            const settledCalls = onScrollPositionChange.calls.calls.length;
            await (async () => {
                await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
            })(); flushSync();
            expect(onScrollPositionChange.calls.calls.length).toBe(settledCalls);
        });
    }

    it("adds native browser deltas to a million-row local window without replacing the logical position", async () => {
        const { grid, gridRef } = await mountGrid(40, 0, 0, { count: COUNT, itemSize: 40 }, { nativeVerticalScroll: true });
        expect(grid.hasAttribute("data-crab-native-vertical-scroll")).toBe(true);
        expect(grid.parentElement?.hasAttribute("data-crab-native-vertical-scroll")).toBe(false);
        flushSync(() => gridRef.current?.scrollTo({ top: 20_000_000 }));
        const before = gridRef.current?.getScrollCellPosition().rowIndex ?? 0;
        await (async () => {
            grid.scrollBy({ top: 80, behavior: "instant" });
            await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        })(); flushSync();
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(before + 2);
        expect(grid.scrollTop).toBeLessThan(2_000_000);
        await wheel(grid, 40);
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(before + 3);
    });

    it("keeps rows and the thumb aligned during consecutive drag frames in the docs reduced-motion host", async () => {
        const motionView = await render(<style>{docsMotionCss}</style>);
        const motionRule = motionView.container.querySelector("style")?.sheet?.cssRules[0] as CSSMediaRule;
        expect(motionRule.conditionText).toBe("(prefers-reduced-motion: reduce)");
        // Activate the real reduced-motion rule independently of the test
        // machine's preference. Load the Wake reset later to check specificity.
        motionRule.media.mediaText = "all";
        await render(<style>{`* { transition-duration: 0.01ms !important; }`}</style>);
        const { grid } = await mountGrid(24, 0, 0, { count: 20_000, itemSize: 24 });
        const track = grid.nextElementSibling;
        const thumb = track?.firstElementChild;
        if (!(track instanceof HTMLElement) || !(thumb instanceof HTMLElement)) throw new Error("Missing scrollbar");
        thumb.setPointerCapture = () => {};
        thumb.releasePointerCapture = () => {};
        const trackTop = track.getBoundingClientRect().top;
        flushSync(() => {
            thumb.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 1, button: 0, clientY: thumb.getBoundingClientRect().top + 2, bubbles: true }));
        });

        for (const position of [126, 190, 260, 330, 280, 190, 80, 0]) {
            await (async () => {
                thumb.dispatchEvent(new PointerEvent("pointermove", { pointerId: 1, clientY: trackTop + 2 + position, bubbles: true }));
                await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
            })(); flushSync();
            // Assert immediately after each commit, while still dragging. An
            // extra animation frame or pointerup would hide the blank viewport.
            const rows = grid.querySelectorAll("[data-row]");
            const bounds = grid.getBoundingClientRect();
            expect(rows[0].getBoundingClientRect().top).toBeLessThanOrEqual(bounds.top);
            expect(rows[rows.length - 1].getBoundingClientRect().bottom).toBeGreaterThanOrEqual(bounds.bottom);
            expect(grid.querySelector(".virtual-test-top")?.getAnimations().length).toBe(0);
            expect(thumb.getAnimations().length).toBe(0);
        }
        flushSync(() => {
            thumb.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1, bubbles: true }));
        });
    });

    it("keeps medium-row geometry stable after browser layout and subsequent wheel frames", async () => {
        const { grid, gridRef } = await mountGrid(56, 0, 0, { count: COUNT, itemSize: 56 });
        flushSync(() => gridRef.current?.scrollToCell({ rowIndex: 499_999 }));
        // 浏览器滚动锚定发生在提交后的布局阶段，不能只检查同步 act 的结果。
        await (async () => {
            await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        })(); flushSync();
        const bounds = grid.getBoundingClientRect();
        expect(grid.querySelector('[data-row="499999"]')?.getBoundingClientRect().bottom).toBeCloseTo(bounds.bottom, 1);
        const before = gridRef.current?.getScrollCellPosition().rowIndex ?? 0;
        await wheel(grid, 56);
        await (async () => {
            await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        })(); flushSync();
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(before + 1);
        const first = grid.querySelector(`[data-row="${before + 1}"]`);
        expect(first?.getBoundingClientRect().top).toBeLessThanOrEqual(bounds.top);
        expect(first?.getBoundingClientRect().bottom).toBeGreaterThan(bounds.top);
    });

    it("scrolls within the mounted window without measuring scrollTop in the layout commit", async () => {
        let committing = false;
        let commitReads = 0;
        const { grid, gridRef } = await mountGrid(40, 0, 0, { count: 100, itemSize: 40 }, {
            onScrollPositionChange: ({ top }) => {
                if (top === 0) return;
                committing = true;
                queueMicrotask(() => { committing = false; });
            },
        });
        expect(grid.hasAttribute("data-crab-native-vertical-scroll")).toBe(false);
        const { get, set } = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTop") ?? {};
        if (!get || !set) throw new Error("Missing native scrollTop property");
        Object.defineProperty(grid, "scrollTop", {
            configurable: true,
            get() {
                if (committing) commitReads++;
                return get.call(grid);
            },
            set(value: number) { set.call(grid, value); },
        });
        try {
            await wheel(grid, 40);
            expect(commitReads).toBe(0);
            expect(grid.scrollTop).toBe(40);
            expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(1);
            expect(grid.querySelector('[data-row="14"]')).toBeTruthy();
        } finally {
            Reflect.deleteProperty(grid, "scrollTop");
        }
    });

    it("preserves variable row geometry across the spacer boundary and at the end", async () => {
        const heights = Array.from({ length: COUNT }, (_, index) => index % 2 === 0 ? 32 : 48);
        const { grid, gridRef } = await mountGrid(40, 0, 0, heights);
        flushSync(() => gridRef.current?.scrollToCell({ rowIndex: 25_012 }));
        for (const delta of [48, 32, -32, -48, 40_000_000]) {
            await wheel(grid, delta);
            const index = gridRef.current?.getScrollCellPosition().rowIndex ?? 0;
            const row = grid.querySelector(`[data-row="${index}"]`);
            if (!row) throw new Error("Visible row was not rendered");
            const bounds = grid.getBoundingClientRect();
            expect(row.getBoundingClientRect().top).toBeLessThanOrEqual(bounds.top + 1);
            expect(row.getBoundingClientRect().bottom).toBeGreaterThan(bounds.top);
            expect(grid.scrollHeight).toBeLessThan(2_002_000);
        }
        expect(grid.querySelector('[data-row="999999"]')?.getBoundingClientRect().bottom).toBeCloseTo(grid.getBoundingClientRect().bottom, 1);
    });

    it("keeps million-column positioning and wheel deltas in the same logical axis", async () => {
        const gridRef = ({ current: null as VirtualHandle | null });
        const { container } = await render(
            <>
                <style>{`
                    [data-horizontal-test] { overflow: hidden; position: relative; white-space: nowrap; }
                    .virtual-test-left, .virtual-test-right, [data-column] { display: inline-block; height: 40px; vertical-align: top; }
                    [data-column] { width: 120px; }
                    .virtual-test-left { width: var(--crab-rc-virtual-left-padding-width); }
                    .virtual-test-right { width: var(--crab-rc-virtual-right-padding-width); }
                `}</style>
                <Virtual
                    data-horizontal-test=""
                    gridRef={gridRef}
                    gridTemplateRows={{ count: 1, itemSize: 40 }}
                    gridTemplateColumns={{ count: COUNT, itemSize: 120 }}
                    viewportWidth={300}
                    viewportHeight={40}
                    renderRows={(_, [start, end]) => (
                        <>
                            <div className="virtual-test-left" />
                            {Array.from({ length: end - start + 1 }, (_, offset) => (
                                <div key={start + offset} data-column={start + offset}>{start + offset}</div>
                            ))}
                            <div className="virtual-test-right" />
                        </>
                    )}
                />
            </>,
        );
        const grid = container.querySelector<HTMLElement>("[data-horizontal-test]");
        if (!grid) throw new Error("Missing grid");
        flushSync(() => gridRef.current?.scrollToCell({ columnIndex: COUNT - 1 }));
        expect(grid.querySelector('[data-column="999999"]')?.getBoundingClientRect().right).toBeCloseTo(grid.getBoundingClientRect().right, 1);
        expect(grid.scrollWidth).toBeLessThan(2_001_000);
        await wheel(grid, 0, -120);
        expect(gridRef.current?.getScrollCellPosition().columnIndex).toBe(COUNT - 4);
        flushSync(() => gridRef.current?.scrollToCell({ columnIndex: 0 }));
        expect(grid.scrollLeft).toBe(0);
    });

    it("supports the constant-space axis through scrolling and scrollbar dragging", async () => {
        const { grid, gridRef } = await mountGrid(40, 0, 0, { count: COUNT, itemSize: 40 });
        flushSync(() => gridRef.current?.scrollToCell({ rowIndex: 750_000 }));
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(749_991);
        await wheel(grid, 40);
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(749_992);

        const track = grid.nextElementSibling;
        const thumb = track?.firstElementChild;
        if (!(track instanceof HTMLElement) || !(thumb instanceof HTMLElement)) throw new Error("Missing scrollbar");
        // Synthetic pointer events do not create an active browser pointer to capture.
        thumb.setPointerCapture = () => {};
        thumb.releasePointerCapture = () => {};
        const trackTop = track.getBoundingClientRect().top;
        const thumbTop = thumb.getBoundingClientRect().top;
        await (async () => {
            thumb.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 1, button: 0, clientY: thumbTop + 2, bubbles: true }));
            thumb.dispatchEvent(new PointerEvent("pointermove", { pointerId: 1, clientY: trackTop + HEIGHT, bubbles: true }));
            await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
            thumb.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1, bubbles: true }));
        })(); flushSync();
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(COUNT - 10);
        const last = grid.querySelector('[data-row="999999"]');
        expect(last?.getBoundingClientRect().bottom).toBeCloseTo(grid.getBoundingClientRect().bottom, 1);
        await wheel(grid, -40);
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(COUNT - 11);
    });

    it("positions the last spaced row flush with the viewport after a deep jump", async () => {
        const { gridRef, grid } = await mountGrid(40, 0, 0, { count: COUNT, itemSize: 40, gap: 8 });
        flushSync(() => gridRef.current?.scrollToCell({ rowIndex: COUNT - 1 }));
        const last = grid.querySelector<HTMLElement>('[data-row="999999"]');
        const previous = grid.querySelector<HTMLElement>('[data-row="999998"]');
        if (!last || !previous) throw new Error("Missing final rows");
        expect(last.getBoundingClientRect().bottom).toBeCloseTo(grid.getBoundingClientRect().bottom, 1);
        expect(last.getBoundingClientRect().top - previous.getBoundingClientRect().bottom).toBe(8);
        expect(grid.querySelectorAll("[data-row]").length).toBeLessThan(20);
    });

    for (const rowHeight of [24, 32, 40, 48, 52]) {
        it(`keeps the last ${rowHeight}px row visible and wheel movement continuous`, async () => {
            const { grid, gridRef } = await mountGrid(rowHeight);
            flushSync(() => gridRef.current?.scrollToCell({ rowIndex: COUNT - 1 }));
            const last = grid.querySelector<HTMLElement>('[data-row="999999"]');
            if (!last) throw new Error("Last row was not rendered");
            const bounds = grid.getBoundingClientRect();
            expect(last.getBoundingClientRect().bottom - bounds.top).toBeCloseTo(HEIGHT, 1);
            expect(grid.scrollHeight).toBeLessThan(2_001_000);
            expect(grid.querySelectorAll("[data-row]").length).toBeLessThan(30);
            await wheel(grid, -rowHeight);
            expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(Math.floor((COUNT * rowHeight - HEIGHT) / rowHeight) - 1);
            await wheel(grid, rowHeight * 10);
            expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(Math.floor((COUNT * rowHeight - HEIGHT) / rowHeight));
            flushSync(() => gridRef.current?.scrollToCell({ rowIndex: 0 }));
            expect(grid.scrollTop).toBe(0);
            expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(0);
        });
    }

    it("preserves sticky header and footer space at the end of a million rows", async () => {
        const { grid, gridRef } = await mountGrid(40, 52, 44);
        flushSync(() => gridRef.current?.scrollToCell({ rowIndex: COUNT - 1, topOffset: 52 }));
        expect(grid.querySelector('[data-row="999999"]')?.getBoundingClientRect().bottom).toBeCloseTo(grid.getBoundingClientRect().bottom - 44, 1);
        await wheel(grid, COUNT * 40);
        const last = grid.querySelector<HTMLElement>('[data-row="999999"]');
        if (!last) throw new Error("Last row was not rendered");
        const bounds = grid.getBoundingClientRect();
        expect(last.getBoundingClientRect().bottom - bounds.top).toBeCloseTo(HEIGHT - 44, 1);
        expect(grid.querySelector(".virtual-test-header")?.getBoundingClientRect().top).toBeCloseTo(bounds.top, 1);
        await wheel(grid, -40);
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(Math.floor((COUNT * 40 + 96 - HEIGHT - 40) / 40));
    });
});

it("keeps a covered renderRows window stable across small wheel steps and reversal", async () => {
    const { grid } = await mountGrid(40, 0, 0, { count: COUNT, itemSize: 40 });
    await wheel(grid, 240);
    const mounted = () => Array.from(grid.querySelectorAll('[data-row]'), el => el.getAttribute('data-row'));
    const initial = mounted();
    await wheel(grid, 40);
    await wheel(grid, 40);
    await wheel(grid, -40);
    expect(grid.scrollTop).toBe(280);
    expect(mounted()).toEqual(initial);
    expect(grid.querySelector('[data-row="7"]')?.getBoundingClientRect().top).toBeCloseTo(grid.getBoundingClientRect().top, 1);
    await wheel(grid, -280);
    expect(grid.scrollTop).toBe(0);
    expect(mounted()[0]).toBe("0");
});

it("resumes buffered scrolling after consecutive full viewport jumps", async () => {
    const { grid, gridRef } = await mountGrid(40, 0, 0, { count: COUNT, itemSize: 40 });
    for (const delta of [800, 800, -400]) await wheel(grid, delta);
    expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(30);
    expect(grid.querySelector('[data-row="30"]')?.getBoundingClientRect().top).toBeCloseTo(grid.getBoundingClientRect().top, 1);
    await wheel(grid, 40);
    const first = grid.querySelector('[data-row]');
    await wheel(grid, 40);
    expect(grid.querySelector('[data-row]')).toBe(first);
    expect(grid.scrollTop).toBe(1280);
});
