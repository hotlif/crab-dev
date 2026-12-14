import { describe, expect, it } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen, within } from "@crab-dev/wake/test/dom";
import ConfigProvider from "@crab-dev/rc-config-provider";
import ButtonPrototype from "../design/buttonPrototype.js";
import { buttonStateOpacity } from "../../_generated/button-state.js";
import { flushSync } from "@crab-dev/aot-dom";

async function selectOption(control: HTMLElement, name: string) {
    flushSync(() => { control.click(); });
    screen.getByRole("option", { name }).click();
    await new Promise<void>(resolve => window.requestAnimationFrame(() => resolve()));
    flushSync();
}

describe("Button 交互原型", () => {
    it("同文案比较外观时保留规格与状态，选择纯图标后可恢复文字按钮的设置", async () => {
        const children = <ButtonPrototype />;
        const view = await renderComponent(ConfigProvider, { designSystem: "crab", children });
        const section = within(screen.getByRole("heading", { name: "按钮类型与状态" }).closest("section")!);
        const specimen = () => within(section.getByRole("group", { name: "可操作样本" }));
        await selectOption(section.getByRole("combobox", { name: "按钮尺寸" }), "M");
        await selectOption(section.getByRole("combobox", { name: "轮廓" }), "圆角矩形");
        await selectOption(section.getByRole("combobox", { name: "图标位置" }), "前置图标");
        await selectOption(section.getByRole("combobox", { name: "试验状态" }), "加载中");
        await fireEvent.click(section.getByRole("button", { name: "描边按钮" }));
        expect(specimen().getByRole("button", { name: "校验配置" }).getAttribute("aria-busy")).toBe("true");
        await fireEvent.click(section.getByRole("button", { name: "纯图标按钮" }));
        expect(specimen().getByRole("button", { name: "刷新" }).getAttribute("aria-busy")).toBe("true");
        await fireEvent.click(section.getByRole("button", { name: "色调按钮" }));
        const button = specimen().getByRole("button", { name: "校验配置" });
        expect(button.getAttribute("aria-busy")).toBe("true");
        expect(section.getByRole("combobox", { name: "按钮尺寸" }).textContent).toContain("M");
        expect(section.getByRole("combobox", { name: "轮廓" }).textContent).toContain("圆角矩形");
        expect(section.getByRole("combobox", { name: "图标位置" }).textContent).toContain("前置图标");
        await selectOption(section.getByRole("combobox", { name: "试验状态" }), "可用");
        expect(button.querySelector("svg")).toBeTruthy();
        for (const colorMode of ["dark", "light"] as const) {
            await view.updateProps({ colorMode, children });
            expect(specimen().getByRole("button", { name: "校验配置" })).toBe(button);
            expect(section.getByRole("combobox", { name: "按钮尺寸" }).textContent).toContain("M");
            expect(section.getByRole("combobox", { name: "轮廓" }).textContent).toContain("圆角矩形");
            expect(button.querySelector("svg")).toBeTruthy();
        }
    });

    it("对照各类型的六种状态，试播的类型与切换选择随主题保留", async () => {
        const children = <ButtonPrototype />;
        const view = await renderComponent(ConfigProvider, { designSystem: "crab", children });
        const matrix = screen.getByRole("table", { name: "按钮类型与状态" });
        expect(view.container.querySelector(".crab-design-swatch-note")?.textContent).toMatch(/悬停 \d+%.*焦点 \d+%.*按压 \d+%/);
        expect(matrix.style.getPropertyValue("--crab-sample-active")).toBe(String(buttonStateOpacity.active));
        expect(matrix.style.getPropertyValue("--crab-sample-focus")).toBe(String(buttonStateOpacity.focus));
        const rows = within(matrix).getAllByRole("row").slice(1);
        expect(rows.length).toBe(1);
        for (const row of rows) expect(within(row).getAllByRole("cell").length).toBe(6);
        expect(within(matrix).getByRole("rowheader", { name: "填充按钮" })).toBeTruthy();
        const kinds = within(screen.getByRole("group", { name: "操作示例" }));
        await fireEvent.click(kinds.getByRole("button", { name: "切换按钮" }));
        expect(within(matrix).getAllByRole("rowheader").length).toBe(2);
        expect(matrix.textContent).toContain("即时完成");
        const lab = within(screen.getByRole("heading", { name: "按钮动效" }).closest("section")!);
        await selectOption(lab.getByRole("combobox", { name: "按钮类型" }), "切换按钮");
        const toggle = within(lab.getByRole("group", { name: "动效试用" })).getByRole("button", { name: "仅看收藏" });
        await fireEvent.click(toggle);
        expect(toggle.getAttribute("aria-pressed")).toBe("true");
        await view.updateProps({ colorMode: "dark", children });
        expect(within(matrix).getAllByRole("rowheader").length).toBe(2);
        expect(within(lab.getByRole("group", { name: "动效试用" })).getByRole("button", { name: "仅看收藏" })).toBe(toggle);
        expect(toggle.getAttribute("aria-pressed")).toBe("true");
        await fireEvent.click(toggle);
        expect(toggle.getAttribute("aria-pressed")).toBe("false");
    });

    it("动效试播可以重播，切换片段会取消上次回调，表单草稿独立保留", async () => {
        await render(<ButtonPrototype />);
        const lab = within(screen.getByRole("heading", { name: "按钮动效" }).closest("section")!);
        const form = within(screen.getByRole("form", { name: "编辑工作区配置" }));
        const stage = within(lab.getByRole("group", { name: "动效试用" }));
        expect(lab.getAllByRole("button", { name: "保存配置" })).toHaveLength(1);
        expect(screen.queryByRole("radiogroup", { name: "方案对照" })).toBeNull();
        await fireEvent.click(stage.getByRole("button", { name: "保存配置" }));
        expect(lab.getByRole("status").textContent).toContain("已释放");
        await fireEvent.click(lab.getByRole("radio", { name: "保存失败" }));
        await fireEvent.click(stage.getByRole("button", { name: "保存配置" }));
        expect(stage.getByRole("button", { name: "保存中" }).getAttribute("aria-busy")).toBe("true");
        await fireEvent.click(lab.getByRole("radio", { name: "按压释放" }));
        await new Promise(resolve => setTimeout(resolve, 850));
        flushSync();
        expect(lab.getByRole("status").textContent).toContain("点按按钮");
        expect(form.getByRole("status").textContent).toBe("有未保存的修改");
    });

    it("切换明暗保留按钮与状态样本，并保留表单实例和正在提交的请求", async () => {
        const children = <ButtonPrototype />;
        const view = await renderComponent(ConfigProvider, { designSystem: "crab", children });
        const form = screen.getByRole("form", { name: "编辑工作区配置" });
        const input = screen.getByRole("textbox", { name: "显示名称" });
        const busySample = () => view.container.querySelector('.crab-design-states [data-state="busy"]')?.textContent;
        await fireEvent.submit(form);
        expect(within(form).getByRole("button", { name: "保存中" }).getAttribute("aria-busy")).toBe("true");
        expect(busySample()).toBe("保存中");
        await view.updateProps({ colorMode: "dark", children });
        expect(within(form).getByRole("button", { name: "保存中" }).getAttribute("aria-busy")).toBe("true");
        expect(busySample()).toBe("保存中");
        await view.updateProps({ colorMode: "light", children });
        expect(within(form).getByRole("button", { name: "保存中" }).getAttribute("aria-busy")).toBe("true");
        expect(busySample()).toBe("保存中");
        expect(screen.getByRole("textbox", { name: "显示名称" })).toBe(input);
        expect(screen.getByRole("form", { name: "编辑工作区配置" })).toBe(form);
        await fireEvent.click(screen.getByRole("button", { name: "重置场景" }));
        expect(within(form).getByRole("button", { name: "保存配置" }).getAttribute("aria-busy")).toBe("false");
    });

    it("保留失败的草稿，重试能成功，重置会撤销进行中的模拟保存", async () => {
        await render(<ButtonPrototype />);
        const input = screen.getByRole("textbox", { name: "显示名称" }) as HTMLInputElement;
        const form = screen.getByRole("form", { name: "编辑工作区配置" });
        const status = within(form).getByRole("status");
        const finish = async () => { await new Promise(resolve => setTimeout(resolve, 420)); flushSync(); };
        const typeName = async (name: string) => {
            // Simulate a native edit before the input event is dispatched.
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, name);
            await fireEvent.input(input);
        };
        await selectOption(screen.getByRole("combobox", { name: "响应速度" }), "快速 · 0.36 秒");
        await typeName("测试草稿");
        await fireEvent.click(within(form).getByRole("radio", { name: "最近工程" }));
        await fireEvent.click(screen.getByRole("switch", { name: "下次保存失败" }));
        await fireEvent.submit(form);
        await fireEvent.submit(form);
        expect(within(form).getByRole("button", { name: "保存中" }).getAttribute("aria-busy")).toBe("true");
        await finish();
        expect(status.textContent).toContain("保存失败");
        expect(input.value).toBe("测试草稿");
        expect(form.querySelector("dd")?.textContent).toBe("林月 · 项目总览");
        expect(screen.getByRole("switch", { name: "下次保存失败" }).getAttribute("aria-checked")).toBe("false");
        await fireEvent.submit(form);
        await finish();
        expect(status.textContent).toBe("工作区配置已生效。");
        expect(form.querySelector("dd")?.textContent).toBe("测试草稿 · 最近工程");
        await typeName("下一次修改");
        await fireEvent.submit(form);
        await fireEvent.click(screen.getByRole("button", { name: "重置场景" }));
        await finish();
        expect(status.textContent).toBe("有未保存的修改");
        expect(input.value).toBe("林悦");
    });
});
