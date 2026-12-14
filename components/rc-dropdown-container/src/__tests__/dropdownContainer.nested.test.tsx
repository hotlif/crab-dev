import { useLayoutEffect, useRef } from '@crab-dev/aot-dom';
import { describe, expect, it, beforeAll, mock } from "@crab-dev/wake/test";
import { render, fireEvent, screen } from "@crab-dev/wake/test/dom";
// Real DOM positioning and independent portal roots exercise branch membership.
let DropdownContainer: (typeof import("../index.js"))["default"];
let useDropdownContext: (typeof import("../index.js"))["useDropdownContext"];
beforeAll(async () => {
    const indexModule = await mock.import<typeof import("../index.js")>("../index.js");
    DropdownContainer = indexModule.default;
    useDropdownContext = indexModule.useDropdownContext;
});
beforeAll(() => {
    // 快速 DOM 环境可缺少 ResizeObserver。
    (globalThis as Record<string, unknown>).ResizeObserver ??= class {
        observe() { }
        unobserve() { }
        disconnect() { }
    };
});
/** 模拟真实消费方(SelectInput / ColorPickerInput)点击触发器时直接 dispatch 打开。 */
const OpenButton = ({ testId }: {
    testId: string;
}) => {
    const { dispatch } = useDropdownContext();
    return (<button data-testid={testId} onClick={() => dispatch({ type: "setOpen", payload: true })}>
            open
    </button>);
};
const NestedScenario = () => (<DropdownContainer overlay={<div data-testid="outer-panel">
    <DropdownContainer overlay={<button data-testid="inner-option">pick</button>}>
        <OpenButton testId="inner-trigger"/>
    </DropdownContainer>
</div>}>
    <OpenButton testId="outer-trigger"/>
</DropdownContainer>);
describe("DropdownContainer nested usage (real @floating-ui/dom)", () => {
    it("does not close the outer dropdown when interacting inside a nested dropdown's own floating panel", async () => {
        await render(<NestedScenario />);
        await fireEvent.click(screen.getByTestId("outer-trigger"));
        expect(screen.getByTestId("outer-panel")).toBeTruthy();
        await fireEvent.click(screen.getByTestId("inner-trigger"));
        expect(screen.getByTestId("inner-option")).toBeTruthy();
        // 点击嵌套下拉自身浮层内的选项:即便该浮层因独立 Portal 而在 DOM 上
        // 只是 outer-panel 的兄弟节点,也不应被外层的 outside-press 判定为"点击外部"。
        await fireEvent(screen.getByTestId("inner-option"), new PointerEvent("pointerdown", { bubbles: true }));
        expect(screen.getByTestId("outer-panel")).toBeTruthy();
        expect(screen.getByTestId("inner-option")).toBeTruthy();
    });
    it("still closes on a genuine outside pointerdown", async () => {
        await render(<NestedScenario />);
        await fireEvent.click(screen.getByTestId("outer-trigger"));
        expect(screen.getByTestId("outer-panel")).toBeTruthy();
        await fireEvent(document.body, new PointerEvent("pointerdown", { bubbles: true }));
        expect(screen.queryByTestId("outer-panel")).toBeNull();
    });
});

function FocusTrigger() {
    const { dispatch, refs } = useDropdownContext<HTMLButtonElement>();
    return <button ref={refs.setReference} data-testid="focus-trigger" onClick={() => dispatch({ type: 'setOpen', payload: true })}>Open autofocus panel</button>;
}
function AutofocusPanel() {
    const ref = useRef<HTMLButtonElement>(null);
    useLayoutEffect(() => { ref.current?.focus(); }, []);
    return <button ref={ref} data-testid="autofocus-option">First option</button>;
}
describe('Dropdown autofocus restoration', () => {
    it('returns Escape focus to its reference even after panel layout autofocus', async () => {
        await render(<DropdownContainer overlay={<AutofocusPanel />}><FocusTrigger /></DropdownContainer>);
        const trigger = screen.getByTestId('focus-trigger');
        trigger.focus();
        await fireEvent.click(trigger); await new Promise(resolve => setTimeout(resolve, 20));
        expect(document.activeElement).toBe(screen.getByTestId('autofocus-option'));
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); await new Promise(resolve => setTimeout(resolve, 20));
        expect(screen.queryByTestId('autofocus-option')).toBeNull();
        expect(document.activeElement).toBe(trigger);
    });
});
