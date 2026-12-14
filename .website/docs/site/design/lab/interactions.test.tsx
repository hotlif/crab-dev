import { flushSync } from "@crab-dev/aot-dom";
import { beforeAll, expect, it } from "@crab-dev/wake/test";
import { fireEvent, renderComponent, screen, within } from "@crab-dev/wake/test/dom";
import Account from "./account.js";
import Gallery from "./gallery.js";
import Lab from "./lab.js";
import Studio from "./studio.js";

beforeAll(() => {
    window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as typeof window.matchMedia;
    (globalThis as Record<string, unknown>).ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

it("切换风格预设后，选中标记与画面同步，复位后选中原图", async () => {
    await renderComponent(Studio, { work: { id: 1, name: "湖", scene: 0 }, choose() {}, notify() {} });
    const preset = (name: string) => screen.getByRole("radio", { name }) as HTMLInputElement;
    await fireEvent.click(preset("黑白"));
    expect(Array.from(document.querySelectorAll("output"), item => item.textContent)).toEqual(["2", "16", "-100"]);
    expect(preset("黑白").checked).toBe(true);
    expect(preset("原图").checked).toBe(false);
    await fireEvent.click(screen.getByRole("button", { name: "复位" }));
    expect(preset("原图").checked).toBe(true);
});

it("同封面的两件作品分别保存参数，切回原作恢复上次编辑", async () => {
    const first = { id: 21, name: "秋天", scene: 0 };
    const second = { id: 22, name: "春天", scene: 0 };
    const props = { work: first, choose() {}, notify() {} };
    const view = await renderComponent(Studio, props);
    const black = () => screen.getByRole("radio", { name: "黑白" }) as HTMLInputElement;
    await fireEvent.click(black());
    expect(black().checked).toBe(true);
    await view.updateProps({ ...props, work: second });
    expect(black().checked).toBe(false);
    expect(screen.getByText("春天.svg")).toBeTruthy();
    await view.updateProps(props);
    expect(black().checked).toBe(true);
});

it("切换作品时喜欢状态只属于当前作品", async () => {
    await renderComponent(Gallery, { create() {}, edit() {}, notify() {} });
    const heart = () => screen.getByRole("button", { name: "喜欢这张作品" });
    const pick = async (name: string) => {
        await fireEvent.click(screen.getByRole("combobox", { name: "作品封面" }));
        await fireEvent.click(screen.getByRole("option", { name }));
    };
    await fireEvent.click(heart());
    expect(heart().getAttribute("aria-pressed")).toBe("true");
    await pick("日落山谷");
    expect(heart().getAttribute("aria-pressed")).toBe("false");
    await pick("青岚湖畔");
    expect(heart().getAttribute("aria-pressed")).toBe("true");
});

it("保存会清理昵称和邮箱两端空格，并结束未保存状态", async () => {
    let saved = "";
    const result = Promise.withResolvers<string>();
    await renderComponent(Account, { notify: result.resolve, savedName: (name: string) => { saved = name; } });
    const field = (name: string) => screen.getByRole("textbox", { name }) as HTMLInputElement;
    const input = field("显示名称");
    input.value = " 林夕夏 ";
    await fireEvent.input(input);
    const email = field("邮箱地址");
    email.value = " wind@example.com ";
    await fireEvent.input(email);
    await fireEvent.submit(input.closest("form")!);
    expect(await result.promise).toBe("账户设置已保存");
    flushSync();
    expect(saved).toBe("林夕夏");
    expect(screen.getByText("所有更改已保存")).toBeTruthy();
    expect(field("邮箱地址").value).toBe("wind@example.com");
    expect(field("显示名称").value).toBe("林夕夏");
    expect((screen.getByRole("button", { name: "保存更改" }) as HTMLButtonElement).disabled).toBe(true);
});

it("同一份表单草稿、收藏与密度在三个设计方向间保持不变", async () => {
    await renderComponent(Lab, {});
    const button = (name: string) => screen.getByRole("button", { name });
    const address = () => within(document.querySelector('[aria-label="Input"]')!).getByRole("textbox", { name: "邮箱地址" }) as HTMLInputElement;
    const email = address();
    email.value = "sample@example.com";
    await fireEvent.input(email);
    await fireEvent.click(button("收藏"));
    await fireEvent.click(button("紧凑"));
    for (const design of ["A 精密极简", "B 温润质感", "C 灵动自然"]) {
        await fireEvent.click(button(design));
        expect(button(design).getAttribute("aria-pressed")).toBe("true");
        expect(button("已收藏").getAttribute("aria-pressed")).toBe("true");
        expect(button("紧凑").getAttribute("aria-pressed")).toBe("true");
        expect(address().value).toBe("sample@example.com");
    }
});

it("长表单里的字段在折叠和重新展开时保留草稿", async () => {
    await renderComponent(Account, { savedName() {}, notify() {} });
    await fireEvent.click(screen.getByRole("button", { name: "实验工具" }));
    const toggle = () => screen.getByRole("switch", { name: "展开 20 个字段" });
    await fireEvent.click(toggle());
    const name = () => screen.getByRole("textbox", { name: "所属部门" }) as HTMLInputElement;
    name().value = "品牌设计";
    await fireEvent.input(name());
    await fireEvent.click(toggle());
    await fireEvent.click(toggle());
    expect(name().value).toBe("品牌设计");
    await fireEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(name().value).toBe("");
});

it("模拟保存失败时保留草稿，重试一次成功", async () => {
    let saved = "";
    const received: string[] = [];
    const result = Promise.withResolvers<void>();
    const done = Promise.withResolvers<void>();
    await renderComponent(Account, { savedName(name: string) { saved = name; }, notify(text: string) {
        received.push(text);
        if (received.length === 1) result.resolve();
        else done.resolve();
    } });
    const name = screen.getByRole("textbox", { name: "显示名称" }) as HTMLInputElement;
    name.value = "小满";
    await fireEvent.input(name);
    await fireEvent.click(screen.getByRole("button", { name: "实验工具" }));
    await fireEvent.click(screen.getByRole("switch", { name: "模拟下次保存失败" }));
    await fireEvent.submit(name.closest("form")!);
    await result.promise;
    flushSync();
    expect(name.value).toBe("小满");
    expect(saved).toBe("");
    expect(screen.getByRole("button", { name: "重试保存" })).toBeTruthy();
    await fireEvent.submit(name.closest("form")!);
    await done.promise;
    flushSync();
    expect(saved).toBe("小满");
    expect(received).toEqual(["保存失败，草稿已保留", "账户设置已保存"]);
});

it("试选封面可还原，应用后再还原回最后一次确认的作品", async () => {
    await renderComponent(Gallery, { create() {}, edit() {}, notify() {} });
    const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
    const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
    const current = () => document.querySelector(".post-cover img")?.getAttribute("alt");
    expect(button("应用封面").disabled).toBe(true);
    await choose("星夜松林");
    expect(current()).toBe("星夜松林");
    expect(screen.getByText("预览中")).toBeTruthy();
    await fireEvent.click(button("还原"));
    expect(current()).toBe("青岚湖畔");
    await choose("日落山谷");
    await fireEvent.click(button("应用封面"));
    expect(button("还原").disabled).toBe(true);
    await choose("远山初雪");
    await fireEvent.click(button("还原"));
    expect(current()).toBe("日落山谷");
    expect(screen.getByText("已应用")).toBeTruthy();
});

it("总览新建素材沿用已应用的封面，不提交临时预览", async () => {
    await renderComponent(Lab, {});
    await fireEvent.click(screen.getByRole("radio", { name: "日落山谷" }));
    await fireEvent.click(screen.getByRole("button", { name: "应用封面" }));
    await fireEvent.click(screen.getByRole("radio", { name: "远山初雪" }));
    await fireEvent.click(screen.getByRole("button", { name: "新建" }));
    expect(screen.getByRole("combobox", { name: "选择封面" }).textContent).toContain("日落山谷");
});

it("提交期间继续输入不会把新修改误报为已保存", async () => {
    const saved = Promise.withResolvers<string>();
    const messages: string[] = [];
    await renderComponent(Account, { savedName: saved.resolve, notify(text: string) { messages.push(text); } });
    const field = screen.getByRole("textbox", { name: "显示名称" }) as HTMLInputElement;
    field.value = "秋天";
    await fireEvent.input(field);
    await fireEvent.submit(field.closest("form")!);
    field.value = "深秋";
    await fireEvent.input(field);
    expect(await saved.promise).toBe("秋天");
    flushSync();
    expect(field.value).toBe("深秋");
    expect(screen.getByText("有未保存的修改")).toBeTruthy();
    expect(messages).not.toContain("账户设置已保存");
});

it("按钮展示区不能重置整个实验室，清空收藏可以撤销", async () => {
    let undo: (() => void) | undefined;
    await renderComponent(Gallery, { create() {}, edit() {}, notify(_text: string, action?: () => void) { undo = action; } });
    const button = (name: string) => screen.getByRole("button", { name });
    expect(screen.queryByRole("button", { name: "重置" }) === null).toBe(true);
    await fireEvent.click(button("收藏"));
    await fireEvent.click(button("清空收藏"));
    expect(button("收藏").getAttribute("aria-pressed")).toBe("false");
    undo?.();
    flushSync();
    expect(button("已收藏").getAttribute("aria-pressed")).toBe("true");
});
