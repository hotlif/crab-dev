import { afterEach, beforeEach, beforeAll, describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen, waitFor, within } from "@crab-dev/wake/test/dom";
import { flushSync, type ComponentType } from "@crab-dev/aot-dom";
import ConfigProvider from "@crab-dev/rc-config-provider";
import { advance, choose, duration, initialStep } from "../home/assemblyTimeline.js";
import { resolveSiteHref } from "../siteContext.js";

type HomeSectionProps = { href: (slug: string) => string };
let HomeHero: ComponentType<HomeSectionProps>;
let HomeCategories: ComponentType<HomeSectionProps>;
let LearningHome: ComponentType;

async function enterText(input: HTMLElement, value: string) {
    flushSync(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });
}

beforeAll(async () => {
    const home = await mock.import<typeof import("../learningHome.js")>("../learningHome.js");
    LearningHome = home.default;
    ({ HomeHero, HomeCategories } = home);
});

describe("LearningHome", () => {
    const observer = Object.getOwnPropertyDescriptor(globalThis, "IntersectionObserver");
    beforeEach(() => { Object.defineProperty(globalThis, "IntersectionObserver", { value: undefined, configurable: true }); });
    afterEach(() => { if (observer) Object.defineProperty(globalThis, "IntersectionObserver", observer); });
    it("首页接管首屏标题时复用原有节点", async () => {
        const intro = document.createElement("div");
        intro.id = "crab-first-view";
        const heading = document.createElement("h1");
        heading.textContent = "Crab UI";
        intro.append(heading);
        document.body.append(intro);
        await render(<HomeHero href={slug => "/" + slug} />);
        expect(document.querySelector(".crab-home-title-group h1")).toBe(heading);
        expect(document.getElementById("crab-first-view")).toBeNull();
    });

    it("首页在较长的组合示例之前提供常用组件入口", async () => {
        const { container } = await render(<LearningHome />);
        const first = container.querySelector("h2");
        expect(first?.textContent).toBe("按用途查找组件");
    });

    it("分类入口使用名称作为链接文字，只在目录入口展示方向提示", async () => {
        const { container } = await render(<HomeCategories href={slug => "/" + slug} />);
        const links = [...container.querySelectorAll("article nav a")];
        expect(links).toHaveLength(24);
        for (const link of links) expect(link.textContent).not.toContain("→");
        expect(screen.getByRole("link", { name: "查看全部组件" })).toBeTruthy();
    });

    it("提供核心标题、CTA、任务分类", async () => {
        const href = (slug: string) => `/${slug}`;
        await render(<><HomeHero href={href} /><HomeCategories href={href} /></>);
        expect(screen.queryByRole("radiogroup", { name: "首页设计体系" })).toBeNull();
        expect(screen.getByRole("heading", { name: "Crab UI", level: 1 })).toBeTruthy();
        expect(screen.getByRole("link", { name: /开始使用/ }).getAttribute("href")).toBe("/guides/getting-started");
        expect(screen.getByRole("link", { name: /组件目录/ }).getAttribute("href")).toBe("/learn/components");
        expect(screen.queryByRole("navigation", { name: "任务入口跳转" })).toBeNull();
        for (const title of ["输入与操作", "信息展示", "反馈与浮层", "导航", "布局与性能", "数据与可视化"]) {
            const heading = screen.getByRole("heading", { name: title, level: 3 });
            expect(heading.closest("article")?.querySelector("nav")?.getAttribute("aria-label")).toBe(`${title}组件`);
        }
    });

    it("首页与组件入口保留部署前缀，六类收藏锚点继续指向对应分组", async () => {
        const href = (slug: string) => resolveSiteHref(slug, path => `/handbook/${path.replace(/^\//, "")}`);
        await render(<><HomeHero href={href} /><HomeCategories href={href} /></>);
        expect(screen.getByRole("link", { name: /开始使用/ }).getAttribute("href")).toBe("/handbook/guides/getting-started");
        expect(screen.getByRole("link", { name: /组件目录/ }).getAttribute("href")).toBe("/handbook/learn/components");
        expect(screen.getByRole("link", { name: "订单工作台" }).getAttribute("href")).toBe("/handbook/components/rc-table-pro#demo-order-operations");
        expect(screen.getByRole("link", { name: "表单校验" }).getAttribute("href")).toBe("/handbook/components/rc-form#demo-validation");
        expect(screen.getByRole("link", { name: /查看全部组件/ }).getAttribute("href")).toBe("/handbook/learn/components");
        const categories = [
            ["home-inputs-actions", "输入与操作", ["button", "form", "select", "line-edit"]],
            ["home-content-display", "信息展示", ["card", "avatar", "tag", "empty"]],
            ["home-feedback-overlays", "反馈与浮层", ["dialog", "drawer", "alert", "tooltip"]],
            ["home-navigation", "导航", ["tabs", "menu", "pagination", "router"]],
            ["home-layout-performance", "布局与性能", ["split-pane", "virtual", "masonry", "auto-sizer"]],
            ["home-data-visualization", "数据与可视化", ["table", "tree", "bar-chart", "canvas"]],
        ] as const;
        for (const [id, title, slugs] of categories) {
            const heading = screen.getByRole("heading", { name: title, level: 3 });
            const category = document.getElementById(id)!;
            expect(heading.closest("article")).toBe(category);
            expect(category.getAttribute("aria-labelledby")).toBe(heading.id);
            const navigation = category.querySelector("nav")!;
            expect(navigation.getAttribute("aria-label")).toBe(`${title}组件`);
            expect([...navigation.querySelectorAll("a")].map(link => link.getAttribute("href"))).toEqual(
                slugs.map(slug => `/handbook/components/rc-${slug}`),
            );
            expect(category.querySelector(".crab-home-category-panel")?.getAttribute("role")).toBeNull();
            expect(category.hasAttribute("tabindex")).toBe(false);
        }
    });

    it("每轮先恢复组件池，筛选时才更新标签，末页循环回首页", () => {
        let current = initialStep;
        expect(duration.pool + duration.pick + duration.page).toBe(6500);
        for (const index of [0, 1, 2, 3, 0]) {
            expect(current.phase).toBe("pool");
            expect(current.previous).toBe(-1);
            current = advance(current, 4, false);
            expect(current.phase).toBe("pick");
            expect(current.index).toBe(index);
            current = advance(current, 4, false);
            expect(current.phase).toBe("page");
            current = advance(current, 4, false);
            expect(current.index).toBe(index);
        }
    });

    it("连续点击只从最近完成的页面复用组件，减少动态效果时直接就位", () => {
        const dashboard = advance(advance(initialStep, 4, false), 4, false);
        const latest = choose(choose(dashboard, 2, false), 3, false);
        expect(latest.previous).toBe(0);
        expect(latest.index).toBe(3);
        expect(advance(latest, 4, false).phase).toBe("page");
        expect(choose(dashboard, 1, true).phase).toBe("page");
    });

    it("首页演示支持手动切换场景，选中后停止轮播", async () => {
        await render(<HomeHero href={slug => `/${slug}`} />);
        await waitFor(() => expect(document.querySelector(".crab-build")?.getAttribute("data-phase")).toBe("page"), { timeout: 4000 });
        expect(document.querySelector(".crab-build input")).toBeNull();
        const chart = screen.getByText("访问趋势");
        const header = screen.getByText("数据概览").closest(".crab-piece");
        const task = screen.getByText("交互走查");
        const product = screen.getByText("陶瓷杯");
        const picked = (node: Element) => node.closest(".crab-piece")?.getAttribute("data-picked");
        expect(picked(chart)).toBe("yes");
        expect(picked(task)).toBe("no");
        await fireEvent.click(screen.getByRole("button", { name: "工作台" }));
        expect(picked(chart)).toBe("no");
        expect(header?.getAttribute("data-shared")).toBe("yes");
        expect(task.closest(".crab-piece")?.getAttribute("data-shared")).toBe("no");
        expect(picked(task)).toBe("yes");
        await fireEvent.click(screen.getByRole("button", { name: "商店" }));
        expect(picked(product)).toBe("yes");
        expect(screen.getByText("商店管理")).toBeTruthy();
        expect(picked(task)).toBe("no");
        expect(screen.getByText("访问趋势")).toBe(chart);
        expect(screen.getByRole("button", { name: "播放动画" })).toBeTruthy();
    });

    it("首屏概览跟随项目草稿，活动视图保留最近创建的项目", async () => {
        await render(<HomeHero href={slug => `/${slug}`} />);
        await waitFor(() => expect(screen.getByRole("button", { name: "试用表单" })).toBeTruthy());
        const preview = within(screen.getByRole("region", { name: "交互组件预览" }));
        await fireEvent.click(screen.getByRole("button", { name: "试用表单" }));
        await waitFor(() => expect(screen.getByRole("region", { name: "交互组件预览" }).querySelector(".crab-build")?.getAttribute("data-phase")).toBe("page"), { timeout: 2500 });
        const input = preview.getByRole("textbox", { name: "示例项目名称" });
        const collaboration = preview.getByRole("switch", { name: "允许团队协作" });
        await fireEvent.click(preview.getByText("团队协作"));
        expect(collaboration.getAttribute("aria-checked")).toBe("false");
        await enterText(input, "组件评审");
        expect(preview.getByText("组件评审")).toBeTruthy();
        await fireEvent.click(preview.getByRole("button", { name: /^创建项目/ }));
        await enterText(input, "下一个项目");
        expect(preview.getByRole("status").textContent).toBe("当前内容尚未创建，上次结果可在活动中查看。");
        await fireEvent.click(preview.getByText("活动"));
        expect(preview.getByText("已创建 · 组件评审")).toBeTruthy();
        await fireEvent.click(preview.getByRole("button", { name: "重置示例" }));
        expect((input as HTMLInputElement).value).toBe("设计协作空间");
        expect(preview.getByText("设计协作空间")).toBeTruthy();
        await fireEvent.click(preview.getByText("活动"));
        expect(preview.getByText("还没有创建项目")).toBeTruthy();
    });

    it("首屏预览可操作，切换明暗和尺寸时保留输入与实例", async () => {
        const children = <HomeHero href={slug => `/${slug}`} />;
        const view = await renderComponent(ConfigProvider, { colorMode: "light", children });
        await waitFor(() => expect(screen.getByRole("button", { name: "试用表单" })).toBeTruthy());
        const preview = screen.getByRole("region", { name: "交互组件预览" });
        await fireEvent.click(screen.getByRole("button", { name: "试用表单" }));
        await waitFor(() => expect(screen.getByRole("region", { name: "交互组件预览" }).querySelector(".crab-build")?.getAttribute("data-phase")).toBe("page"), { timeout: 2500 });
        const input = within(preview).getByRole("textbox", { name: "示例项目名称" });
        await enterText(input, "文档体验");
        await fireEvent.click(within(preview).getByRole("switch", { name: "允许团队协作" }));
        await view.updateProps({ colorMode: "dark", size: "large", children });
        expect(screen.getByRole("textbox", { name: "示例项目名称" })).toBe(input);
        expect((input as HTMLInputElement).value).toBe("文档体验");
        await fireEvent.click(within(preview).getByRole("button", { name: /^创建项目/ }));
        expect(within(preview).getByRole("status").textContent).toBe("已创建「文档体验」，仅自己可见。");
        await enterText(input, "   ");
        expect(within(preview).getByRole("button", { name: /^创建项目/ }).hasAttribute("disabled")).toBe(true);
    });

});
