import ConfigProvider from "@crab-dev/rc-config-provider";
import { describe, expect, it } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen, waitFor, within } from "@crab-dev/wake/test/dom";
import { PageSections } from "../documentNavigation.js";
import ComponentDemo, { EmptyComponentDemos } from "../componentDemo.js";
import ComponentDemos, { type ComponentDemoRecord } from "../componentDemos.js";

const demo: ComponentDemoRecord = {
    id: "docs/demos/basic.demo.tsx",
    title: "基础用法",
    description: "基础组件演示",
    learning: {
        components: ["Button"],
        props: ["appearance", "onClick"],
        events: ["onClick"],
        hasState: true,
    },
    sourceCode: "export default function Demo() { return <button>演示</button>; }",
    previewPath: "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
    workbenchPath: "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
    density: "compact",
    group: null,
};


describe("组件文档演示", () => {
    it("目录按展示顺序链接每一个示例，跳转到具体卡片后收起窄屏目录", async () => {
        const href = "/handbook/components/rc-button";
        const demos = [
            { ...demo, group: "外观" },
            { ...demo, group: "状态", title: "加载中", id: "docs/demos/loading.demo.tsx" },
            { ...demo, group: "外观", title: "图标位置", id: "docs/demos/icon.demo.tsx" },
        ];
        await render(<PageSections page={{ slug: "/components/rc-button", href, title: "Button", description: "",
            draft: false, status: "stable", headings: [
                { id: "examples", title: "示例", depth: 2, href: href + "#examples" },
                { id: "guide", title: "使用指南", depth: 2, href: href + "#guide" },
            ] }}>
            <h2 id="examples">示例</h2><ComponentDemos demos={demos} /><h2 id="guide">使用指南</h2>
        </PageSections>);
        const toggle = screen.getByRole("button", { name: "本页内容" });
        await fireEvent.click(toggle);
        const links = within(screen.getByRole("navigation", { name: "章节导航" })).getAllByRole("link");
        expect(links.map(link => link.textContent)).toEqual(["示例", "基础用法", "图标位置", "加载中", "使用指南"]);
        expect(links[2].getAttribute("href")).toBe(href + "#demo-icon");
        const outline = within(screen.getByRole("navigation", { name: "章节导航" }));
        const group = outline.getByRole("button", { name: "外观" });
        await fireEvent.click(group);
        expect(outline.getAllByRole("link").map(link => link.textContent)).toEqual(["示例", "加载中", "使用指南"]);
        await fireEvent.click(group);
        expect(outline.getAllByRole("link").length).toBe(5);
        const card = document.querySelector('[data-component-demo-id="docs/demos/icon.demo.tsx"]');
        expect(document.getElementById("demo-icon")).toBe(card);
        await fireEvent.click(outline.getByRole("link", { name: "图标位置" }));
        expect(toggle.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(card);
        expect(toggle.textContent).toContain("图标位置");
    });

    it("首屏示例可直接试用，辅助技术能区分预览与正文示例", async () => {
        const { container } = await render(<ComponentDemo demo={demo} presentation="artwork" />);
        const host = container.querySelector("[data-federated-demo]");
        expect(host).toBeTruthy();
        expect(Boolean(host?.closest("[inert], [aria-hidden=true]"))).toBe(false);
        expect(screen.getByRole("group", { name: "基础用法 快速预览" }).contains(host)).toBe(true);
    });

    it("将需要独立页面的演示链接到工作台", async () => {
        const { container } = await render(<ComponentDemo demo={{
            ...demo,
            previewPath: "/components/rc-pdf-editor/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
            workbenchPath: "/components/rc-pdf-editor/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        }} />);
        const link = screen.getByRole("link", { name: "在工作台中打开（新窗口）" });
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.getAttribute("href")).toContain("/components/rc-pdf-editor/workbench/");
        expect(container.querySelector("iframe")).toBeNull();
        expect(container.querySelector("[data-federated-demo]")).toBeNull();
    });

    it("Realm 脚本入口从工作台相对路径加载", async () => {
        const { container } = await render(<ComponentDemo demo={{
            ...demo,
            id: "docs/demos/script-entry.demo.tsx",
            previewPath: "/components/rc-realm/workbench/?__wake_demo=docs%2Fdemos%2Fscript-entry.demo.tsx",
            workbenchPath: "/components/rc-realm/workbench/#/components/docs%2Fdemos%2Fscript-entry.demo.tsx",
        }} />);
        const link = screen.getByRole("link", { name: "在工作台中打开（新窗口）" });
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.getAttribute("href")).toContain("script-entry.demo.tsx");
        expect(container.querySelector("iframe")).toBeNull();
        expect(container.querySelector("[data-federated-demo]")).toBeNull();
    });

    it("未知或无 Demo 的组件显示稳定回退", async () => {
        await render(<EmptyComponentDemos />);
        expect(screen.getByRole("status").textContent).toContain("暂无可用的组件演示");
    });

    it("按分组组织 Demo，卡片留在各自标题下", async () => {
        const groupedDemos = [
            {
                ...demo,
                group: "基础能力",
            },
            {
                ...demo,
                id: "docs/demos/wide.demo.tsx",
                title: "宽内容",
                group: "进阶能力",
            },
        ] satisfies readonly ComponentDemoRecord[];

        await render(<ComponentDemos demos={groupedDemos} />);

        expect(screen.getByRole("heading", { name: "基础能力", level: 3 })).toBeTruthy();
        expect(screen.getByRole("heading", { name: "进阶能力", level: 3 })).toBeTruthy();
        const cards = document.querySelectorAll("[data-component-demo-id]");
        expect(cards).toHaveLength(2);
        expect(cards[0]?.closest("section[data-demo-group]")?.getAttribute("data-demo-group")).toBe("基础能力");
        expect(cards[1]?.closest("section[data-demo-group]")?.getAttribute("data-demo-group")).toBe("进阶能力");
    });

    it("示例保留阅读顺序和独立锚点，展开源码不改变其他卡片", async () => {
        const demos = Array.from({ length: 6 }, (_, index) => ({
            ...demo,
            id: `docs/demos/item-${index}.demo.tsx`,
            title: `演示 ${index}`,
        }));
        const { container } = await render(<ComponentDemos demos={demos} />);
        const cards = [...container.querySelectorAll<HTMLElement>("[data-component-demo-id]")];

        expect(cards.map(card => card.getAttribute("data-component-demo-id")))
            .toEqual(demos.map(item => item.id));
        const source = screen.getAllByRole("button", { name: "查看源码" })[0];
        const toolbar = source.closest('[role="group"]')!;
        expect([...toolbar.querySelectorAll("button")].map(button => button.title))
            .toEqual(["复制代码", "查看源码", "在新窗口打开"]);
        expect(toolbar.textContent?.trim()).toBe("");
        await fireEvent.click(source);
        await waitFor(() => expect(cards[0].querySelector("pre")?.textContent).toContain(demo.sourceCode));
        expect(screen.getAllByRole("button", { name: "查看源码" })).toHaveLength(demos.length - 1);
        for (const [index, card] of cards.entries()) expect(document.getElementById("demo-item-" + index)).toBe(card);
    });

    it("分组示例切换明暗时保留共用演示挂载点和草稿", async () => {
        const group = "基础与尺寸";
        const records: ComponentDemoRecord[] = [
            { ...demo, group },
            { ...demo, group, id: "docs/demos/expressive.demo.tsx", designs: ["crab"] },
        ];
        const content = <ComponentDemos demos={records} />;
        const view = await renderComponent(ConfigProvider, { designSystem: "crab", children: content });
        const host = view.container.querySelector("[data-federated-demo]")!;
        const draft = document.createElement("input");
        draft.value = "切换明暗保留的草稿";
        host.append(draft);
        await view.updateProps({ colorMode: "dark", children: content });
        expect(view.container.querySelectorAll("[data-federated-demo]")).toHaveLength(2);
        expect(view.container.contains(draft)).toBe(true);
        expect(draft.value).toBe("切换明暗保留的草稿");
    });

    it("切换明暗时所有示例可用且保留预览实例", async () => {
        const records: ComponentDemoRecord[] = ["basic", "expressive"].map(name => ({
            id: `docs/demos/${name}.demo.tsx`, title: name, description: "测试交互示例", sourceCode: "",
            previewPath: `/components/rc-button/workbench/?__wake_demo=${name}`, workbenchPath: "/preview",
            learning: { components: [], props: [], events: [], hasState: true }, density: "compact", group: null,
        }));
        const content = <ComponentDemos demos={records} />;
        const view = await renderComponent(ConfigProvider, { designSystem: "crab", children: content });
        const basic = view.container.querySelector('[data-component-demo-id="docs/demos/basic.demo.tsx"]');
        expect(basic).toBeTruthy();
        expect(view.container.querySelector('[data-component-demo-id="docs/demos/expressive.demo.tsx"]')).toBeTruthy();
        await view.updateProps({ colorMode: "dark", children: content });
        expect(view.container.querySelector('[data-component-demo-id="docs/demos/basic.demo.tsx"]')).toBe(basic);
        expect(view.container.querySelector('[data-component-demo-id="docs/demos/expressive.demo.tsx"]')).toBeTruthy();
        await view.updateProps({ colorMode: "light", children: content });
        expect(view.container.querySelector('[data-component-demo-id="docs/demos/basic.demo.tsx"]')).toBe(basic);
    });
});

it("按任务跳转示例分组，同组多例只生成一个可聚焦的章节目标", async () => {
    const demos = ["输入与校验", "输入与校验", "提交", "撤销"].map((group, index) => ({ ...demo, id: "demo-" + index, group }));
    await render(<ComponentDemos demos={demos} />);
    const links = screen.getByRole("navigation", { name: "示例分组" }).querySelectorAll("a");
    expect(links).toHaveLength(3);
    for (const link of Array.from(links)) {
        const title = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        expect(title?.textContent).toBe(link.textContent);
        expect(title?.hasAttribute("tabindex")).toBe(true);
    }
});
