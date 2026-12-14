import { expect, it } from "@crab-dev/wake/test";
import { fireEvent, render, screen, within } from "@crab-dev/wake/test/dom";
import { flushSync } from "@crab-dev/aot-dom";
import { CatalogIntro, CatalogItem } from "../componentCatalog.js";

it("目录按包名、中文名和用途筛选，更新分类与数量，清空后恢复目录和焦点", async () => {
    await render(<div className="crab-docs-prose">
        <CatalogIntro categories={[{ title: "基础组件", count: 1 }, { title: "组合组件", count: 1 }]} />
        <section className="crab-catalog-section">
            <h2>基础组件</h2>
            <CatalogItem item={{ href: "/components/rc-button", name: "Button", label: "按钮",
                description: "提交操作", preview: "rc-button", category: "通用" }} />
        </section>
        <section className="crab-catalog-section">
            <h2>组合组件</h2>
            <CatalogItem item={{ href: "/components/rc-select", name: "Select", label: "选择器",
                description: "选择多个选项", preview: "rc-select", category: "数据录入" }} />
        </section>
    </div>);
    const input = screen.getByRole("textbox", { name: "筛选组件" }) as HTMLInputElement;
    const search = (value: string) => flushSync(() => {
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const index = within(screen.getByRole("navigation", { name: "组件分类索引" }));
    const base = screen.getByRole("heading", { name: "基础组件" }).closest("section")!;
    for (const query of ["  @crab-dev/rc-SELECT ", "选择器", "数据录入", "多个选项", "选项 select", "  选择器  数据录入  "]) {
        search(query);
        expect(screen.getByRole("link", { name: "Select 选择器" }).getAttribute("href")).toBe("/components/rc-select");
        expect(screen.queryByRole("link", { name: "Button 按钮" })).toBeNull();
        expect(base.hidden).toBe(true);
        expect(index.getAllByRole("link")).toHaveLength(1);
        expect(screen.getByRole("status").textContent).toContain("1 个");
    }
    search("没有这个包");
    expect(screen.getByRole("status").textContent).toContain("没有匹配的组件");
    await fireEvent.click(screen.getByRole("button", { name: "清除筛选" }));
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("");
    expect(base.hidden).toBe(false);
    expect(index.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Button 按钮" })).toBeTruthy();
});
