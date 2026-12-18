import { clock, describe, expect, it, mock } from "@crab-dev/wake/test";
import { renderComponent, screen } from "@crab-dev/wake/test/dom";
import type { PageLoadingProps } from "@crab-dev/wake/docs";
import { Loading } from "../ui/loading.js";
import PageLoading from "../ui/page-loading.js";
import { flushSync } from "@crab-dev/aot-dom";

function props(title = "开始使用", slug = "/guides/getting-started"): PageLoadingProps {
    return {
        site: { title: "Crab UI", description: "组件文档", locale: "zh-CN", basePath: "/handbook/", homeHref: "/handbook/" },
        theme: { theme: "system", resolved: "light", setTheme: mock.fn() },
        route: {
            path: slug,
            page: { slug, title, href: `/handbook${slug}`, description: "安装组件并设置统一外观", status: "stable", draft: false,
                headings: [{ id: "install", title: "安装", depth: 2, href: `/handbook${slug}#install` }] },
            navigate: mock.fn(), href: value => `/handbook/${value.replace(/^\//, "")}`, focusContent: mock.fn(),
        },
    };
}

// Wake's DOM query helper does not infer the implicit article role.
const loadingArticle = () => screen.getByRole("heading", { level: 1 }).closest("article")!;

describe("文档加载过渡", () => {
    it("快速预览不显示或播报骨架，持续等待 300ms 才显示", async () => {
        await clock.fake();
        try {
            const preview = await renderComponent(Loading, { kind: "demo", label: "预览" });
            await clock.advanceBy(299);
            flushSync();
            expect(screen.queryByRole("status")).toBeNull();
            await preview.unmount();
            const fields = await renderComponent(Loading, { kind: "fields", label: "表单" });
            await clock.advanceBy(299);
            flushSync();
            expect(screen.queryByRole("status")).toBeNull();
            await clock.advanceBy(1);
            flushSync();
            expect(screen.getByRole("status").getAttribute("aria-label")).toBe("表单");
            await fields.unmount();
        } finally {
            await clock.restore();
        }
    });

    it("已有首屏正文时只保留首页原有标题，文档路由仍显示加载状态", async () => {
        const intro = document.createElement("div");
        intro.id = "crab-first-view";
        document.body.append(intro);
        try {
            const view = await renderComponent(PageLoading, { ...props("Crab UI", "/") });
            expect(screen.queryByRole("status")).toBeNull();
            expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
            await view.updateProps({ ...props() });
            expect(screen.getByRole("status")).toBeTruthy();
            await view.unmount();
        } finally {
            intro.remove();
        }
    });

    it("先显示真实标题，短暂等待不播报；持续等待只提供一处状态说明", async () => {
        await clock.fake();
        let unmount: (() => Promise<void>) | undefined;
        try {
            const view = await renderComponent(PageLoading, { ...props() });
            unmount = view.unmount;
            const article = loadingArticle();
            const status = screen.getByRole("status");
            expect(screen.getByRole("heading", { name: "开始使用", level: 1 })).toBeTruthy();
            expect(screen.getByText("安装组件并设置统一外观")).toBeTruthy();
            expect(article.getAttribute("aria-busy")).toBe("true");
            expect(status.closest('[aria-busy="true"]')).toBeNull();
            expect(status.textContent?.trim()).toBe("");
            expect(article.getAttribute("data-stage")).toBe("waiting");
            await clock.advanceBy(299);
            flushSync();
            expect(article.getAttribute("data-stage")).toBe("waiting");
            await clock.advanceBy(1);
            flushSync();
            expect(article.getAttribute("data-stage")).toBe("loading");
            expect(screen.getAllByRole("status").length).toBe(1);
            expect(status.textContent).toContain("正在准备“开始使用”的内容");
            expect(article.querySelector('.crab-docs-page-load-body')?.getAttribute("aria-hidden")).toBe("true");
            expect(article.querySelectorAll("a, button, [tabindex]").length).toBe(0);
            await clock.advanceBy(5700);
            flushSync();
            expect(article.getAttribute("data-stage")).toBe("slow");
            expect(status.textContent).toContain("准备好后会自动显示");
            expect(status.textContent).toContain("导航或搜索");
            expect(screen.queryByRole("alert")).toBeNull();
        } finally {
            await unmount?.();
            await clock.restore();
        }
    });

    it("等待期间切换目标会重新计时，离开加载态后清理所有延迟任务", async () => {
        await clock.fake();
        let unmount: (() => Promise<void>) | undefined;
        try {
            const view = await renderComponent(PageLoading, { ...props() });
            unmount = view.unmount;
            await clock.advanceBy(5900);
            flushSync();
            await view.updateProps({ ...props("LineEdit 单行输入框", "/components/rc-line-edit") });
            expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("LineEdit 单行输入框");
            expect(loadingArticle().getAttribute("data-stage")).toBe("waiting");
            expect(document.querySelector(".crab-docs-page-load-artwork")).toBeTruthy();
            await clock.advanceBy(100);
            flushSync();
            expect(loadingArticle().getAttribute("data-stage")).toBe("waiting");
            expect(screen.getByRole("status").textContent?.trim()).toBe("");
            await view.unmount();
            unmount = undefined;
            await clock.advanceBy(6000);
            flushSync();
            expect(document.querySelector(".crab-docs-page-placeholder")).toBeNull();
        } finally {
            await unmount?.();
            await clock.restore();
        }
    });

    it("无页面元数据时使用站点名称，不伪造正文入口或目录链接", async () => {
        const state = props();
        const view = await renderComponent(PageLoading, { ...state, route: { ...state.route, page: null } });
        try {
            expect(screen.getByRole("heading", { name: "Crab UI", level: 1 })).toBeTruthy();
            expect(document.querySelector(".crab-docs-page-load-outline")).toBeNull();
            expect(screen.queryByRole("link")).toBeNull();
        } finally { await view.unmount(); }
    });
});
