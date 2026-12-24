import { fireEvent, render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { afterEach, beforeEach, describe, expect, it, mock, type MockFunction } from "@crab-dev/wake/test";

import Virtual, { type VirtualHandle } from "../virtual.js";
import { flushSync } from "@crab-dev/aot-dom";

const firePointerEvent = (
    target: HTMLElement,
    type: "pointerdown" | "pointermove" | "pointerup",
    init: ConstructorParameters<typeof PointerEvent>[1],
) => fireEvent(target, new PointerEvent(type, { bubbles: true, ...init }));

if (globalThis.PointerEvent == null) {
    type PointerEventPolyfillInit = {
        pointerId?: number
        bubbles?: boolean
        cancelable?: boolean
        composed?: boolean
        clientX?: number
        clientY?: number
        button?: number
        buttons?: number
        ctrlKey?: boolean
        shiftKey?: boolean
        altKey?: boolean
        metaKey?: boolean
    }

    class PointerEventPolyfill extends MouseEvent {
        pointerId: number;

        constructor(type: string, params: PointerEventPolyfillInit = {}) {
            super(type, params);
            this.pointerId = params.pointerId ?? 1;
        }
    }

    (globalThis as { PointerEvent?: typeof PointerEvent }).PointerEvent = PointerEventPolyfill as unknown as typeof PointerEvent;
}

if (globalThis.HTMLElement.prototype.setPointerCapture == null) {
    globalThis.HTMLElement.prototype.setPointerCapture = () => {};
}

if (globalThis.HTMLElement.prototype.releasePointerCapture == null) {
    globalThis.HTMLElement.prototype.releasePointerCapture = () => {};
}



describe("Virtual", () => {
    beforeEach(() => {
        mock.spyOn(globalThis, "requestAnimationFrame").implement((callback) => {
            callback(performance.now());
            return 1;
        });
    });

    afterEach(() => {
        mock.restoreAll();
    });

    const createProps = (overrides: Record<string, unknown> = {}) => ({
        gridTemplateColumns: [100, 100, 100] as number[],       // totalWidth = 300
        gridTemplateRows: [50, 50, 50, 50, 50, 50] as number[], // totalHeight = 300
        viewportWidth: 200,
        viewportHeight: 200,
        renderRows: mock.fn((_rowRange: [number, number], _columnRange: [number, number]) => (
            <div data-testid="content" />
        )),
        ...overrides,
    });

    it("should call renderRows and render returned content", async () => {
        const props = createProps();
        await render(<Virtual {...props} />);
        expect(props.renderRows).toHaveBeenCalled();
        expect(screen.getByTestId("content")).toBeTruthy();
    });

    it("applies each wheel delta once after unmount and mount", async () => {
        const gridRef = ({ current: null as VirtualHandle | null });
        const first = await render(<Virtual {...createProps()} gridRef={gridRef} />);
        const oldGrid = first.container.firstElementChild!.firstElementChild!;
        await first.unmount();
        expect(gridRef.current).toBeNull();
        const { container } = await render(<Virtual {...createProps()} gridRef={gridRef} />);
        await fireEvent(oldGrid, new WheelEvent("wheel", { deltaY: 50, cancelable: true }));
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(0);
        const grid = container.firstElementChild?.firstElementChild;
        if (!grid) throw new Error("Missing grid");
        await fireEvent(grid, new WheelEvent("wheel", { deltaY: 50, cancelable: true }));
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(1);
    });

    it("synchronizes native scroll once and ignores nested or unchanged scroll events", async () => {
        const gridRef = ({ current: null as VirtualHandle | null });
        const onScrollPositionChange = mock.fn();
        const { container } = await render(
            <Virtual {...createProps()} gridRef={gridRef} onScrollPositionChange={onScrollPositionChange} />,
        );
        const grid = container.firstElementChild?.firstElementChild as HTMLElement;
        const callsBefore = onScrollPositionChange.calls.calls.length;
        flushSync(() => {
            grid.scrollLeft = 100;
            grid.scrollTop = 75;
            grid.dispatchEvent(new Event("scroll"));
        });
        expect(gridRef.current?.getScrollCellPosition()).toEqual({ columnIndex: 1, rowIndex: 1 });
        expect(onScrollPositionChange.calls.calls.length).toBe(callsBefore + 1);
        expect(onScrollPositionChange).toHaveBeenCalledWith({ left: 100, top: 75 });
        await fireEvent(grid, new Event("scroll"));
        await fireEvent(grid.firstElementChild!, new Event("scroll", { bubbles: true }));
        expect(onScrollPositionChange.calls.calls.length).toBe(callsBefore + 1);
    });

    for (const nativeEventDelivered of [false, true]) {
        it(`merges pending wheel with native offsets exactly once (scroll event delivered: ${nativeEventDelivered})`, async () => {
            const scheduledCallbacks: Array<(timestamp: number) => void> = [];
            const requestAnimationFrameMock = globalThis.requestAnimationFrame as unknown as MockFunction;
            requestAnimationFrameMock.implement(callback => {
                scheduledCallbacks.push(callback);
                return scheduledCallbacks.length;
            });
            const gridRef = ({ current: null as VirtualHandle | null });
            const onScrollPositionChange = mock.fn();
            const { container } = await render(<Virtual {...createProps()} gridRef={gridRef} onScrollPositionChange={onScrollPositionChange} />);
            const grid = container.firstElementChild?.firstElementChild as HTMLElement;
            const callsBefore = onScrollPositionChange.calls.calls.length;
            flushSync(() => {
                grid.dispatchEvent(new WheelEvent("wheel", { deltaX: 20, deltaY: 25, cancelable: true }));
                grid.scrollLeft = 30;
                grid.scrollTop = 40;
                if (nativeEventDelivered) grid.dispatchEvent(new Event("scroll"));
                scheduledCallbacks[0]!(performance.now());
            });
            expect(scheduledCallbacks.length).toBe(1);
            expect(grid.scrollLeft).toBe(50);
            expect(grid.scrollTop).toBe(65);
            expect(onScrollPositionChange.calls.calls.length).toBe(callsBefore + 1);
            expect(onScrollPositionChange).toHaveBeenCalledWith({ left: 50, top: 65 });
            await fireEvent(grid, new Event("scroll"));
            expect(scheduledCallbacks.length).toBe(1);
            expect(onScrollPositionChange.calls.calls.length).toBe(callsBefore + 1);
        });
    }

    for (const input of ["native", "wheel"] as const) {
        for (const axis of ["left", "top"] as const) {
            it(`preserves the other pending ${input} axis during scrollTo(${axis})`, async () => {
                const scheduledCallbacks: Array<(timestamp: number) => void> = [];
                const requestAnimationFrameMock = globalThis.requestAnimationFrame as unknown as MockFunction;
                requestAnimationFrameMock.implement(callback => {
                    scheduledCallbacks.push(callback);
                    return scheduledCallbacks.length;
                });
                const gridRef = ({ current: null as VirtualHandle | null });
                const onScrollPositionChange = mock.fn();
                const { container } = await render(<Virtual {...createProps()} gridRef={gridRef} onScrollPositionChange={onScrollPositionChange} />);
                const grid = container.firstElementChild?.firstElementChild as HTMLElement;
                const callsBefore = onScrollPositionChange.calls.calls.length;
                flushSync(() => {
                    if (input === "native") {
                        grid.scrollLeft = 30;
                        grid.scrollTop = 40;
                        grid.dispatchEvent(new Event("scroll"));
                    } else {
                        grid.dispatchEvent(new WheelEvent("wheel", { deltaX: 30, deltaY: 40, cancelable: true }));
                    }
                    gridRef.current?.scrollTo(axis === "left" ? { left: 80 } : { top: 90 });
                });
                const expected = axis === "left" ? { left: 80, top: 40 } : { left: 30, top: 90 };
                expect(grid.scrollLeft).toBe(expected.left);
                expect(grid.scrollTop).toBe(expected.top);
                expect(onScrollPositionChange).toHaveBeenCalledWith(expected);
                expect(onScrollPositionChange.calls.calls.length).toBe(callsBefore + 1);
                flushSync(() => scheduledCallbacks[0]!(performance.now()));
                expect(onScrollPositionChange.calls.calls.length).toBe(callsBefore + 1);
            });
        }
    }

    it("reports logical pixel positions for scrolling, clamping and resizing", async () => {
        const gridRef = ({ current: null as VirtualHandle | null }), onScrollPositionChange = mock.fn();
        const props = createProps();
        const view = await renderComponent(Virtual, { ...props, gridRef, onScrollPositionChange });
        expect(onScrollPositionChange).toHaveBeenCalledWith({ left: 0, top: 0 });
        flushSync(() => gridRef.current?.scrollTo({ left: 30, top: 75 }));
        expect(onScrollPositionChange).toHaveBeenCalledWith({ left: 30, top: 75 });
        flushSync(() => gridRef.current?.scrollTo({ top: 1000 }));
        expect(onScrollPositionChange).toHaveBeenCalledWith({ left: 30, top: 100 });
        await view.updateProps({ ...props, gridRef, onScrollPositionChange, viewportHeight: 400 });
        expect(onScrollPositionChange).toHaveBeenCalledWith({ left: 30, top: 0 });
        const grid = view.container.firstElementChild!.firstElementChild!;
        await fireEvent(grid, new WheelEvent("wheel", { deltaX: 10, cancelable: true }));
        expect(onScrollPositionChange).toHaveBeenCalledWith({ left: 40, top: 0 });
    });

    it("reuses content within the same range and refreshes changed ranges, sizes and callbacks", async () => {
        const props = createProps({ viewportHeight: 60, viewportWidth: 160 });
        const { container, updateProps } = await renderComponent(Virtual, { ...props });
        const grid = container.firstElementChild?.firstElementChild;
        if (!grid) throw new Error("Missing grid");
        const initialCalls = props.renderRows.calls.calls.length;
        await fireEvent(grid, new WheelEvent("wheel", { deltaY: 10, deltaX: 10, cancelable: true }));
        expect(props.renderRows.calls.calls.length).toBe(initialCalls);
        expect((grid as HTMLElement).scrollTop).toBe(10);
        expect((grid as HTMLElement).scrollLeft).toBe(10);

        await fireEvent(grid, new WheelEvent("wheel", { deltaY: 45, cancelable: true }));
        expect(props.renderRows.calls.calls.length).toBe(initialCalls + 1);
        await updateProps({ ...props, gridTemplateRows: [50, 51, 50, 50, 50, 50] });
        expect(props.renderRows.calls.calls.length).toBe(initialCalls + 2);

        const nextRender = mock.fn(() => <div data-testid="updated">updated data</div>);
        await updateProps({ ...props, renderRows: nextRender });
        expect(nextRender).toHaveBeenCalledTimes(1);
        expect(screen.getByTestId("updated").textContent).toBe("updated data");
    });

    it("keeps uniform-axis scrolling logical and clamps after the count shrinks", async () => {
        const gridRef = ({ current: null as VirtualHandle | null });
        const props = createProps({ viewportHeight: 400, viewportWidth: 300 });
        const { container, updateProps } = await renderComponent(Virtual, { ...props, gridRef, gridTemplateRows: { count: 1_000_000, itemSize: 40 } });
        flushSync(() => gridRef.current?.scrollToCell({ rowIndex: 999_999 }));
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(999_990);
        const grid = container.firstElementChild?.firstElementChild;
        if (!grid) throw new Error("Missing grid");
        expect((grid as HTMLElement).scrollTop).toBeLessThan(2_000_000);
        await fireEvent(grid, new WheelEvent("wheel", { deltaY: -40, cancelable: true }));
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(999_989);
        (grid as HTMLElement).scrollTop -= 40;
        await fireEvent(grid, new WheelEvent("wheel", { deltaY: -40, cancelable: true }));
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(999_987);
        await updateProps({ ...props, gridRef, gridTemplateRows: { count: 20, itemSize: 40 } });
        expect(gridRef.current?.getScrollCellPosition().rowIndex).toBe(10);
        expect((grid as HTMLElement).scrollTop).toBe(400);
    });

    it("should render with correct viewport dimensions on outer container", async () => {
        const props = createProps();
        const { container } = await render(<Virtual {...props} />);
        const outerDiv = container.firstElementChild as HTMLDivElement;
        expect(outerDiv.style.width).toBe("200px");
        expect(outerDiv.style.height).toBe("200px");
    });

    it("should render inner grid div with viewport dimensions", async () => {
        const props = createProps();
        const { container } = await render(<Virtual {...props} />);
        const outerDiv = container.firstElementChild as HTMLDivElement;
        const gridDiv = outerDiv.firstElementChild as HTMLDivElement;
        expect(gridDiv.style.width).toBe("200px");
        expect(gridDiv.style.height).toBe("200px");
    });

    describe("CSS custom properties for padding", () => {
        it("should set top padding to 0px at initial scroll position", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            expect(outerDiv.style.getPropertyValue("--crab-rc-virtual-top-padding-height")).toBe("0px");
        });

        it("should set left padding to 0px at initial scroll position", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            expect(outerDiv.style.getPropertyValue("--crab-rc-virtual-left-padding-width")).toBe("0px");
        });

        it("should set bottom padding for rows beyond visible range", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const bottomPadding = outerDiv.style.getPropertyValue("--crab-rc-virtual-bottom-padding-height");
            expect(bottomPadding).toMatch(/^\d+px$/);
        });

        it("should set right padding for columns beyond visible range", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const rightPadding = outerDiv.style.getPropertyValue("--crab-rc-virtual-right-padding-width");
            expect(rightPadding).toMatch(/^\d+px$/);
        });

        it("leaves horizontal CSS padding untouched on a vertical jump", async () => {
            const gridRef = { current: null as VirtualHandle | null };
            const props = createProps({ gridTemplateRows: Array(20).fill(50), viewportHeight: 150 });
            const { container } = await render(<Virtual {...props} gridRef={gridRef} />);
            const outer = container.firstElementChild as HTMLDivElement;
            const setProperty = outer.style.setProperty;
            const paddings: string[] = [];
            outer.style.setProperty = (name, value, priority) => {
                if (name.startsWith("--crab-rc-virtual-")) paddings.push(name);
                setProperty.call(outer.style, name, value, priority);
            };
            try {
                flushSync(() => gridRef.current!.scrollToCell({ rowIndex: 10 }));
                expect(paddings).toEqual(["--crab-rc-virtual-top-padding-height", "--crab-rc-virtual-bottom-padding-height"]);
            } finally {
                outer.style.setProperty = setProperty;
            }
        });

        it("should update top padding after scrolling down", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps({
                gridTemplateRows: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50], // total 500
                viewportHeight: 150,
            });
            const { container } = await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 4 });
            });

            const outerDiv = container.firstElementChild as HTMLDivElement;
            const topPadding = outerDiv.style.getPropertyValue("--crab-rc-virtual-top-padding-height");
            expect(topPadding).not.toBe("0px");
        });

        it("should update left padding after scrolling right", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps({
                gridTemplateColumns: [100, 100, 100, 100, 100], // total 500
                viewportWidth: 200,
            });
            const { container } = await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ columnIndex: 2 });
            });

            const outerDiv = container.firstElementChild as HTMLDivElement;
            const leftPadding = outerDiv.style.getPropertyValue("--crab-rc-virtual-left-padding-width");
            expect(leftPadding).not.toBe("0px");
        });

        it("should set all padding to 0px when content fits viewport", async () => {
            const props = createProps({
                gridTemplateColumns: [50, 50],  // total 100 < 200
                gridTemplateRows: [30, 30],     // total 60 < 200
            });
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            expect(outerDiv.style.getPropertyValue("--crab-rc-virtual-top-padding-height")).toBe("0px");
            expect(outerDiv.style.getPropertyValue("--crab-rc-virtual-bottom-padding-height")).toBe("0px");
            expect(outerDiv.style.getPropertyValue("--crab-rc-virtual-left-padding-width")).toBe("0px");
            expect(outerDiv.style.getPropertyValue("--crab-rc-virtual-right-padding-width")).toBe("0px");
        });
    });

    describe("scrollbar visibility", () => {
        it("should render both scrollbars when content exceeds viewport in both directions", async () => {
            const props = createProps(); // totalWidth 300 > 200, totalHeight 300 > 200
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            // grid div + x-scrollbar + y-scrollbar
            expect(outerDiv.children.length).toBe(3);
        });

        it("should hide x-scrollbar when total width fits viewport", async () => {
            const props = createProps({ gridTemplateColumns: [50, 50, 50] }); // total 150 < 200
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            // grid div + y-scrollbar only
            expect(outerDiv.children.length).toBe(2);
        });

        it("should hide y-scrollbar when total height fits viewport", async () => {
            const props = createProps({ gridTemplateRows: [30, 30, 30] }); // total 90 < 200
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            // grid div + x-scrollbar only
            expect(outerDiv.children.length).toBe(2);
        });

        it("should hide both scrollbars when content fits viewport", async () => {
            const props = createProps({
                gridTemplateColumns: [50, 50, 50],  // total 150
                gridTemplateRows: [30, 30, 30],     // total 90
            });
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            // grid div only
            expect(outerDiv.children.length).toBe(1);
        });

        it("should show scrollbar when content matches exactly viewport size", async () => {
            // totalWidth = 200, viewportWidth = 200 → NOT scrollable (> is required)
            const props = createProps({
                gridTemplateColumns: [100, 100], // total 200 == viewport 200
                gridTemplateRows: [100, 100],    // total 200 == viewport 200
            });
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            expect(outerDiv.children.length).toBe(1); // no scrollbars
        });
    });

    describe("row/column range when scrollbar hidden", () => {
        it("should show all rows when y-scrollbar is not needed", async () => {
            const props = createProps({
                gridTemplateRows: [30, 30, 30], // total 90 < 200
            });
            await render(<Virtual {...props} />);
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange] = lastCall;
            expect(rowRange).toEqual([0, 2]);
        });

        it("should show all columns when x-scrollbar is not needed", async () => {
            const props = createProps({
                gridTemplateColumns: [50, 50, 50], // total 150 < 200
            });
            await render(<Virtual {...props} />);
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange).toEqual([0, 2]);
        });

        it("should show all rows and columns when neither scrollbar is needed", async () => {
            const props = createProps({
                gridTemplateColumns: [50, 50, 50],  // total 150
                gridTemplateRows: [30, 30, 30],     // total 90
            });
            await render(<Virtual {...props} />);
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange, columnRange] = lastCall;
            expect(rowRange).toEqual([0, 2]);
            expect(columnRange).toEqual([0, 2]);
        });
    });

    describe("scrollToCell", () => {
        it("should scroll to a specific row", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                // rowIndex=4 is fully outside the 200px viewport (y=200-250); triggers a minimal scroll
                gridRef.current!.scrollToCell({ rowIndex: 4 });
            });

            // rowIndex=4: toTop=200, viewport=200 → scroll minimally → scrollTop=50 → rowRange starts at row 1
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange] = lastCall;
            expect(rowRange[0]).toBeGreaterThanOrEqual(1);
        });

        it("should scroll to a specific column", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                // columnIndex=2 is fully outside the 200px viewport (x=200-300); triggers a minimal scroll
                gridRef.current!.scrollToCell({ columnIndex: 2 });
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange[0]).toBeGreaterThanOrEqual(1);
        });

        it("should scroll to row 0 when rowIndex is 0", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                // rowIndex=4 is outside the viewport, so it triggers a real scroll
                gridRef.current!.scrollToCell({ rowIndex: 4 });
            });
            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 0 });
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange] = lastCall;
            expect(rowRange[0]).toBe(0);
        });

        it("should scroll to column 0 when columnIndex is 0", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ columnIndex: 1 });
            });
            flushSync(() => {
                gridRef.current!.scrollToCell({ columnIndex: 0 });
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange[0]).toBe(0);
        });

        it("should scroll to 0 for negative rowIndex", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: -1 });
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange] = lastCall;
            expect(rowRange[0]).toBe(0);
        });

        it("should scroll to 0 for negative columnIndex", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ columnIndex: -1 });
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange[0]).toBe(0);
        });

        it("should clamp row scroll when near the end of content", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 5 }); // last row
            });

            // toTop = 50*5 = 250, 250+200=450 > 300 → scrollTop = 300-200 = 100
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange] = lastCall;
            expect(rowRange[1]).toBe(5); // last row visible
        });

        it("should clamp column scroll when near the end of content", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ columnIndex: 2 }); // last column
            });

            // toLeft = 100+100 = 200, 200+200=400 > 300 → scrollLeft = 300-200 = 100
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange[1]).toBe(2);
        });

        it("should scroll to both row and column simultaneously", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                // row 4 (y=200-250) and col 2 (x=200-300) are both outside the 200×200 viewport
                gridRef.current!.scrollToCell({ rowIndex: 4, columnIndex: 2 });
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange, columnRange] = lastCall;
            expect(rowRange[0]).toBeGreaterThanOrEqual(1);
            expect(columnRange[0]).toBeGreaterThanOrEqual(1);
        });

        it("should handle scrollToCell with only rowIndex (no column change)", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 3 });
            });

            const pos = gridRef.current!.getScrollCellPosition();
            expect(pos.columnIndex).toBe(0); // column unchanged
        });

        it("should handle scrollToCell with only columnIndex (no row change)", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ columnIndex: 1 });
            });

            const pos = gridRef.current!.getScrollCellPosition();
            expect(pos.rowIndex).toBe(0); // row unchanged
        });
    });

    describe("getScrollCellPosition", () => {
        it("should return { rowIndex: 0, columnIndex: 0 } at initial position", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            const position = gridRef.current!.getScrollCellPosition();
            expect(position).toEqual({ rowIndex: 0, columnIndex: 0 });
        });

        it("should return correct row after scrollToCell", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps();
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                // rowIndex=4 is outside the viewport, triggers scroll to scrollTop=50
                gridRef.current!.scrollToCell({ rowIndex: 4 });
            });

            // scrollTop=50 → row 0 cumulative=50, 50>50? No. row 1 cumulative=100, 100>50? Yes → rowIndex=1
            const position = gridRef.current!.getScrollCellPosition();
            expect(position.rowIndex).toBe(1);
        });

        it("should return correct column after scrollToCell", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps({
                gridTemplateColumns: [100, 100, 100, 100], // total 400
                viewportWidth: 200,
            });
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                // columnIndex=2 is outside the 200px viewport (x=200-300), triggers scroll to scrollLeft=100
                gridRef.current!.scrollToCell({ columnIndex: 2 });
            });

            // scrollLeft=100 → col 0 cumulative=100, 100>100? No. col 1 cumulative=200, 200>100? Yes → columnIndex=1
            const position = gridRef.current!.getScrollCellPosition();
            expect(position.columnIndex).toBe(1);
        });

        it("should track position after multiple scrollToCell calls", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps({
                gridTemplateRows: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50], // total 500
                viewportHeight: 150,
            });
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                // rowIndex=4 is outside the 150px viewport (y=200-250), triggers scroll to scrollTop=100 → rowIndex=2
                gridRef.current!.scrollToCell({ rowIndex: 4 });
            });
            const pos1 = gridRef.current!.getScrollCellPosition();
            expect(pos1.rowIndex).toBeGreaterThanOrEqual(2);

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 7 });
            });
            const pos2 = gridRef.current!.getScrollCellPosition();
            expect(pos2.rowIndex).toBeGreaterThan(pos1.rowIndex);
        });
    });

    describe("props forwarding", () => {
        it("should apply custom className to outer container", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} className="my-custom-class" />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            expect(outerDiv.classList.contains("my-custom-class")).toBe(true);
        });

        it("should merge custom style with viewport dimensions", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} style={{ border: "1px solid red" }} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            expect(outerDiv.style.border).toBe("1px solid red");
            expect(outerDiv.style.width).toBe("200px");
            expect(outerDiv.style.height).toBe("200px");
        });

        it("should forward data-* attributes to inner grid div", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} data-testattr="hello" />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;
            expect(gridDiv.getAttribute("data-testattr")).toBe("hello");
        });

        it("should forward aria attributes to inner grid div", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} role="grid" aria-label="data grid" />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;
            expect(gridDiv.getAttribute("role")).toBe("grid");
            expect(gridDiv.getAttribute("aria-label")).toBe("data grid");
        });
    });

    describe("wheel scroll", () => {
        it("should coalesce multiple wheel events into one render per animation frame", async () => {
            const scheduledCallbacks: Array<(timestamp: number) => void> = [];
            const requestAnimationFrameMock = (globalThis.requestAnimationFrame as unknown as MockFunction);
            requestAnimationFrameMock.implement((callback) => {
                scheduledCallbacks.push(callback);
                return scheduledCallbacks.length;
            });
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;
            const callsBefore = props.renderRows.calls.calls.length;

            flushSync(() => {
                for (let index = 0; index < 3; index += 1) {
                    gridDiv.dispatchEvent(new WheelEvent("wheel", {
                        deltaY: 10,
                        bubbles: true,
                        cancelable: true,
                    }));
                }
            });

            expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1);
            expect(props.renderRows.calls.calls.length).toBe(callsBefore);

            flushSync(() => {
                scheduledCallbacks[0]!(performance.now());
            });

            expect(props.renderRows.calls.calls.length).toBe(callsBefore + 1);
            expect(gridDiv.scrollTop).toBe(30);
        });

        it("should handle vertical wheel scroll down", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            const callCountBefore = props.renderRows.calls.calls.length;

            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 100,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            expect(props.renderRows.calls.calls.length).toBeGreaterThan(callCountBefore);
        });

        it("should handle horizontal wheel scroll with shift key", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            const callCountBefore = props.renderRows.calls.calls.length;

            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 100,
                    shiftKey: true,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            expect(props.renderRows.calls.calls.length).toBeGreaterThan(callCountBefore);
        });

        it("should clamp vertical scroll up at top boundary", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            const wheel = new WheelEvent("wheel", { deltaY: -100, bubbles: true, cancelable: true });
            await fireEvent(gridDiv, wheel);
            expect(wheel.defaultPrevented).toBe(false);

            // Scrolling up from top → stays at 0
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange] = lastCall;
            expect(rowRange[0]).toBe(0);
        });

        it("should clamp horizontal scroll left at left boundary with shift", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: -100,
                    shiftKey: true,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange[0]).toBe(0);
        });

        it("should not scroll horizontally without shift key", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 100,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            // Column range should stay at initial position (no horizontal scroll without shift)
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange[0]).toBe(0);
        });

        it("should clamp vertical scroll at bottom boundary", async () => {
            // totalHeight just barely exceeds viewport so a single wheel step overshoots
            const props = createProps({
                gridTemplateRows: [110, 110],  // totalHeight = 220, scrollable = 20
                viewportHeight: 200,
                gridTemplateColumns: [100],    // totalWidth = 100, no x-scrollbar
                viewportWidth: 200,
            });
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            const intoGrid = new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true });
            await fireEvent(gridDiv, intoGrid);
            expect(intoGrid.defaultPrevented).toBe(true);
            const intoPage = new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true });
            await fireEvent(gridDiv, intoPage);
            expect(intoPage.defaultPrevented).toBe(false);

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange] = lastCall;
            expect(rowRange[1]).toBe(1); // last row should be visible
        });

        it("should clamp horizontal scroll at right boundary with shift", async () => {
            // totalWidth just barely exceeds viewport so a single wheel step overshoots
            const props = createProps({
                gridTemplateColumns: [110, 110], // totalWidth = 220, scrollable = 20
                viewportWidth: 200,
                gridTemplateRows: [100],         // totalHeight = 100, no y-scrollbar
                viewportHeight: 200,
            });
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            flushSync(() => {
                // shift+wheel → horizontal scroll, delta=100 > 20px scrollable → clamp to right
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 100,
                    shiftKey: true,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [, columnRange] = lastCall;
            expect(columnRange[1]).toBe(1); // last column should be visible
        });

        it("should not change scroll position when deltaY is 0 (no wheel movement)", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            const callsBefore = props.renderRows.calls.calls.length;

            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 0,
                    bubbles: true,
                    cancelable: true,
                }));
            });
            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 0,
                    shiftKey: true,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            // Neither scroll direction changes — rowRange and columnRange stay at origin
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange, columnRange] = lastCall;
            expect(rowRange[0]).toBe(props.renderRows.calls.calls[callsBefore - 1][0][0]);
            expect(columnRange[0]).toBe(props.renderRows.calls.calls[callsBefore - 1][1][0]);
        });
    });

    describe("unmount cleanup", () => {
        it("should remove wheel listener without error when component is unmounted", async () => {
            const props = createProps();
            const { container, unmount } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            // Establish that wheel events work before unmount
            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 100,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            const callsBeforeUnmount = props.renderRows.calls.calls.length;

            // Unmount cleans up the wheel listener (covers the useEffect cleanup branch)
            await (async () => {
                await unmount();
            })(); flushSync();

            // After unmount, wheel events on the detached node should not cause further renders
            flushSync(() => {
                gridDiv.dispatchEvent(new WheelEvent("wheel", {
                    deltaY: 100,
                    bubbles: true,
                    cancelable: true,
                }));
            });

            expect(props.renderRows.calls.calls.length).toBe(callsBeforeUnmount);
        });
    });

    describe("scrollbar interaction", () => {
        it("should update scroll position when y-scrollbar thumb is dragged", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            // Children: gridDiv (0), x-scrollbar (1), y-scrollbar (2)
            const yScrollbarContainer = outerDiv.children[2] as HTMLDivElement;
            const yThumb = yScrollbarContainer.firstElementChild as HTMLDivElement;

            const callCountBefore = props.renderRows.calls.calls.length;

            await (async () => {
                await firePointerEvent(yThumb, "pointerdown", { button: 0, clientY: 5, pointerId: 1 });
            })(); flushSync();
            await (async () => {
                await firePointerEvent(yThumb, "pointermove", { clientY: 30, pointerId: 1 });
            })(); flushSync();

            expect(props.renderRows.calls.calls.length).toBeGreaterThan(callCountBefore);

            await (async () => {
                await firePointerEvent(yThumb, "pointerup", { pointerId: 1 });
            })(); flushSync();
        });

        it("should update scroll position when x-scrollbar thumb is dragged", async () => {
            const props = createProps();
            const { container } = await render(<Virtual {...props} />);
            const outerDiv = container.firstElementChild as HTMLDivElement;
            // Children: gridDiv (0), x-scrollbar (1), y-scrollbar (2)
            const xScrollbarContainer = outerDiv.children[1] as HTMLDivElement;
            const xThumb = xScrollbarContainer.firstElementChild as HTMLDivElement;

            const callCountBefore = props.renderRows.calls.calls.length;

            await (async () => {
                await firePointerEvent(xThumb, "pointerdown", { button: 0, clientX: 5, pointerId: 1 });
            })(); flushSync();
            await (async () => {
                await firePointerEvent(xThumb, "pointermove", { clientX: 30, pointerId: 1 });
            })(); flushSync();

            expect(props.renderRows.calls.calls.length).toBeGreaterThan(callCountBefore);

            await (async () => {
                await firePointerEvent(xThumb, "pointerup", { pointerId: 1 });
            })(); flushSync();
        });
    });

    describe("edge cases", () => {
        it("should restore the preserved scroll position after a hidden viewport becomes visible", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps({
                gridTemplateColumns: Array.from({ length: 20 }, () => 50),
                gridTemplateRows: Array.from({ length: 50 }, () => 20),
                viewportWidth: 200,
                viewportHeight: 100,
            });
            const { container, updateProps } = await renderComponent(Virtual, { ...props, gridRef });
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 30, columnIndex: 10 });
            });
            const preservedScrollTop = gridDiv.scrollTop;
            const preservedScrollLeft = gridDiv.scrollLeft;
            expect(preservedScrollTop).toBeGreaterThan(0);
            expect(preservedScrollLeft).toBeGreaterThan(0);

            await updateProps({ ...props, viewportWidth: 0, viewportHeight: 0, gridRef });

            // display:none may reset the browser-owned DOM scroll coordinates while
            // the mounted Virtual instance still preserves its logical scroll state.
            gridDiv.scrollTop = 0;
            gridDiv.scrollLeft = 0;

            await updateProps({ ...props, gridRef });

            expect(gridDiv.scrollTop).toBe(preservedScrollTop);
            expect(gridDiv.scrollLeft).toBe(preservedScrollLeft);
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            const [rowRange, columnRange] = lastCall;
            expect(rowRange[0]).toBeGreaterThan(0);
            expect(columnRange[0]).toBeGreaterThan(0);
        });

        it("should clamp preserved scroll positions when content or viewport dimensions change", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const props = createProps({
                gridTemplateColumns: Array.from({ length: 20 }, () => 50),
                gridTemplateRows: Array.from({ length: 50 }, () => 20),
                viewportWidth: 200,
                viewportHeight: 100,
            });
            const { container, updateProps } = await renderComponent(Virtual, { ...props, gridRef });
            const outerDiv = container.firstElementChild as HTMLDivElement;
            const gridDiv = outerDiv.firstElementChild as HTMLDivElement;

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 49, columnIndex: 19 });
            });

            await updateProps({ ...props, gridTemplateColumns: Array.from({ length: 6 }, () => 50), gridTemplateRows: Array.from({ length: 10 }, () => 20), gridRef });

            expect(gridDiv.scrollTop).toBe(100);
            expect(gridDiv.scrollLeft).toBe(100);
            expect(gridRef.current!.getScrollCellPosition()).toEqual({
                rowIndex: 5,
                columnIndex: 2,
            });

            await updateProps({ ...props, gridTemplateColumns: [50, 50], gridTemplateRows: [20, 20], viewportWidth: 400, viewportHeight: 300, gridRef });

            expect(gridDiv.scrollTop).toBe(0);
            expect(gridDiv.scrollLeft).toBe(0);
            const lastCall = props.renderRows.calls.calls[props.renderRows.calls.calls.length - 1];
            expect(lastCall[0]).toEqual([0, 1]);
            expect(lastCall[1]).toEqual([0, 1]);
        });

        it("should handle single cell grid", async () => {
            const props = createProps({
                gridTemplateColumns: [200],
                gridTemplateRows: [200],
            });
            const { container } = await render(<Virtual {...props} />);
            expect(container.firstElementChild).toBeTruthy();
            const [rowRange, columnRange] = props.renderRows.calls.calls[0];
            expect(rowRange).toEqual([0, 0]);
            expect(columnRange).toEqual([0, 0]);
        });

        it("should handle many rows efficiently with binary search", async () => {
            const rows = Array.from({ length: 10000 }, () => 30);
            const props = createProps({
                gridTemplateRows: rows,
                viewportHeight: 300,
            });
            const { container } = await render(<Virtual {...props} />);
            expect(container.firstElementChild).toBeTruthy();
            const [rowRange] = props.renderRows.calls.calls[0];
            expect(rowRange[1] - rowRange[0]).toBeLessThan(100);
        });

        it("should handle many columns efficiently with binary search", async () => {
            const cols = Array.from({ length: 5000 }, () => 50);
            const props = createProps({
                gridTemplateColumns: cols,
                viewportWidth: 300,
            });
            const { container } = await render(<Virtual {...props} />);
            expect(container.firstElementChild).toBeTruthy();
            const [, columnRange] = props.renderRows.calls.calls[0];
            expect(columnRange[1] - columnRange[0]).toBeLessThan(100);
        });

        it("should handle zero viewport size", async () => {
            const props = createProps({
                viewportWidth: 0,
                viewportHeight: 0,
            });
            const { container } = await render(<Virtual {...props} />);
            expect(container.firstElementChild).toBeTruthy();
        });

        it("should handle empty row/column arrays", async () => {
            const props = createProps({
                gridTemplateColumns: [],
                gridTemplateRows: [],
                viewportWidth: 200,
                viewportHeight: 200,
            });
            const { container } = await render(<Virtual {...props} />);
            expect(container.firstElementChild).toBeTruthy();
            // No scrollbars when arrays are empty (total = 0 which is not > viewport)
            const outerDiv = container.firstElementChild as HTMLDivElement;
            expect(outerDiv.children.length).toBe(1);
        });

        it("should handle grid with all same-sized items", async () => {
            const cols = Array.from({ length: 20 }, () => 40);
            const rows = Array.from({ length: 100 }, () => 25);
            const props = createProps({
                gridTemplateColumns: cols,  // total 800
                gridTemplateRows: rows,     // total 2500
                viewportWidth: 200,
                viewportHeight: 300,
            });
            await render(<Virtual {...props} />);
            const [rowRange, columnRange] = props.renderRows.calls.calls[0];
            // With uniform sizes, visible rows = ceil(300/25) = 12
            expect(rowRange[1] - rowRange[0]).toBeLessThanOrEqual(12);
            // Visible columns = ceil(200/40) = 5
            expect(columnRange[1] - columnRange[0]).toBeLessThanOrEqual(5);
        });

        it("should handle scrollToCell on a large grid", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            const rows = Array.from({ length: 10000 }, () => 30);
            const cols = Array.from({ length: 100 }, () => 80);
            const props = createProps({
                gridTemplateRows: rows,      // total 300000
                gridTemplateColumns: cols,   // total 8000
                viewportHeight: 600,
                viewportWidth: 400,
            });
            await render(<Virtual {...props} gridRef={gridRef} />);

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 5000, columnIndex: 50 });
            });

            const pos = gridRef.current!.getScrollCellPosition();
            expect(pos.rowIndex).toBeGreaterThan(0);
            expect(pos.columnIndex).toBeGreaterThan(0);
        });

        it("should not rescan stable templates during scrolling", async () => {
            const gridRef = ({ current: null as VirtualHandle | null });
            let rowReads = 0;
            let columnReads = 0;
            const trackReads = (sizes: number[], onRead: () => void) => new Proxy(sizes, {
                get(target, property, receiver) {
                    if (typeof property === "string" && Number.isInteger(Number(property))) {
                        onRead();
                    }
                    return Reflect.get(target, property, receiver);
                }
            });
            const rows = trackReads(Array.from({ length: 10000 }, () => 30), () => {
                rowReads += 1;
            });
            const columns = trackReads(Array.from({ length: 1000 }, () => 80), () => {
                columnReads += 1;
            });
            const props = createProps({
                gridTemplateRows: rows,
                gridTemplateColumns: columns,
                viewportHeight: 600,
                viewportWidth: 400,
            });
            await render(<Virtual {...props} gridRef={gridRef} />);
            const rowReadsAfterMount = rowReads;
            const columnReadsAfterMount = columnReads;

            flushSync(() => {
                gridRef.current!.scrollToCell({ rowIndex: 5000, columnIndex: 500 });
            });
            gridRef.current!.getScrollCellPosition();

            expect(rowReads - rowReadsAfterMount).toBeLessThan(10);
            expect(columnReads - columnReadsAfterMount).toBeLessThan(10);
        });
    });
});
