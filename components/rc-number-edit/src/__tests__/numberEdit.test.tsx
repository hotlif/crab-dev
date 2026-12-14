import { beforeAll, describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { flushSync } from "@crab-dev/aot-dom";
import NumberEdit from "../numberEdit.js";

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() { }
        unobserve() { }
        disconnect() { }
    };
});
const getInput = () => screen.getByRole("spinbutton") as HTMLInputElement;
const changeInputValue = async (input: HTMLInputElement, value: string) => {
    input.value = value;
    await fireEvent.input(input);
};
const stepUp = () => document.querySelector('button[aria-label="增加"]') as HTMLButtonElement;
const stepDown = () => document.querySelector('button[aria-label="减少"]') as HTMLButtonElement;
describe("NumberEdit", () => {
    describe("基础渲染与无障碍", () => {
        it("以 spinbutton 语义渲染并带 aria 范围", async () => {
            await render(<NumberEdit value={5} min={0} max={10}/>);
            const input = getInput();
            expect(input.getAttribute("role")).toBe("spinbutton");
            expect(input.getAttribute("aria-valuenow")).toBe("5");
            expect(input.getAttribute("aria-valuemin")).toBe("0");
            expect(input.getAttribute("aria-valuemax")).toBe("10");
            expect(input.getAttribute("inputmode")).toBe("decimal");
        });
        it("默认显示步进按钮，controls={false} 时隐藏", async () => {
            const view = await renderComponent(NumberEdit, { value: 1 });
            const input = getInput();
            expect(stepUp()).toBeTruthy();
            expect(stepDown()).toBeTruthy();
            await view.updateProps({ value: 1, controls: false, suffix: "%" });
            expect(getInput()).toBe(input);
            expect(screen.getByText("%")).toBeTruthy();
            expect(stepUp()).toBeNull();
        });
        it("步进按钮可聚焦并与数字字段建立关联", async () => {
            await render(<NumberEdit id="quantity" value={1}/>);
            expect(stepUp().tabIndex).toBe(0);
            expect(stepDown().tabIndex).toBe(0);
            expect(stepUp().getAttribute("aria-controls")).toBe("quantity");
            expect(stepDown().getAttribute("aria-controls")).toBe("quantity");
        });
    });
    describe("失焦态显示", () => {
        it("普通十进制原样显示", async () => {
            await render(<NumberEdit value={1234.5}/>);
            expect(getInput().value).toBe("1234.5");
        });
        it("开启千分位后分组显示", async () => {
            await render(<NumberEdit value={1234567} thousandSeparator/>);
            expect(getInput().value).toBe("1,234,567");
        });
        it("超阈值数值以上标科学计数法覆盖显示", async () => {
            await render(<NumberEdit value={1.23e21}/>);
            const sup = document.querySelector("sup");
            expect(sup).toBeTruthy();
            expect(sup?.textContent).toBe("21");
            expect(getInput().getAttribute("aria-valuetext")).toContain("10 的 21 次方");
        });
    });
    describe("聚焦编辑态", () => {
        it("聚焦后去千分位便于编辑", async () => {
            await render(<NumberEdit value={1234567} thousandSeparator/>);
            const input = getInput();
            expect(input.value).toBe("1,234,567");
            flushSync(() => input.focus());
            expect(input.value).toBe("1234567");
        });
        it("科学计数法态聚焦后展开为可编辑 e 记法并撤下覆盖层", async () => {
            await render(<NumberEdit value={1.23e21}/>);
            expect(document.querySelector("sup")).toBeTruthy();
            flushSync(() => getInput().focus());
            expect(document.querySelector("sup")).toBeNull();
            expect(getInput().value).toBe("1.23e+21");
        });
        it("失焦时将超界值钳制到范围（非受控）", async () => {
            const onChange = mock.fn();
            await render(<NumberEdit defaultValue={0} max={100} onValueChange={onChange}/>);
            const input = getInput();
            flushSync(() => input.focus());
            await changeInputValue(input, "999");
            flushSync(() => input.blur());
            expect(onChange).toHaveBeenCalledWith(100, expect.objectContaining({ reason: 'blur' }));
            expect(getInput().value).toBe("100");
        });
        it("输入法合成期间不步进，不确认中文草稿，原生输入与提交通知分开", async () => {
            const changed = mock.fn();
            const confirmed = mock.fn();
            const inputEvents: string[] = [];
            const changeEvents: string[] = [];
            await render(<NumberEdit defaultValue={8} onValueChange={changed} onValueCommit={confirmed}
                onInput={event => inputEvents.push(event.currentTarget.value)}
                onChange={event => changeEvents.push(event.currentTarget.value)} />);
            const input = getInput();
            flushSync(() => input.focus());
            await fireEvent(input, new Event("compositionstart", { bubbles: true }));
            await changeInputValue(input, "八");
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "ArrowUp", isComposing: true });
            await fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
            expect(input.value).toBe("八");
            expect(changed).not.toHaveBeenCalled();
            expect(confirmed).not.toHaveBeenCalled();
            expect(changeEvents).toEqual([]);
            await fireEvent(input, new Event("compositionend", { bubbles: true }));
            await changeInputValue(input, "88");
            await fireEvent.change(input);
            expect(inputEvents).toEqual(["八", "88"]);
            expect(changeEvents).toEqual(["88"]);
            flushSync(() => input.blur());
            expect(changed).toHaveBeenCalledTimes(1);
            expect(confirmed).toHaveBeenCalledWith(88, expect.objectContaining({ reason: "blur", raw: "88" }));
        });
        it("Enter 确认草稿一次并同步读值，即使紧接着失焦", async () => {
            const changed = mock.fn();
            const confirmed = mock.fn();
            await render(<NumberEdit defaultValue={30} min={0} max={100} onValueChange={changed} onValueCommit={confirmed}/>);
            const input = getInput();
            flushSync(() => input.focus());
            await changeInputValue(input, "9999");
            expect(input.getAttribute("aria-valuenow")).toBe("30");
            await fireEvent.keyDown(input, { key: "Enter", isComposing: true, keyCode: 229 });
            expect(input.value).toBe("9999");
            expect(confirmed).not.toHaveBeenCalled();
            await fireEvent.keyDown(input, { key: "Enter" });
            expect(input.value).toBe("100");
            expect(input.getAttribute("aria-valuenow")).toBe("100");
            expect(changed).toHaveBeenCalledWith(100, expect.objectContaining({reason: "enter"}));
            expect(confirmed).toHaveBeenCalledWith(100, expect.objectContaining({
                reason: "enter", raw: "9999", adjustments: ["max"],
            }));
            flushSync(() => input.blur());
            expect(changed).toHaveBeenCalledTimes(1);
            expect(confirmed).toHaveBeenCalledTimes(1);
        });
        it("报告无效草稿，且精度调整后的值仍在范围内", async () => {
            const confirmed = mock.fn();
            await render(<NumberEdit defaultValue={0.5} min={0} max={0.96} precision={1} onValueCommit={confirmed}/>);
            const input = getInput();
            flushSync(() => input.focus());
            await changeInputValue(input, "0.96");
            await fireEvent.keyDown(input, { key: "Enter" });
            expect(input.value).toBe("0.96");
            expect(confirmed).toHaveBeenCalledWith(0.96, expect.objectContaining({adjustments: ["max", "precision"]}));
            await changeInputValue(input, "-");
            flushSync(() => input.blur());
            expect(confirmed).toHaveBeenCalledWith(null, expect.objectContaining({raw: "-", adjustments: ["invalid"]}));
        });
    });
    describe("步进", () => {
        it("steps from the current draft and preserves its fractional precision", async () => {
            await render(<NumberEdit defaultValue={3} min={0} max={100} />);
            const input = getInput();
            flushSync(() => input.focus());
            await changeInputValue(input, "20.5");
            expect(input.getAttribute("aria-valuenow")).toBe("20.5");
            await fireEvent.keyDown(input, { key: "ArrowUp" });
            expect(input.value).toBe("21.5");
            await changeInputValue(input, "");
            await fireEvent.keyDown(input, { key: "ArrowUp" });
            expect(input.value).toBe("1");
        });
        it("updates step limits from the draft before committing on blur", async () => {
            await render(<NumberEdit defaultValue={100} min={0} max={100} />);
            const input = getInput();
            flushSync(() => input.focus());
            await changeInputValue(input, "20");
            expect(stepUp().disabled).toBe(false);
            await fireEvent(stepUp(), new PointerEvent("pointerdown", { bubbles: true }));
            await fireEvent(stepUp(), new PointerEvent("pointerup", { bubbles: true }));
            expect(input.value).toBe("21");
        });
        it("点击增加按钮触发 onValueChange(+step)", async () => {
            const onChange = mock.fn();
            await render(<NumberEdit value={5} onValueChange={onChange}/>);
            await fireEvent(stepUp(), new PointerEvent("pointerdown", { bubbles: true }));
            await fireEvent(stepUp(), new PointerEvent("pointerup", { bubbles: true }));
            expect(onChange).toHaveBeenCalledWith(6, expect.objectContaining({ reason: 'step' }));
        });
        it("键盘 ArrowUp 步进一个 step", async () => {
            const onChange = mock.fn();
            await render(<NumberEdit value={5} onValueChange={onChange}/>);
            await fireEvent.keyDown(getInput(), { key: "ArrowUp" });
            expect(onChange).toHaveBeenCalledWith(6, expect.objectContaining({ reason: 'step' }));
        });
        it("Shift+ArrowUp 走大步长（默认 step*10）", async () => {
            const onChange = mock.fn();
            await render(<NumberEdit value={5} onValueChange={onChange}/>);
            await fireEvent.keyDown(getInput(), { key: "ArrowUp", shiftKey: true });
            expect(onChange).toHaveBeenCalledWith(15, expect.objectContaining({ reason: 'step' }));
        });
        it("到达上界时禁用增加按钮", async () => {
            await render(<NumberEdit value={10} max={10}/>);
            expect(stepUp().disabled).toBe(true);
            expect(stepDown().disabled).toBe(false);
        });
        it("步进消除浮点噪声", async () => {
            const onChange = mock.fn();
            await render(<NumberEdit value={0.1} step={0.2} onValueChange={onChange}/>);
            await fireEvent.keyDown(getInput(), { key: "ArrowUp" });
            expect(onChange).toHaveBeenCalledWith(0.3, expect.objectContaining({ reason: 'step' }));
        });
    });
    describe("清除与禁用", () => {
        it("allowClear 清除后 onValueChange(null)", async () => {
            const onChange = mock.fn();
            const onClear = mock.fn();
            await render(<NumberEdit value={5} allowClear onValueChange={onChange} onClear={onClear}/>);
            await fireEvent.click(screen.getByLabelText("清除"));
            expect(onChange).toHaveBeenCalledWith(null, expect.objectContaining({ reason: 'clear' }));
            expect(onClear).toHaveBeenCalledTimes(1);
        });
        it("disabled 时 input 与步进按钮均禁用", async () => {
            await render(<NumberEdit value={5} disabled/>);
            expect(getInput().disabled).toBe(true);
            expect(stepUp().disabled).toBe(true);
            expect(stepDown().disabled).toBe(true);
        });
    });
});
