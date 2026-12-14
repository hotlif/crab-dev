import { beforeAll, expect, it } from "@crab-dev/wake/test";
import { fireEvent, renderComponent, screen, within } from "@crab-dev/wake/test/dom";
import Assets, { initialAssets } from "./assets.js";

beforeAll(() => {
    window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as typeof window.matchMedia;
    (globalThis as Record<string, unknown>).ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

it("输入关键词立即更新表格，新建素材后清除筛选并显示新增行", async () => {
    const props = { list: initialAssets, revision: 0, create() {}, notify() {}, edit() {}, update() {} };
    const view = await renderComponent(Assets, props);
    const input = screen.getByRole("textbox", { name: "搜索素材" }) as HTMLInputElement;
    const table = screen.getByRole("table", { name: "素材" });
    const rows = within(table);
    input.value = "青岚";
    await fireEvent.input(input);
    expect(input.value).toBe("青岚");
    expect(table.querySelectorAll("tr")).toHaveLength(2);
    expect(rows.getByRole("button", { name: "青岚湖畔" })).toBeTruthy();
    const newAsset = { ...initialAssets[0]!, name: "春日", id: 101 };
    await view.updateProps({ ...props, list: [newAsset, ...initialAssets], revision: 1 });
    expect(input.value).toBe("");
    expect(table.querySelectorAll("tr")).toHaveLength(initialAssets.length + 2);
    expect(rows.getByRole("button", { name: "春日" })).toBeTruthy();
});

it("千条素材只显示当前页，换页后保留其他页的勾选", async () => {
    await renderComponent(Assets, { list: initialAssets, revision: 0, create() {}, notify() {}, edit() {}, update() {} });
    const tools = screen.getByRole("button", { name: "实验工具" });
    expect(tools.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("switch", { name: "千条素材" }) === null).toBe(true);
    await fireEvent.click(tools);
    const toggle = screen.getByRole("switch", { name: "千条素材" });
    await fireEvent.click(toggle);
    const table = screen.getByRole("table", { name: "素材" });
    expect(table.querySelectorAll("tbody tr")).toHaveLength(20);
    expect(screen.getByText("共 1000 项")).toBeTruthy();
    await fireEvent.click(screen.getByRole("checkbox", { name: "选择青岚湖畔" }));
    await fireEvent.click(screen.getByRole("button", { name: "下一页" }));
    expect(screen.getByText("本页已选 0 项 · 另有 1 项已隐藏")).toBeTruthy();
    await fireEvent.click(screen.getByRole("button", { name: "上一页" }));
    expect((screen.getByRole("checkbox", { name: "选择青岚湖畔" }) as HTMLInputElement).checked).toBe(true);
    await fireEvent.click(toggle);
    expect(table.querySelectorAll("tbody tr")).toHaveLength(initialAssets.length);
});
