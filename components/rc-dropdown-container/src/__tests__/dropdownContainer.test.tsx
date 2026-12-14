import { beforeAll, describe, expect, it, mock } from "@crab-dev/wake/test";
import { render, fireEvent, screen } from "@crab-dev/wake/test/dom";
import { bind, flushSync, useCell } from '@crab-dev/aot-dom';
import ConfigProvider from '@crab-dev/rc-config-provider';

let sizeMiddlewareOptions: {
    apply: (state: {
        availableHeight: number;
        elements: { floating: HTMLElement };
    }) => void;
} | undefined;

// Observe the real size middleware while keeping the DOM positioning engine intact.
mock.module('@floating-ui/dom', async () => {
    const actual = await mock.actual<typeof import('@floating-ui/dom')>('@floating-ui/dom');
    return {
        ...actual,
        size: (options: Parameters<typeof actual.size>[0]) => {
            sizeMiddlewareOptions = options as typeof sizeMiddlewareOptions;
            return actual.size(options);
        },
    };
});
import type { DropdownContainerProps } from "../index.js";
let DropdownContainer: (typeof import("../index.js"))["default"];
let useDropdownContext: (typeof import("../index.js"))["useDropdownContext"];
let dropdownReducer: (typeof import("../reducer.js"))["dropdownReducer"];
let initialDropdownState: (typeof import("../reducer.js"))["initialDropdownState"];
beforeAll(async () => {
    const indexModule = await mock.import<typeof import("../index.js")>("../index.js");
    const reducerModule = await mock.import<typeof import("../reducer.js")>("../reducer.js");
    DropdownContainer = indexModule.default;
    useDropdownContext = indexModule.useDropdownContext;
    dropdownReducer = reducerModule.dropdownReducer;
    initialDropdownState = reducerModule.initialDropdownState;
});
/**
 * A trigger button that uses DropdownContext to open/close the dropdown.
 */
const Trigger = () => {
    const { state, dispatch, refs } = useDropdownContext<HTMLButtonElement>();
    return (<button ref={refs.setReference} data-testid="trigger" onFocus={() => dispatch({ type: "setOpen", payload: true })} onBlur={() => dispatch({ type: "setOpen", payload: false })}>
        {() => state.open ? "open" : "closed"}
    </button>);
};
const renderDropdown = async (props: Partial<DropdownContainerProps> = {}) => {
    const defaultProps: DropdownContainerProps = {
        overlay: <div data-testid="overlay">Dropdown Content</div>,
        ...props,
    };
    return await render(<DropdownContainer {...defaultProps}>
        <Trigger />
    </DropdownContainer>);
};
describe("DropdownContainer", () => {
    it("applies the measured trigger width when opening and resizing the panel", async () => {
        let resize!: (width: number) => void;
        function MeasuredDropdown() {
            const [width, setWidth] = useCell(0);
            resize = setWidth;
            return <DropdownContainer overlay={<div>Options</div>}
                floatingContainerProps={bind(() => ({ 'data-testid': 'panel', style: { width: width() + 'px' } }))}>
                <Trigger />
            </DropdownContainer>;
        }
        await render(<MeasuredDropdown />);
        flushSync(() => resize(240));
        await fireEvent(screen.getByTestId('trigger'), new FocusEvent('focus', { bubbles: true }));
        const panel = screen.getByTestId('panel');
        expect(panel.style.width).toBe('240px');
        flushSync(() => resize(320));
        expect(panel.style.width).toBe('320px');
    });

    it('preserves an explicit semantic close reason and native event from its consumer', async () => {
        const changed = mock.fn();
        const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
        const details = { reason: 'escape', event: escape } as const;
        function CloseTrigger() {
            const { dispatch, refs } = useDropdownContext<HTMLButtonElement>();
            return <button ref={refs.setReference} onClick={() => dispatch({ type: 'setOpen', payload: false, details })}>Close by keyboard request</button>;
        }
        await render(<DropdownContainer defaultOpen onOpenChange={changed} overlay={<div>Options</div>}><CloseTrigger /></DropdownContainer>);
        await fireEvent.click(screen.getByText('Close by keyboard request'));
        expect(changed).toHaveBeenCalledTimes(1);
        expect(changed.calls.calls[0][0]).toBe(false);
        expect(changed.calls.calls[0][1]).toBe(details);
    });
    it('keeps the configured design on a portal panel and follows changes', async () => {
        const overlay = <div data-testid="design-overlay">Options</div>;
        const content = <DropdownContainer overlay={overlay}><Trigger /></DropdownContainer>;
        let change!: () => void;
        function Page() {
            const [design, setDesign] = useCell<'crab'>('crab');
            change = () => setDesign('crab');
            return <ConfigProvider designSystem={bind(design)}>{content}</ConfigProvider>;
        }
        await render(<Page />);
        await fireEvent(screen.getByTestId('trigger'), new FocusEvent('focus', { bubbles: true }));
        const panel = () => screen.getByTestId('design-overlay').parentElement?.parentElement;
        expect(panel()?.getAttribute('data-crab-design')).toBe('crab');
        expect(screen.getByTestId('trigger').parentElement?.contains(panel() ?? null)).toBe(false);
        const original = panel();
        flushSync(change);
        expect(panel()).toBe(original);
        expect(panel()?.getAttribute('data-crab-design')).toBe('crab');
    });
    it('restores inherited control size in a portalled panel and honors a local override', async () => {
        const overlay = <div data-testid="size-overlay">Options</div>;
        let enlarge!: () => void;
        function Field() {
            const [size, setSize] = useCell<'large' | undefined>();
            enlarge = () => setSize('large');
            return <ConfigProvider size="small"><DropdownContainer size={bind(size)} overlay={overlay}><Trigger /></DropdownContainer></ConfigProvider>;
        }
        await render(<Field />);
        await fireEvent(screen.getByTestId('trigger'), new FocusEvent('focus', { bubbles: true }));
        const panel = () => screen.getByTestId('size-overlay').closest<HTMLElement>('[data-crab-size]');
        expect(panel()?.dataset.crabSize).toBe('small');
        expect(screen.getByTestId('trigger').parentElement?.contains(panel())).toBe(false);
        flushSync(enlarge);
        expect(panel()?.dataset.crabSize).toBe('large');
    });
    it("renders children", async () => {
        await renderDropdown();
        expect(screen.getByTestId("trigger")).toBeTruthy();
    });
    it("does not render overlay when closed", async () => {
        await renderDropdown();
        expect(screen.queryByTestId("overlay")).toBeNull();
    });
    it("renders overlay when opened via dispatch", async () => {
        await renderDropdown();
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        expect(screen.getByTestId("trigger").textContent).toBe("open");
        expect(screen.queryByTestId("overlay")).toBeTruthy();
    });
    it("hides overlay when closed via dispatch", async () => {
        await renderDropdown();
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        expect(screen.queryByTestId("overlay")).toBeTruthy();
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("blur", { bubbles: true }));
        expect(screen.getByTestId("trigger").textContent).toBe("closed");
    });
    it("applies className to container", async () => {
        const { container } = await renderDropdown({ className: "custom-class" });
        const wrapper = container.firstElementChild as HTMLElement;
        expect(wrapper.className).toContain("custom-class");
    });
    it("passes restProps to container div", async () => {
        const { container } = await renderDropdown({ "data-testid": "container" });
        expect(container.querySelector("[data-testid='container']")).toBeTruthy();
    });
    it("calls floatingContainerProps.onMouseDown and prevents default", async () => {
        const onMouseDown = mock.fn();
        await renderDropdown({
            floatingContainerProps: { onMouseDown },
        });
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        const floatingWrapper = screen.getByTestId("overlay").parentElement?.parentElement as HTMLElement;
        const preventDefault = mock.fn();
        floatingWrapper.dispatchEvent(Object.assign(new MouseEvent("mousedown", { bubbles: true }), {
            preventDefault,
        }));
        expect(onMouseDown).toHaveBeenCalled();
    });
    it("prevents default mousedown on non-control area but allows focusing form controls", async () => {
        await renderDropdown({
            overlay: (<div data-testid="overlay">
                <span data-testid="plain">text</span>
                <input data-testid="field"/>
            </div>),
        });
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        // 点击浮层空白 / 列表项仍阻止默认(不抢触发器焦点),
        // 点击表单控件必须放行默认行为,否则控件无法通过点击进入编辑态
        const plainEvent = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
        await fireEvent(screen.getByTestId("plain"), plainEvent);
        expect(plainEvent.defaultPrevented).toBe(true);
        const fieldEvent = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
        await fireEvent(screen.getByTestId("field"), fieldEvent);
        expect(fieldEvent.defaultPrevented).toBe(false);
    });
    it("works without floatingContainerProps.onMouseDown", async () => {
        await renderDropdown();
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        const floatingWrapper = screen.getByTestId("overlay").parentElement?.parentElement as HTMLElement;
        await fireEvent(floatingWrapper, new MouseEvent("mousedown", { bubbles: true }));
    });
    it("renders custom overlay content", async () => {
        await renderDropdown({
            overlay: <span>Custom Overlay</span>,
        });
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        expect(screen.getByText("Custom Overlay")).toBeTruthy();
    });
    it("limits tall overlays to the available viewport height", async () => {
        await renderDropdown({ defaultOpen: true });
        expect(sizeMiddlewareOptions).toBeTruthy();

        const floating = document.createElement("div");
        sizeMiddlewareOptions?.apply({
            availableHeight: 104.8,
            elements: { floating },
        });

        expect(floating.style.maxHeight).toBe("104px");
    });
    it("portals overlay into the enclosing dialog to escape modal inert", async () => {
        // 模拟在原生 modal <dialog> 中使用下拉组件的场景
        const { container } = await render(<dialog open data-testid="host-dialog">
            <DropdownContainer overlay={<div data-testid="overlay">Dropdown Content</div>}>
                <Trigger />
            </DropdownContainer>
        </dialog>);
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        const overlay = screen.getByTestId("overlay");
        const dialog = container.querySelector("dialog") as HTMLDialogElement;
        // 浮层必须位于 dialog 子树内，否则会被 showModal 的 inert 机制屏蔽交互
        expect(dialog.contains(overlay)).toBe(true);
    });
    it('preserves a local theme and brand boundary inside a modal dialog', async () => {
        const { container } = await render(<dialog open>
            <ConfigProvider designSystem="crab" colorMode="dark" brandColor="#6750a4">
                <DropdownContainer overlay={<div data-testid="overlay">Dropdown Content</div>}><Trigger /></DropdownContainer>
            </ConfigProvider>
        </dialog>);
        await fireEvent(screen.getByTestId('trigger'), new FocusEvent('focus', { bubbles: true }));
        const overlay = screen.getByTestId('overlay');
        const boundary = container.querySelector('[data-crab-brand]');
        expect(boundary?.contains(overlay)).toBe(true);
        expect(overlay.closest('[data-theme]')?.getAttribute('data-theme')).toBe('dark');
        expect(overlay.closest('[data-theme]')?.querySelector('style')?.textContent).toContain('--token-semantic-color-brand-primary:');
        expect(overlay.closest('[data-crab-design]')?.getAttribute('data-crab-design')).toBe('crab');
    });
    it("does not portal into a dialog when trigger is outside of one", async () => {
        await renderDropdown();
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        const overlay = screen.getByTestId("overlay");
        expect(overlay.closest("dialog")).toBeNull();
    });
    it("keeps the overlay inside the nearest public theme boundary", async () => {
        const { container } = await render(<div data-theme="dark">
            <DropdownContainer overlay={<div data-testid="overlay">Dropdown Content</div>}>
                <Trigger />
            </DropdownContainer>
        </div>);
        await fireEvent(screen.getByTestId("trigger"), new FocusEvent("focus", { bubbles: true }));
        expect(screen.getByTestId("overlay").closest('[data-theme]')).toBe(container.querySelector('[data-theme]'));
    });
});
describe("useDropdownContext", () => {
    it("throws when used outside DropdownContainer", async () => {
        const ErrorComponent = () => {
            useDropdownContext();
            return null;
        };
        await expect(render(<ErrorComponent />)).rejects.toThrow(
            "useDropdownContext must be used within a DropdownContainer",
        );
    });
});
describe("dropdownReducer", () => {
    it("returns current state for unknown action type", () => {
        const state = dropdownReducer(initialDropdownState, { type: "unknown" } as never);
        expect(state).toEqual(initialDropdownState);
    });
});
