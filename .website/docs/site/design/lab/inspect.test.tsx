import { beforeAll, expect, it } from "@crab-dev/wake/test";
import { fireEvent, renderComponent, screen, within } from "@crab-dev/wake/test/dom";
import Inspect from "./inspect.js";

beforeAll(() => {
    window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as typeof window.matchMedia;
    (globalThis as Record<string, unknown>).ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

it("并排查看三个方向，修改一处，其他两列同步", async () => {
    await renderComponent(Inspect, { dark: false });
    const board = within(screen.getByRole("region", { name: "并排对比" }));
    const inputs = board.getAllByRole("textbox", { name: "接收邮箱" }) as HTMLInputElement[];
    expect(inputs).toHaveLength(3);
    inputs[0]!.value = "new@crab.design";
    await fireEvent.input(inputs[0]!);
    expect(inputs.map(input => input.value)).toEqual(Array(3).fill("new@crab.design"));
    const switches = board.getAllByRole("switch", { name: "自动同步" });
    await fireEvent.click(switches[1]!);
    expect(switches.map(el => el.getAttribute("aria-checked"))).toEqual(["false", "false", "false"]);
});

it("状态矩阵可以选择复选框，半选行与禁用行独立响应", async () => {
    await renderComponent(Inspect, { dark: false });
    const press = async (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    await press("状态矩阵");
    await press("复选框");
    const board = within(screen.getByRole("region", { name: "状态矩阵" }));
    const items = () => board.getAllByRole("checkbox") as HTMLInputElement[];
    expect(items().filter(input => input.indeterminate)).toHaveLength(3);
    expect(items().filter(input => input.disabled)).toHaveLength(3);
    await fireEvent.click(items().find(input => input.indeterminate)!);
    expect(items().some(input => input.indeterminate)).toBe(false);
    await press("复位对比");
    expect(items().filter(input => input.indeterminate)).toHaveLength(3);
});

it("放大、去色与尺寸、密度互不干扰，复位后恢复默认值", async () => {
    await renderComponent(Inspect, { dark: false });
    const button = (name: string) => screen.getByRole("button", { name });
    await fireEvent.click(button("去色"));
    await fireEvent.click(button("放大对比"));
    await fireEvent.click(button("大号"));
    await fireEvent.click(button("紧凑间距"));
    expect(button("去色").getAttribute("aria-pressed")).toBe("true");
    expect(button("大号").getAttribute("aria-pressed")).toBe("true");
    expect(button("紧凑间距").getAttribute("aria-pressed")).toBe("true");
    expect(button("还原比例").textContent).toContain("125%");
    await fireEvent.click(button("复位对比"));
    expect(button("去色").getAttribute("aria-pressed")).toBe("false");
    expect(button("中号").getAttribute("aria-pressed")).toBe("true");
    expect(button("标准间距").getAttribute("aria-pressed")).toBe("true");
    expect(button("还原比例").textContent).toContain("100%");
});

it("混合时单独选择造型、表面、色彩和动效，应用传出完整配方", async () => {
    const calls: unknown[] = [];
    const props = { dark: false, apply: (value: unknown) => { calls.push(value); } };
    await renderComponent(Inspect, props);
    const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    await click("混合实验");
    await click("造型 C");
    await click("表面 A");
    await click("色彩 B");
    await click("动效 A");
    await click("应用到实验室");
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ shape: "C", material: "A", color: "B", motion: "A" });
});

it("试用保存时三列同时进入处理中状态，再一起显示成功", async () => {
    await renderComponent(Inspect, { dark: false });
    const buttons = screen.getAllByRole("button", { name: "保存更改" });
    await fireEvent.click(buttons[0]!);
    expect(screen.getAllByText("保存中")).toHaveLength(3);
    await new Promise(resolve => setTimeout(resolve, 750));
    expect(screen.getAllByText("已保存")).toHaveLength(3);
});

it("混合实验默认并排展示原色和去色，任一侧的编辑在两侧和单独预览中保留", async () => {
    await renderComponent(Inspect, { dark: false });
    const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    await press("混合实验");
    const board = within(screen.getByRole("region", { name: "混合实验" }));
    const inputs = () => board.getAllByRole("textbox", { name: "接收邮箱" }) as HTMLInputElement[];
    expect(inputs()).toHaveLength(2);
    inputs()[1]!.value = "edit@crab.design";
    await fireEvent.input(inputs()[1]!);
    expect(inputs()[0]!.value).toBe("edit@crab.design");
    await press("去色");
    expect(inputs().map(input => input.value)).toEqual(["edit@crab.design"]);
    await press("原色");
    expect(inputs()[0]!.value).toBe("edit@crab.design");
    await press("双栏对照");
    expect(inputs()).toHaveLength(2);
    await press("并排对比");
    expect(screen.getAllByRole("textbox", { name: "接收邮箱" }).map(el => (el as HTMLInputElement).value))
        .toEqual(Array(3).fill("edit@crab.design"));
});

it("混合预览拦下错误邮箱，修正后可保存，再次编辑时清除完成状态", async () => {
    await renderComponent(Inspect, { dark: false });
    await fireEvent.click(screen.getByRole("button", { name: "混合实验" }));
    const email = () => screen.getAllByRole("textbox", { name: "接收邮箱" })[1] as HTMLInputElement;
    const save = () => fireEvent.click(screen.getAllByRole("button", { name: "保存更改" })[1]!);
    email().value = "hello@";
    await fireEvent.input(email());
    await save();
    expect(screen.getAllByText("请输入完整的邮箱地址")).toHaveLength(2);
    email().value = "hi@crab.design";
    await fireEvent.input(email());
    await save();
    expect(screen.getAllByRole("textbox", { name: "接收邮箱" }).map(el => (el as HTMLInputElement).value)).toEqual(["hi@crab.design", "hi@crab.design"]);
    expect(screen.getAllByText("保存中")).toHaveLength(2);
    await new Promise(resolve => setTimeout(resolve, 700));
    expect(screen.getAllByText("已保存")).toHaveLength(2);
    await fireEvent.click(screen.getAllByRole("switch", { name: "自动同步" })[0]!);
    expect(screen.getAllByRole("button", { name: "保存更改" })).toHaveLength(2);
});
