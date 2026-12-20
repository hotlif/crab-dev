import { afterEach, beforeEach, describe, expect, it, mock } from "@crab-dev/wake/test";
import { render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import AutoSizer from "../auto-sizer.js";
import type { Size } from "../types.js";
import { flushSync } from "@crab-dev/aot-dom";

type ResizeObserverCb = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void;
// 注入可控的 ResizeObserver，避免依赖真实布局
const nativeObserver = globalThis.ResizeObserver;
let resizeCallback: ResizeObserverCb;
const mockObserve = mock.fn();
const mockDisconnect = mock.fn();
beforeEach(() => {
    mockObserve.clear();
    mockDisconnect.clear();
    (globalThis as typeof globalThis & {
        ResizeObserver: unknown;
    }).ResizeObserver =
        class {
            constructor(callback: ResizeObserverCb) {
                resizeCallback = callback;
            }
            observe = mockObserve;
            disconnect = mockDisconnect;
            unobserve = mock.fn();
        };
});
afterEach(() => {
    if (nativeObserver) globalThis.ResizeObserver = nativeObserver;
    else Reflect.deleteProperty(globalThis, "ResizeObserver");
});
/** 触发 ResizeObserver 回调，模拟容器尺寸变化 */
const triggerResize = async (width: number, height: number) => {
    resizeCallback([{ contentRect: { width, height } } as ResizeObserverEntry], {} as ResizeObserver);
    flushSync();
};
describe("AutoSizer", () => {
    it("以 defaultWidth / defaultHeight 作为初始尺寸渲染", async () => {
        await render(<AutoSizer defaultWidth={100} defaultHeight={200}>
            {({ width, height }) => (<div data-testid="child">{`${width}x${height}`}</div>)}
        </AutoSizer>);
        expect(screen.getByTestId("child").textContent).toBe("100x200");
    });
    it("ResizeObserver 触发后更新子渲染函数收到的尺寸", async () => {
        const sizes: Size[] = [];
        await render(<AutoSizer>
            {(size) => {
                sizes.push(size);
                return <div />;
            }}
        </AutoSizer>);
        await triggerResize(800, 600);
        expect(sizes[sizes.length - 1]).toEqual({ width: 800, height: 600 });
    });
    it("尺寸未变化时不重复执行子渲染函数", async () => {
        const renderCount = { current: 0 };
        await render(<AutoSizer>
            {() => {
                renderCount.current += 1;
                return <div />;
            }}
        </AutoSizer>);
        await triggerResize(800, 600);
        const afterFirst = renderCount.current;
        await triggerResize(800, 600); // 相同尺寸，不应触发 setSize
        expect(renderCount.current).toBe(afterFirst);
    });
    it("尺寸未变化时不触发 onResize 回调", async () => {
        const onResize = mock.fn<(size: Size) => void>();
        await render(<AutoSizer onResize={onResize}>
            {() => <div />}
        </AutoSizer>);
        await triggerResize(800, 600);
        await triggerResize(800, 600); // same size again
        expect(onResize).toHaveBeenCalledTimes(1);
    });
    it("onResize 回调在尺寸变化时被调用", async () => {
        const onResize = mock.fn<(size: Size) => void>();
        await render(<AutoSizer onResize={onResize}>
            {() => <div />}
        </AutoSizer>);
        await triggerResize(500, 300);
        expect(onResize).toHaveBeenCalledTimes(1);
        expect(onResize).toHaveBeenCalledWith({ width: 500, height: 300 });
    });
    it("disableHeight 时高度固定为 defaultHeight", async () => {
        const sizes: Size[] = [];
        await render(<AutoSizer defaultHeight={400} disableHeight>
            {(size) => {
                sizes.push(size);
                return <div />;
            }}
        </AutoSizer>);
        await triggerResize(800, 600);
        expect(sizes[sizes.length - 1]).toEqual({ width: 800, height: 400 });
    });
    it("disableWidth 时宽度固定为 defaultWidth", async () => {
        const sizes: Size[] = [];
        await render(<AutoSizer defaultWidth={320} disableWidth>
            {(size) => {
                sizes.push(size);
                return <div />;
            }}
        </AutoSizer>);
        await triggerResize(800, 600);
        expect(sizes[sizes.length - 1]).toEqual({ width: 320, height: 600 });
    });
    it("隐藏、重复测量和再次显示时只提交变化后的整数尺寸", async () => {
        const sizes: Size[] = [];
        const renders: Size[] = [];
        const view = await render(<AutoSizer onResize={size => sizes.push(size)}>
            {size => {
                renders.push(size);
                return <output>{size.width}x{size.height}</output>;
            }}
        </AutoSizer>);
        await triggerResize(420.49, 160.5);
        await triggerResize(420.1, 161.2);
        expect(view.container.textContent).toBe("420x161");
        await triggerResize(0, 0);
        await triggerResize(0, 0);
        expect(view.container.textContent).toBe("0x0");
        await triggerResize(311.5, 190.25);
        expect(view.container.textContent).toBe("312x190");
        expect(sizes).toEqual([
            { width: 420, height: 161 },
            { width: 0, height: 0 },
            { width: 312, height: 190 },
        ]);
        expect(renders).toEqual([{ width: 0, height: 0 }, ...sizes]);
    });
    it("仅禁用轴发生变化时不重复渲染，后续事件调用最新回调", async () => {
        const previous = mock.fn<(size: Size) => void>();
        const current = mock.fn<(size: Size) => void>();
        function Fixture({ onResize }: { onResize: (size: Size) => void }) {
            return <AutoSizer disableHeight defaultHeight={90} onResize={onResize}>
                {({ width, height }) => <output>{width}x{height}</output>}
            </AutoSizer>;
        }
        const view = await renderComponent(Fixture, { onResize: previous });
        const container = view.container.firstElementChild;
        await triggerResize(240, 150);
        await view.updateProps({ onResize: current });
        const child = view.container.querySelector("output");
        await triggerResize(240, 400);
        expect(view.container.querySelector("output")).toBe(child);
        expect(current).toHaveBeenCalledTimes(0);
        await triggerResize(230, 400);
        expect(previous).toHaveBeenCalledTimes(1);
        expect(current).toHaveBeenCalledTimes(1);
        expect(current).toHaveBeenCalledWith({ width: 230, height: 90 });
        expect(view.container.textContent).toBe("230x90");
        expect(mockObserve).toHaveBeenCalledTimes(1);
        expect(mockObserve).toHaveBeenCalledWith(container);
        expect(mockDisconnect).toHaveBeenCalledTimes(0);
        await view.unmount();
        expect(mockDisconnect).toHaveBeenCalledTimes(1);
    });
    it("缺少 ResizeObserver 时保留默认尺寸且不伪造测量", async () => {
        Reflect.deleteProperty(globalThis, "ResizeObserver");
        const onResize = mock.fn<(size: Size) => void>();
        const view = await render(<AutoSizer defaultWidth={128} defaultHeight={96} onResize={onResize}>
            {({ width, height }) => <output>{width}x{height}</output>}
        </AutoSizer>);
        expect(view.container.textContent).toBe("128x96");
        expect(onResize).toHaveBeenCalledTimes(0);
        await view.unmount();
    });
    for (const scenario of ["首次测量前", "缺少 ResizeObserver"]) {
        it(`${scenario}，重新启用测量时沿用最新默认尺寸`, async () => {
            if (scenario === "缺少 ResizeObserver") Reflect.deleteProperty(globalThis, "ResizeObserver");
            const notifications: Size[] = [];
            function Fixture({ fixed, height }: { fixed: boolean; height: number }) {
                return <AutoSizer
                    defaultWidth={128}
                    defaultHeight={height}
                    disableHeight={fixed}
                    onResize={size => notifications.push(size)}
                >
                    {({ width, height }) => <output>{width}x{height}</output>}
                </AutoSizer>;
            }
            const view = await renderComponent(Fixture, { fixed: true, height: 90 });
            await view.updateProps({ fixed: true, height: 96 });
            expect(view.container.textContent).toBe("128x96");
            await view.updateProps({ fixed: false, height: 96 });
            expect(view.container.textContent).toBe("128x96");
            expect(notifications).toEqual([{ width: 128, height: 96 }]);
            await view.unmount();
        });
    }
    it("容器尺寸不变时切换测量轴，禁用轴立即使用默认值", async () => {
        function Fixture({ disableWidth }: { disableWidth: boolean }) {
            return <AutoSizer defaultWidth={100} disableWidth={disableWidth}>
                {({ width, height }) => <output>{width}x{height}</output>}
            </AutoSizer>;
        }
        const view = await renderComponent(Fixture, { disableWidth: false });
        await triggerResize(420, 160);
        expect(view.container.textContent).toBe("420x160");
        await view.updateProps({ disableWidth: true });
        expect(view.container.textContent).toBe("100x160");
        await view.updateProps({ disableWidth: false });
        expect(view.container.textContent).toBe("420x160");
    });
    it("禁用两轴期间继续记住真实尺寸，启用时立即恢复最新值", async () => {
        const notifications: Size[] = [];
        function Fixture({ fixed, defaultHeight }: { fixed: boolean; defaultHeight: number }) {
            return <AutoSizer
                defaultWidth={128}
                defaultHeight={defaultHeight}
                disableWidth={fixed}
                disableHeight={fixed}
                onResize={size => notifications.push(size)}
            >
                {({ width, height }) => <output>{width}x{height}</output>}
            </AutoSizer>;
        }
        const view = await renderComponent(Fixture, { fixed: true, defaultHeight: 90 });
        await triggerResize(480, 260);
        await triggerResize(0, 0);
        expect(notifications).toEqual([]);
        await view.updateProps({ fixed: true, defaultHeight: 96 });
        expect(view.container.textContent).toBe("128x96");
        await view.updateProps({ fixed: false, defaultHeight: 96 });
        expect(view.container.textContent).toBe("0x0");
        await triggerResize(331.5, 170);
        await view.updateProps({ fixed: false, defaultHeight: 100 });
        expect(view.container.textContent).toBe("332x170");
        expect(notifications).toEqual([
            { width: 128, height: 96 },
            { width: 0, height: 0 },
            { width: 332, height: 170 },
        ]);
        expect(mockObserve).toHaveBeenCalledTimes(1);
    });
    it("卸载后已排队的测量结果不再通知原来的使用方", async () => {
        const onResize = mock.fn<(size: Size) => void>();
        const view = await render(<AutoSizer onResize={onResize}>
            {size => <output>{size.width}</output>}
        </AutoSizer>);
        await triggerResize(100, 40);
        await view.unmount();
        await triggerResize(200, 80);
        expect(onResize).toHaveBeenCalledTimes(1);
        expect(onResize).toHaveBeenCalledWith({ width: 100, height: 40 });
    });
    it("卸载时断开 ResizeObserver", async () => {
        const { unmount } = await render(<AutoSizer>
            {() => <div />}
        </AutoSizer>);
        await unmount();
        expect(mockDisconnect).toHaveBeenCalledTimes(1);
    });
    it("挂载时调用 observer.observe", async () => {
        await render(<AutoSizer>
            {() => <div />}
        </AutoSizer>);
        expect(mockObserve).toHaveBeenCalledTimes(1);
    });
    it("传入 className 附加到容器元素", async () => {
        const { container } = await render(<AutoSizer className="my-sizer">
            {() => <div />}
        </AutoSizer>);
        expect(container.firstElementChild?.classList.contains("my-sizer")).toBe(true);
    });
    it("尺寸值四舍五入为整数", async () => {
        const sizes: Size[] = [];
        await render(<AutoSizer>
            {(size) => {
                sizes.push(size);
                return <div />;
            }}
        </AutoSizer>);
        await triggerResize(799.7, 600.3);
        expect(sizes[sizes.length - 1]).toEqual({ width: 800, height: 600 });
    });
});
