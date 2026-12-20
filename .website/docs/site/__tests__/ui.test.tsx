import { componentInfo } from "../../_generated/component-info.js";
import { stability } from "../../_generated/stability.js";
import { beforeAll, describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen, waitFor } from "@crab-dev/wake/test/dom";
import { createContext, useEffect, useState, useContext, flushSync, type Child } from "@crab-dev/aot-dom";
import type { CommonProps, DemoProps, SearchState } from "@crab-dev/wake/docs";
import { useConfig } from "@crab-dev/rc-config-provider";
import ApiPanel from "../apiPanel.js";
import { SITE_DESIGN_STORAGE_KEY } from "../siteContext.js";
import { consumeDocumentRecovery, rememberDocumentRecovery } from "../ui/document-recovery.js";
import { SearchReturnFocusContext } from "../ui/search-return-focus.js";

// Keep delayed content mounting after open, plus controlled close semantics.
mock.module("@crab-dev/rc-dialog", () => ({
    __esModule: true,
    default: function DialogFixture({ ref, title, children, open, className, onKeyDown }: import("@crab-dev/rc-dialog").DialogProps) {
        const [mounted, setMounted] = useState(open);
        useEffect(() => { if (open) setMounted(true); });
        return <dialog ref={ref} role="dialog" open={open} className={className} onKeyDown={onKeyDown}
            onClose={() => setMounted(false)}
            aria-label={typeof title === "string" ? title : "对话框"}>
            {mounted && children}
        </dialog>;
    },
}));

// 仅替换动画与布局；保留 Drawer 的取消回调和退出完成 close 事件。
mock.module("@crab-dev/rc-drawer", () => ({
    __esModule: true,
    default: ({ open, onOpenChange, onKeyDown, children }: import("@crab-dev/rc-drawer").DrawerProps) => (
        <dialog role="dialog" open={open} aria-label="文档导航" onKeyDown={onKeyDown} onCancel={(event) => onOpenChange?.(false, { reason: "escape", event })}>
            {children}
        </dialog>
    ),
}));

type DropdownFixtureValue = import("@crab-dev/rc-dropdown-container").DropdownContextValue;
const DropdownFixtureContext = createContext<DropdownFixtureValue | null>(null);
let dropdownReference: HTMLElement | null = null;
let dropdownMounts = 0;

// ThemeSwitch tests its own keyboard and selection behavior; floating geometry is covered by rc-dropdown-container.
mock.module("@crab-dev/rc-dropdown-container", () => ({
    __esModule: true,
    default: function DropdownFixture({ children, overlay, defaultOpen }: { children: Child; overlay: Child; defaultOpen?: boolean }) {
        dropdownMounts++;
        const [open, setOpen] = useState(defaultOpen ?? false);
        const value: DropdownFixtureValue = {
            state: { get open() { return open; } },
            dispatch: (action) => setOpen(action.payload),
            refs: { setReference: (element) => { dropdownReference = element; } },
        };
        return <DropdownFixtureContext.Provider value={value}>{children}{open && overlay}</DropdownFixtureContext.Provider>;
    },
    useDropdownContext: () => {
        const value = useContext(DropdownFixtureContext);
        if (!value) throw new Error("Dropdown fixture is missing its provider");
        return value;
    },
}));

let UI: typeof import("../ui.js");
beforeAll(async () => {
    UI = await mock.import<typeof import("../ui.js")>("../ui.js");
    if (!window.matchMedia)
        Object.defineProperty(window, "matchMedia", {
            configurable: true,
            value: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
        });
});

function common(): CommonProps {
    return {
        site: {
            title: "Crab UI",
            description: "组件文档",
            locale: "zh-CN",
            basePath: "/handbook/",
            homeHref: "/handbook/",
        },
        route: {
            path: "/components/rc-button",
            page: null,
            href: (slug) => `/handbook/${slug.replace(/^\//, "")}`,
            navigate: mock.fn(),
            focusContent: mock.fn(),
        },
        theme: { theme: "system", resolved: "light", setTheme: mock.fn() },
    };
}

function searchState(overrides: Partial<SearchState> = {}): SearchState {
    return {
        open: true,
        query: "button",
        results: [
            {
                slug: "/components/rc-button",
                title: "Button 按钮",
                detail: "触发操作",
                kind: "component",
                href: "/handbook/components/rc-button",
            },
        ],
        activeIndex: 0,
        loading: false,
        error: null,
        shortcut: "Ctrl K",
        setOpen: mock.fn(),
        setQuery: mock.fn(),
        setActiveIndex: mock.fn(),
        select: mock.fn(),
        ...overrides,
    };
}

async function click(name: string) {
    await fireEvent.click(screen.getByRole("button", { name }));
}

// The drawer enters the browser's top layer after mounting its navigation.
const afterDrawerMount = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

function designPreference(initial: string | null = null, unavailable = false) {
    const previous = Object.getOwnPropertyDescriptor(window, "localStorage");
    const entries = new Map<string, string>();
    if (initial !== null) entries.set(SITE_DESIGN_STORAGE_KEY, initial);
    const storage = {
        getItem: mock.fn((key: string) => {
            if (unavailable) throw new Error("Storage unavailable");
            return entries.get(key) ?? null;
        }),
        setItem: mock.fn((key: string, value: string) => { entries.set(key, value); }),
    };
    Object.defineProperty(window, "localStorage", { configurable: true, value: storage });
    return { storage, restore: () => {
        if (previous) Object.defineProperty(window, "localStorage", previous);
        else Reflect.deleteProperty(window, "localStorage");
    } };
}

function CurrentDocumentConfig() {
    const { designSystem: design, colorMode: theme } = useConfig();
    return <output aria-label="当前组件配置">{design}:{theme}</output>;
}

function DocumentRecoveryFixture({ deferred = false, reloaded = false }: { readonly deferred?: boolean; readonly reloaded?: boolean }) {
    const [stage, setStage] = useState<"error" | "waiting" | "ready">(reloaded ? "ready" : "error");
    const initial = common();
    const page = { slug: "/guides/getting-started", title: "开始使用", href: "/handbook/guides/getting-started",
        description: "安装组件", status: "stable", draft: false, headings: [] };
    const state = { ...initial, route: { ...initial.route, path: page.slug, page } };
    return <UI.Layout {...state} header={<button type="button" onClick={() => setStage("ready")}>继续操作导航</button>}
        navigation={null} mobileNavigation={null} tableOfContents={null} searchDialog={null}>
        <main tabIndex={-1}>{stage === "error"
            ? <UI.PageError {...state} error="加载中断" retry={() => setStage(deferred ? "waiting" : "ready")} />
            : stage === "waiting" ? <UI.PageLoading {...state} />
                : <UI.Page key={page.slug} {...state} page={page} breadcrumbs={[]} previous={null} next={null}><p>文档正文</p></UI.Page>}
        </main>
    </UI.Layout>;
}

describe("文档外观", () => {
    it("旧偏好不影响 Crab UI，菜单仅保留三种明暗选项", async () => {
        const preference = designPreference("macos");
        const state = common();
        try {
            await render(<UI.Root {...state}>
                <UI.Header {...state} search={searchState({ open: false })} mobileNavigation={{ open: false, setOpen: mock.fn() }} />
                <CurrentDocumentConfig />
            </UI.Root>);
            expect(document.documentElement.dataset.crabDesign).toBe("crab");
            expect(screen.getByLabelText("当前组件配置").textContent).toBe("crab:light");
            await click("文档外观：跟随系统");
            await waitFor(() => expect(screen.getByRole("menu", { name: "文档外观" })).toBeTruthy());
            expect(screen.queryByRole("group", { name: "设计体系" })).toBeNull();
            expect(screen.getAllByRole("menuitemradio")).toHaveLength(3);
            await fireEvent.click(screen.getByRole("menuitemradio", { name: "深色" }));
            expect(state.theme.setTheme).toHaveBeenCalledWith("dark");
        } finally { preference.restore(); }
    });
    it("不可用的持久化偏好不会阻止默认风格和交互", async () => {
        const preference = designPreference(null, true);
        try {
            await render(<UI.Root {...common()}><CurrentDocumentConfig /></UI.Root>);
            expect(screen.getByLabelText("当前组件配置").textContent).toBe("crab:light");
        } finally { preference.restore(); }
    });
});

describe("Wake 文档展示适配器", () => {
    it("搜索输入延后挂载时，每次打开都能直接输入", async () => {
        const state = common();
        const search = searchState({ open: false });
        const view = await renderComponent(UI.SearchDialog, { ...state, search });
        for (let attempt = 0; attempt < 3; attempt++) {
            await view.updateProps({ ...state, search: { ...search, open: true } });
            await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("combobox")));
            await view.updateProps({ ...state, search });
        }
    });

    it("跳过导航入口聚焦当前正文并具有对应锚点", async () => {
        const state = common();
        await render(<UI.Layout {...state} header={null} navigation={null} tableOfContents={null}
            mobileNavigation={null} searchDialog={null}><main role="main" tabIndex={-1}>正文</main></UI.Layout>);
        const skip = screen.getByRole("link", { name: "跳到主要内容" });
        expect(document.getElementById(skip.getAttribute("href")!.slice(1))).toBeTruthy();
        await fireEvent.click(skip);
        expect(document.activeElement).toBe(screen.getByRole("main"));
    });
    it("版本与质量详情遵循组件评级，gzip 体积位于版本和安装命令之间", async () => {
        await render(<UI.Page {...common()} page={{ slug: "/components/rc-hooks", href: "/handbook/components/rc-hooks",
            title: "Hooks 通用钩子", description: "", status: "stable", draft: false, headings: [] }}
            breadcrumbs={[]} previous={null} next={null}><p>内容</p></UI.Page>);
        await waitFor(() => expect(screen.getByText(/^\d+\.\d{2} KB gzip$/)).toBeTruthy());
        const size = screen.getByText(/^\d+\.\d{2} KB gzip$/);
        expect(size.previousElementSibling?.textContent).toMatch(/^v\d+\./);
        const trigger = size.previousElementSibling!;
        expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
        await fireEvent.click(trigger);
        const detail = await screen.findByRole("dialog", { name: /Hooks.*质量详情/ });
        expect(detail.textContent).toContain("@crab-dev/rc-hooks");
        const info = componentInfo["rc-hooks"];
        expect(detail.textContent).toContain("@" + info.tag);
        if (info.planned) expect(detail.textContent).toContain("计划版本 v" + info.planned);
        expect(detail.textContent).toContain("分支覆盖率");
        const active = detail.querySelectorAll('[aria-current="step"]');
        expect(active.length).toBe(1);
        expect(active[0].textContent?.toLowerCase()).toBe(componentInfo["rc-hooks"].status);
        expect(detail.textContent).toContain(`晋级 ${stability["rc-hooks"].next} 的条件`);
        expect(detail.querySelector('[aria-label="已满足"] svg')).toBeTruthy();
        expect(detail.querySelector('[aria-label="待验证"] svg')).toBeTruthy();
        expect(detail.querySelectorAll("a").length).toBe(2);
        expect(detail.querySelector('a[href$="guides/stability-report"]')).toBeTruthy();
        await fireEvent.click(screen.getByText("性能报告"));
        expect(detail.textContent).toContain("交替更新闭包并调用回调");
        expect(detail.textContent).toContain("生命周期检测");
        expect(detail.querySelector('a[href$="guides/performance-detail#rc-hooks"]')).toBeTruthy();
        expect(detail.querySelector('a[href$="guides/performance-report"]')).toBeTruthy();
        await fireEvent.click(screen.getByText("稳定性详情"));
        expect(detail.textContent).toContain("分支覆盖率");
        expect(size.previousElementSibling?.textContent).toContain(info.planned ?? info.version);
        expect(size.nextElementSibling).toBe(screen.getByRole("button", { name: "复制安装命令" }));
    });

    it("组件页可直接复制包名，剪贴板不可用时保留手动复制入口", async () => {
        const previous = Object.getOwnPropertyDescriptor(navigator, "clipboard");
        let copied = "";
        try {
            Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
            await render(<UI.Page {...common()} page={{ slug: "/components/rc-hooks", href: "/handbook/components/rc-hooks",
                title: "Hooks 通用钩子", description: "", status: "stable", draft: false, headings: [] }}
                breadcrumbs={[]} previous={null} next={null}><p>内容</p></UI.Page>);
            const copy = screen.getByRole("button", { name: "复制包名 @crab-dev/rc-hooks" });
            await fireEvent.click(copy);
            expect(screen.getByText("请手动复制包名")).toBeTruthy();
            expect(screen.getByText("@crab-dev/rc-hooks")).toBeTruthy();
            Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
                writeText: async (text: string) => { copied = text; },
            } });
            await fireEvent.click(copy);
            expect(copied).toBe("@crab-dev/rc-hooks");
            expect(screen.getByText("已复制")).toBeTruthy();
            expect(screen.getByText(/^v\d+\.\d+\.\d+/)).toBeTruthy();
            await fireEvent.click(screen.getByRole("button", { name: "复制安装命令" }));
            const info = componentInfo["rc-hooks"];
            expect(info.tag).toBe("experimental");
            expect(copied).toBe("yarn add @crab-dev/rc-hooks@experimental");
            expect(screen.getByText(/^v\d+\.\d+\.\d+/).textContent).toContain(info.planned ?? info.version);
        } finally {
            if (previous) Object.defineProperty(navigator, "clipboard", previous);
            else Reflect.deleteProperty(navigator, "clipboard");
        }
    });
    it("没有原型的组件只展示预览和 API，默认显示组件预览", async () => {
        const href = "/handbook/components/rc-hooks";
        await render(<UI.Page {...common()} page={{ slug: "/components/rc-hooks", href,
            title: "Hooks", description: "", status: "stable", draft: false,
            headings: [{ id: "api", title: "API", depth: 2, href: href + "#api" }] }}
            breadcrumbs={[]} previous={null} next={null}><p>内容</p></UI.Page>);
        expect(screen.queryByRole("navigation", { name: "组件快捷入口" })).toBeNull();
        const title = screen.getByRole("heading", { name: "Hooks" });
        const name = screen.getByText("@crab-dev/rc-hooks");
        expect(title.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(screen.queryByText("组件文档")).toBeNull();
        expect(screen.getAllByRole("tab").map(tab => tab.textContent)).toEqual(["组件预览", "API"]);
        expect(screen.getByRole("tab", { name: "组件预览" }).getAttribute("aria-selected")).toBe("true");
        expect(screen.queryByRole("link", { name: "API" })).toBeNull();
    });
    it("原型、组件预览、API 按顺序排列，切换不丢失示例草稿", async () => {
        const href = "/handbook/components/rc-alert";
        await render(<UI.Page {...common()} page={{ slug: "/components/rc-alert", href,
            title: "Alert", description: "", status: "stable", draft: false,
            headings: [{ id: "api", title: "API", depth: 2, href: href + "#api" }] }}
            breadcrumbs={[]} previous={null} next={null}><input aria-label="示例草稿" /><ApiPanel><h2 id="api">属性参考</h2></ApiPanel></UI.Page>);
        expect(screen.getAllByRole("tab").map(tab => tab.textContent)).toEqual(["设计原型", "组件预览", "API"]);
        const input = screen.getByRole("textbox", { name: "示例草稿" });
        await fireEvent.click(screen.getByRole("tab", { name: "API" }));
        expect(screen.getByRole("tab", { name: "API" }).getAttribute("aria-selected")).toBe("true");
        expect(input.closest('[role="tabpanel"]')?.hasAttribute("hidden")).toBe(true);
        expect(screen.getByText("属性参考").closest('[role="tabpanel"]')?.hasAttribute("hidden")).toBe(false);
        await fireEvent.click(screen.getByRole("tab", { name: "组件预览" }));
        expect(screen.getByRole("textbox", { name: "示例草稿" })).toBe(input);
    });
    it("搜索同一组件属性时即使导航只写入历史记录，也切换到 API 面板", async () => {
        const state = common();
        const href = "/handbook/components/rc-button";
        const search = searchState({
            query: "Button appearance",
            results: [{ ...searchState().results[0]!, title: "appearance", detail: "Button 按钮",
                slug: "/components/rc-button#api-ButtonGroupProps", kind: "属性" }],
            select: mock.fn((slug: string) => window.history.pushState(null, "", state.route.href(slug))),
        });
        const previous = window.location.href;
        try {
            window.history.pushState(null, "", href + "#demo-basic");
            await render(<>
                <UI.Page {...state} page={{ slug: state.route.path, href, title: "Button", description: "", status: "stable",
                    draft: false, headings: [{ id: "api", title: "API", depth: 2, href: href + "#api" }] }}
                    breadcrumbs={[]} previous={null} next={null}>
                    <ApiPanel><h2 id="api">属性参考</h2><p id="api-ButtonProps-appearance">按钮外观</p></ApiPanel>
                </UI.Page>
                <UI.SearchDialog {...state} route={{ ...state.route, path: state.route.path + "#demo-basic" }} search={search} />
            </>);
            await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
            expect(search.select).toHaveBeenCalledWith("/components/rc-button#api-ButtonProps-appearance");
            expect(screen.getByRole("tab", { name: "API" }).getAttribute("aria-selected")).toBe("true");
        } finally {
            window.history.replaceState(null, "", previous);
        }
    });

    it("从全局令牌预览跳到真实的工作台示例章节，保留部署前缀", async () => {
        const href = "/handbook/components/rc-token-global";
        const examples = href + "#工作台示例";
        await render(<UI.Page {...common()} page={{ slug: "/components/rc-token-global", href,
            title: "Global Tokens 全局令牌", description: "", status: "stable", draft: false,
            headings: [{ id: "基础示例", title: "基础示例", depth: 2, href: href + "#基础示例" },
                { id: "工作台示例", title: "工作台示例", depth: 2, href: examples }] }}
            breadcrumbs={[]} previous={null} next={null}><p>内容</p></UI.Page>);
        expect(screen.getByRole("link", { name: "全部示例" }).getAttribute("href")).toBe(examples);
    });
    it("正文旧链接补部署前缀并保留查询和锚点，不改示例内部链接", async () => {
        const state = common();
        await render(
            <UI.Page
                {...state}
                page={{
                    slug: "/guides/start",
                    title: "入门",
                    href: "/handbook/guides/start",
                    description: "",
                    status: "stable",
                    draft: false,
                    headings: [],
                }}
                breadcrumbs={[]}
                previous={null}
                next={null}
            >
                <p>
                    <a href="/components/rc-button/workbench/?demo=basic#source">旧工作台</a>
                </p>
                <div data-wake-demo>
                    <a href="/demo-route">示例导航</a>
                </div>
            </UI.Page>,
        );
        expect(screen.getByRole("link", { name: "旧工作台" }).getAttribute("href")).toBe(
            "/handbook/components/rc-button/workbench/?demo=basic#source",
        );
        expect(screen.getByRole("link", { name: "示例导航" }).getAttribute("href")).toBe(
            "/demo-route",
        );
    });
    for (const direction of ["ltr", "rtl"] as const) {
        it(`table ${direction} 焦点完整显露链接且不改纵向位置或示例`, async () => {
            const state = common();
            const link = <a href="#target" style={{ outlineStyle: "solid", outlineWidth: "2px", outlineOffset: "3px" }}>目标链接</a>;
            await render(<UI.Page {...state} page={{ slug: "/guides/focus", title: "焦点", href: "/handbook/guides/focus",
                description: "", status: "stable", draft: false, headings: [] }} breadcrumbs={[]} previous={null} next={null}>
                <div className="table-scroll" dir={direction}><table><tbody><tr><td>{link}</td></tr></tbody></table></div>
                <div data-wake-demo className="crab-docs-prose"><div className="table-scroll"><a href="#demo">独立示例</a></div></div>
            </UI.Page>);
            const anchor = screen.getByRole("link", { name: "目标链接" });
            const port = anchor.closest<HTMLElement>(".table-scroll")!;
            let x = 214;
            let width = 94;
            const scroll = mock.fn((options: ScrollToOptions) => { x -= options.left ?? 0; });
            Object.defineProperties(port, {
                clientLeft: { configurable: true, value: 2 },
                clientWidth: { configurable: true, value: 257 },
                scrollWidth: { configurable: true, value: 600 },
                scrollTop: { configurable: true, value: 37 },
                scrollBy: { configurable: true, value: scroll },
                getBoundingClientRect: { configurable: true, value: () => new globalThis.DOMRect(10, 100, 261, 60) },
            });
            Object.defineProperty(anchor, "getBoundingClientRect", {
                configurable: true, value: () => new globalThis.DOMRect(x, 105, width, 40),
            });
            flushSync(() => { anchor.focus(); });
            expect(document.activeElement).toBe(anchor);
            expect(anchor.getBoundingClientRect().right + 5).toBeLessThanOrEqual(269);
            expect(port.scrollTop).toBe(37);
            expect(scroll).toHaveBeenCalledWith({ left: 44, behavior: "instant" });
            scroll.clear();
            flushSync(() => { anchor.blur(); anchor.focus(); });
            expect(scroll).not.toHaveBeenCalled();
            x = -20;
            flushSync(() => { anchor.blur(); anchor.focus(); });
            expect(anchor.getBoundingClientRect().left - 5).toBeGreaterThanOrEqual(12);
            expect(port.scrollTop).toBe(37);
            width = 400;
            x = direction === "rtl" ? -150 : 150;
            anchor.style.direction = direction;
            flushSync(() => { anchor.blur(); anchor.focus(); });
            expect(direction === "rtl" ? anchor.getBoundingClientRect().right + 5
                : anchor.getBoundingClientRect().left - 5).toBe(direction === "rtl" ? 269 : 12);
            expect(port.scrollTop).toBe(37);
            scroll.clear();
            const demo = screen.getByRole("link", { name: "独立示例" });
            Object.defineProperties(demo.parentElement!, {
                clientLeft: { configurable: true, value: 0 },
                clientWidth: { configurable: true, value: 257 },
                scrollWidth: { configurable: true, value: 600 },
                scrollBy: { configurable: true, value: scroll },
                getBoundingClientRect: { configurable: true, value: () => new globalThis.DOMRect(12, 100, 257, 60) },
            });
            Object.defineProperty(demo, "getBoundingClientRect", {
                configurable: true, value: () => new globalThis.DOMRect(300, 105, 94, 40),
            });
            flushSync(() => { demo.focus(); });
            expect(document.activeElement).toBe(demo);
            expect(scroll).not.toHaveBeenCalled();
        });
    }
    it("导航保留部署前缀、修饰键与 Wake 回调", async () => {
        const state = common();
        const onNavigate = mock.fn();
        const toggleSection = mock.fn();
        await render(
            <UI.Navigation
                {...state}
                current="/components/rc-button"
                onNavigate={onNavigate}
                toggleSection={toggleSection}
                groups={[
                    {
                        id: "components",
                        title: "组件",
                        pages: [],
                        sections: [
                            {
                                id: "inputs",
                                title: "输入",
                                expanded: true,
                                active: true,
                                pages: [
                                    {
                                        slug: "/components/rc-button",
                                        title: "Button",
                                        href: "/handbook/components/rc-button",
                                    },
                                ],
                            },
                        ],
                    },
                ]}
            />,
        );
        await waitFor(() => expect(screen.getByRole("link", { name: "Button" })).toBeTruthy());
        const link = screen.getByRole("link", { name: "Button" });
        expect(link.getAttribute("href")).toBe("/handbook/components/rc-button");
        expect(link.getAttribute("aria-current")).toBe("page");
        const section = screen.getByRole("button", { name: "输入" });
        expect(section.getAttribute("aria-expanded")).toBe("true");
        expect(section.textContent).toBe("输入");
        expect(
            document.getElementById(section.getAttribute("aria-controls")!)?.contains(link),
        ).toBe(true);
        await fireEvent.click(link, { ctrlKey: true });
        expect(onNavigate).not.toHaveBeenCalled();
        await fireEvent.click(link);
        expect(onNavigate).toHaveBeenCalledWith("/components/rc-button");
        await click("输入");
        expect(toggleSection).toHaveBeenCalledWith("inputs");
    });

    it("目录方向键跳过收起内容并保持导航选择不变", async () => {
        const state = common();
        const onNavigate = mock.fn();
        await render(<UI.Navigation {...state} current="/first" onNavigate={onNavigate} toggleSection={mock.fn()}
            groups={[{ id: "components", title: "组件", pages: [
                { slug: "/first", href: "/first", title: "起始页" },
            ], sections: [
                { id: "closed", title: "收起分类", expanded: false, active: false, pages: [{ slug: "/hidden", href: "/hidden", title: "隐藏页" }] },
                { id: "open", title: "展开分类", expanded: true, active: false, pages: [{ slug: "/last", href: "/last", title: "末尾页" }] },
            ] }]} />);
        const collapsed = screen.getByRole("button", { name: "收起分类" });
        flushSync(() => collapsed.focus());
        await fireEvent.keyDown(collapsed, { key: "ArrowDown" });
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "展开分类" }));
        await fireEvent.keyDown(document.activeElement!, { key: "End" });
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "末尾页" }));
        await fireEvent.keyDown(document.activeElement!, { key: "Home" });
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "起始页" }));
        expect(onNavigate).not.toHaveBeenCalled();
    });

    it("组件侧栏可按用途分组，输入中文时只保留匹配的组件", async () => {
        const groups = [{ id: "components", title: "组件", pages: [], sections: [{
            id: "base", title: "基础组件", expanded: true, active: false,
            pages: ["Button 按钮", "Select 选择器"].map(title => {
                const slug = "/components/rc-" + title.split(" ")[0]!.toLowerCase();
                return { slug, title, href: slug };
            }),
        }] }];
        await render(<UI.Navigation {...common()} groups={groups} current="/" onNavigate={mock.fn()} toggleSection={mock.fn()} />);
        expect(screen.queryByRole("textbox", { name: "筛选组件" })).toBeNull();
        await click("按用途分类");
        expect(screen.getByRole("button", { name: "数据录入" })).toBeTruthy();
        const trigger = screen.getByRole("button", { name: "筛选组件" });
        await fireEvent.click(trigger);
        const input = screen.getByRole("textbox", { name: "筛选组件" }) as HTMLInputElement;
        expect(document.activeElement).toBe(input);
        input.value = "按钮";
        await fireEvent.input(input);
        expect(screen.getByRole("link", { name: "Button 按钮" })).toBeTruthy();
        expect(screen.queryByRole("link", { name: "Select 选择器" })).toBeNull();
        input.value = "";
        await fireEvent.input(input);
        expect(screen.getByRole("link", { name: "Select 选择器" })).toBeTruthy();
        input.value = "select";
        await fireEvent.input(input);
        expect(screen.queryByRole("link", { name: "Button 按钮" })).toBeNull();
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(screen.queryByRole("textbox", { name: "筛选组件" })).toBeNull();
        expect(screen.getByRole("link", { name: "Button 按钮" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "按用途分类" }).getAttribute("aria-pressed")).toBe("true");
        expect(document.activeElement).toBe(trigger);
    });

    it("导航收起时保留动画容器并立即移除其中的交互", async () => {
        const state = common();
        const groups = (expanded: boolean) => [{
            id: "components", title: "组件", pages: [], sections: [{
                id: "inputs", title: "输入", expanded, active: false,
                pages: [{ slug: "/button", href: "/button", title: "Button" }],
            }],
        }];
        const props = { ...state, current: "/", onNavigate: mock.fn(), toggleSection: mock.fn() };
        const view = await renderComponent(UI.Navigation, { ...props, groups: groups(true) });
        const toggle = screen.getByRole("button", { name: "输入" });
        const region = document.getElementById(toggle.getAttribute("aria-controls")!);
        const link = screen.getByRole("link", { name: "Button" });
        await view.updateProps({ ...props, groups: groups(false) });
        expect(region?.contains(link)).toBe(true);
        expect(region?.hasAttribute("inert")).toBe(true);
        expect(region?.getAttribute("aria-hidden")).toBe("true");
        expect(toggle.getAttribute("aria-expanded")).toBe("false");
        await view.updateProps({ ...props, groups: groups(true) });
        expect(region?.hasAttribute("inert")).toBe(false);
        await fireEvent.click(link);
        expect(props.onNavigate).toHaveBeenCalledWith("/button");
    });

    it("主导航使用真实链接，侧栏和选中态跟随路由，展示页释放侧栏空间", async () => {
        const state = common();
        const groups = [
            { id: "project", title: "项目", pages: [
                { slug: "/guides/getting-started", href: "/handbook/guides/getting-started", title: "快速开始" },
                { slug: "/learn/components", href: "/handbook/learn/components", title: "组件目录" },
            ], sections: [] },
            { id: "components", title: "组件", pages: [], sections: [{ id: "inputs", title: "输入", expanded: true, active: false,
                pages: [{ slug: "/components/rc-radio", href: "/handbook/components/rc-radio", title: "Radio" }] }] },
        ];
        const children = <main><input aria-label="未提交的内容" defaultValue="保留草稿" /></main>;
        const layout = (path: string) => ({
            ...state, route: { ...state.route, path }, children,
            header: <UI.Header key="header" {...state} route={{ ...state.route, path }} search={searchState({ open: false })}
                mobileNavigation={{ open: false, setOpen: mock.fn() }} />,
            tableOfContents: null, mobileNavigation: null, searchDialog: null,
            navigation: <UI.Navigation key="navigation" {...state} groups={groups} current={path}
                toggleSection={mock.fn()} onNavigate={state.route.navigate} />,
        });
        const view = await renderComponent(UI.Layout, layout("/guides/getting-started"));
        expect(screen.getByRole("link", { name: "Crab UI" }).textContent).not.toContain("ALPHA");
        expect(screen.queryByRole("note", { name: "Alpha 预览版" })).toBeNull();
        const rail = screen.getByRole("navigation", { name: "主导航" });
        const category = (name: string) => Array.from(rail.querySelectorAll("a")).find(link => link.textContent === name)!;
        const draft = screen.getByRole("textbox", { name: "未提交的内容" });
        expect(category("开始").getAttribute("aria-current")).toBe("true");
        expect(Array.from(rail.querySelectorAll("a"), link => link.textContent)).toEqual(["开始", "组件"]);
        for (const [label, slug] of [["开始", "/guides/getting-started"], ["组件", "/learn/components"]]) {
            expect(category(label).getAttribute("href")).toBe("/handbook" + slug);
            expect(category(label).hasAttribute("aria-expanded")).toBe(false);
        }
        await fireEvent.click(category("组件"), { ctrlKey: true });
        expect(state.route.navigate).not.toHaveBeenCalled();
        await fireEvent.click(category("组件"));
        expect(state.route.navigate).toHaveBeenCalledWith("/learn/components");
        expect(category("开始").getAttribute("data-active")).toBe("true");
        await view.updateProps(layout("/learn/components"));
        expect(document.querySelector(".crab-docs-layout")?.getAttribute("data-navigation-open")).toBe("false");
        await view.updateProps(layout("/components/rc-radio"));
        expect(screen.getByRole("navigation", { name: "主导航" })).toBe(rail);
        expect(category("组件").getAttribute("data-active")).toBe("true");
        expect(category("开始").hasAttribute("aria-current")).toBe(false);
        expect(document.querySelector(".crab-docs-layout")?.getAttribute("data-navigation-open")).toBe("true");
        expect(screen.getByRole("link", { name: "Radio" }).getAttribute("aria-current")).toBe("page");
        expect(screen.getByRole("textbox", { name: "未提交的内容" })).toBe(draft);
        await view.updateProps(layout("/"));
        expect(document.querySelector(".crab-docs-layout")?.getAttribute("data-navigation-open")).toBe("false");
    });
    it("顶栏的仓库和外观图标提供可访问名称与悬停提示", async () => {
        const before = dropdownMounts;
        const state = common();
        const repositoryUrl = "https://github.com/hotlif/crab-dev";
        await render(<UI.Header {...state} site={{ ...state.site, repositoryUrl }} search={searchState()}
            mobileNavigation={{ open: false, setOpen: mock.fn() }} />);
        const repository = screen.getByRole("link", { name: "GitHub" });
        expect(repository.getAttribute("href")).toBe(repositoryUrl);
        expect(repository.getAttribute("title")).toBe("GitHub");
        expect(repository.textContent).toBe("");
        expect(dropdownMounts).toBe(before);
        const theme = screen.getByRole("button", { name: "文档外观：跟随系统" });
        expect(theme.getAttribute("title")).toBe("外观：跟随系统");
        expect(theme.textContent).toBe("");
    });

    it("顶栏将搜索、移动菜单和主题操作交回 Wake", async () => {
        const state = common();
        const search = searchState();
        const mobileNavigation = { open: false, setOpen: mock.fn() };
        await render(<UI.Header {...state} search={search} mobileNavigation={mobileNavigation} />);
        expect(screen.queryByRole("link", { name: "设计语言" })).toBeNull();
        expect(screen.getByRole("link", { name: "组件" }).getAttribute("href")).toBe("/handbook/learn/components");
        const glyph = screen.getByRole("button", { name: "搜索文档" }).querySelector("svg");
        expect(glyph?.getAttribute("fill")).toBe("none");
        expect(glyph?.getAttribute("stroke")).toBe("currentColor");
        await click("搜索文档");
        expect(search.setOpen).toHaveBeenCalledWith(true);
        await click("导航");
        expect(mobileNavigation.setOpen).toHaveBeenCalledWith(true);
        const initial = screen.getByRole("button", { name: "文档外观：跟随系统" });
        expect(initial.getAttribute("aria-expanded")).toBe("false");
        await fireEvent.click(initial);
        await waitFor(() => expect(screen.getByRole("menu", { name: "文档外观" })).toBeTruthy());
        const themeControl = screen.getByRole("button", { name: "文档外观：跟随系统" });
        // The dropdown must be able to find its real return-focus target inside
        // its DOM reference, including the document-capture Escape path.
        expect(dropdownReference?.contains(themeControl)).toBe(true);
        expect(dropdownReference?.getAttribute("aria-hidden")).not.toBe("true");
        expect(themeControl.getAttribute("aria-expanded")).toBe("true");
        const currentTheme = screen.getByRole("menuitemradio", { name: /跟随系统/ });
        await fireEvent.keyDown(currentTheme, { key: "ArrowUp" });
        const darkTheme = screen.getByRole("menuitemradio", { name: "深色" });
        expect(document.activeElement).toBe(darkTheme);
        await fireEvent.click(darkTheme);
        expect(state.theme.setTheme).toHaveBeenCalledWith("dark");
        expect(themeControl.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(themeControl);
        await fireEvent.keyDown(themeControl, { key: "ArrowDown" });
        await fireEvent.keyDown(screen.getByRole("menuitemradio", { name: /跟随系统/ }), { key: "Escape" });
        expect(screen.queryByRole("menu", { name: "文档外观" })).toBeNull();
        expect(document.activeElement).toBe(themeControl);
    });

    it("页内目录保留三级标题并定位当前段落", async () => {
        const base = common();
        const state = { ...base, route: { ...base.route, path: "/handbook/guides/accessibility" } };
        const navigate = mock.fn();
        const headings = [
            { id: "states", title: "控件状态总表", depth: 2, href: "/handbook/guides/accessibility#states" },
            { id: "error-focus", title: "错误与聚焦", depth: 3, href: "/handbook/guides/accessibility#error-focus" },
        ];
        const view = await renderComponent(UI.TableOfContents, { ...state, headings, activeId: "states", navigate, variant: "desktop" });
        const anchor = screen.getByRole("link", { name: "控件状态总表" });
        expect(anchor.getAttribute("href")).toBe("/handbook/guides/accessibility#states");
        expect(anchor.getAttribute("aria-current")).toBe("location");
        expect(screen.getByRole("link", { name: "错误与聚焦" })).toBeTruthy();
        await fireEvent.click(anchor, { ctrlKey: true });
        expect(navigate).not.toHaveBeenCalled();
        await fireEvent.click(anchor);
        expect(navigate).toHaveBeenCalledWith("states");
        await view.updateProps({ ...state, headings, activeId: "error-focus", navigate, variant: "desktop" });
        expect(screen.getByRole("link", { name: "错误与聚焦" }).getAttribute("aria-current")).toBe("location");
        await view.updateProps({ ...base, headings, activeId: "error-focus", navigate, variant: "desktop" });
        expect(screen.queryByRole("link", { name: "错误与聚焦" })).toBeNull();
        expect(screen.getByRole("link", { name: "控件状态总表" }).getAttribute("aria-current")).toBe("location");
    });

    it("移动导航打开聚焦首页，重渲染不抢焦点，取消退出后恢复入口", async () => {
        const state = common();
        const setOpen = mock.fn();
        const nextSetOpen = mock.fn();
        const Navigation = ({ open, onOpenChange = setOpen }: { open: boolean; onOpenChange?: typeof setOpen }) => <>
            <UI.Header {...state} search={searchState({ open: false })}
                mobileNavigation={{ open, setOpen: onOpenChange }} />
            <UI.MobileNavigation {...state} open={open} setOpen={onOpenChange}
                navigation={<nav><a href="/handbook/components">组件目录</a></nav>} />
        </>;
        const view = await renderComponent(Navigation, { open: false });
        const trigger = screen.getByRole("button", { name: "导航" });
        flushSync(() => trigger.focus());
        await view.updateProps({ open: true });
        await afterDrawerMount();
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "首页" }));

        const secondLink = screen.getByRole("link", { name: "组件目录" });
        flushSync(() => secondLink.focus());
        await view.updateProps({ open: true, onOpenChange: nextSetOpen });
        await afterDrawerMount();
        expect(document.activeElement).toBe(secondLink);

        const dialog = screen.getByRole("dialog", { name: "文档导航" });
        const hostEscape = mock.fn((event: Event) => {
            if (event instanceof KeyboardEvent && event.key === "Escape") nextSetOpen(false);
        });
        window.addEventListener("keydown", hostEscape);
        try {
            const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
            flushSync(() => { secondLink.dispatchEvent(escape); });
            expect(hostEscape).not.toHaveBeenCalled();
            expect(escape.defaultPrevented).toBe(false);
            expect(nextSetOpen).not.toHaveBeenCalled();
            // The DOM test host has no native dialog default action.
            flushSync(() => { dialog.dispatchEvent(new Event("cancel")); });
        } finally {
            window.removeEventListener("keydown", hostEscape);
        }
        expect(nextSetOpen).toHaveBeenCalledWith(false);
        // Wake may supply another setter while the closing state is propagating.
        await view.updateProps({ open: true, onOpenChange: setOpen });
        await view.updateProps({ open: false, onOpenChange: setOpen });
        flushSync(() => { dialog.dispatchEvent(new Event("close")); });
        expect(document.activeElement).toBe(trigger);
        expect(state.route.focusContent).not.toHaveBeenCalled();

        await view.updateProps({ open: true });
        await afterDrawerMount();
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "首页" }));
    });

    it("移动导航优先显露当前页面，并跳过收起分组中的链接", async () => {
        const state = common();
        const navigation = <nav>
            <div inert aria-hidden="true"><a href="/old" aria-current="page">隐藏的旧页面</a></div>
            <a href="/handbook/components/rc-button" aria-current="page">Button 按钮</a>
            <a href="/handbook/learn/components">组件目录</a>
        </nav>;
        const view = await renderComponent(UI.MobileNavigation, { ...state, open: false, setOpen: mock.fn(), navigation });
        const current = screen.getByRole("link", { name: "Button 按钮" });
        const reveal = mock.fn();
        current.scrollIntoView = reveal;
        await view.updateProps({ ...state, open: true, setOpen: mock.fn(), navigation });
        await afterDrawerMount();
        expect(document.activeElement).toBe(current);
        expect(reveal).toHaveBeenCalledTimes(1);
    });

    it("导航搜索快捷键交回 Wake，抽屉关闭后保持搜索输入焦点", async () => {
        const state = common();
        const setOpen = mock.fn();
        const searchReturnFocus = { current: false };
        await render(<SearchReturnFocusContext.Provider value={searchReturnFocus}>
            <UI.MobileNavigation {...state} open setOpen={setOpen} navigation={<nav><a href="/current" aria-current="page">当前页面</a></nav>} />
            <UI.SearchDialog {...state} search={searchState()} />
        </SearchReturnFocusContext.Provider>);
        const hostShortcut = mock.fn();
        window.addEventListener("keydown", hostShortcut);
        try {
            await fireEvent.keyDown(screen.getByRole("link", { name: "当前页面" }), { key: "k", ctrlKey: true });
            expect(setOpen).toHaveBeenCalledWith(false);
            expect(searchReturnFocus.current).toBe(true);
            expect(hostShortcut).toHaveBeenCalledTimes(1);
            const input = screen.getByRole("combobox");
            flushSync(() => input.focus());
            flushSync(() => { screen.getByRole("dialog", { name: "文档导航" }).dispatchEvent(new Event("close")); });
            expect(document.activeElement).toBe(input);
            expect(state.route.focusContent).not.toHaveBeenCalled();
        } finally {
            window.removeEventListener("keydown", hostShortcut);
        }
    });

    it("移动导航选择页面后等待抽屉关闭完成再聚焦正文", async () => {
        const state = common();
        const props = { ...state, navigation: <span>导航内容</span>, setOpen: mock.fn() };
        const view = await renderComponent(UI.MobileNavigation, { ...props, open: true });
        const dialog = screen.getByRole("dialog");
        expect(screen.queryByRole("link", { name: "设计语言" })).toBeNull();
        const component = screen.getByRole("link", { name: "首页" });
        expect(component.getAttribute("href")).toBe("/handbook/");
        await fireEvent.click(component, { ctrlKey: true });
        expect(props.setOpen).not.toHaveBeenCalled();
        await fireEvent.click(component);
        expect(state.route.navigate).toHaveBeenCalledWith("/");
        expect(props.setOpen).toHaveBeenCalledWith(false);
        await view.updateProps({ ...props, open: false });
        expect(state.route.focusContent).not.toHaveBeenCalled();
        flushSync(() => {
            dialog.dispatchEvent(new Event("close"));
        });
        expect(state.route.focusContent).toHaveBeenCalledTimes(1);
    });

    it("移动抽屉切换到桌面时退出模态并恢复主导航焦点", async () => {
        const state = common();
        const setOpen = mock.fn();
        const original = window.matchMedia;
        const media = Object.assign(new EventTarget(), { matches: false });
        Object.defineProperty(window, "matchMedia", { configurable: true, value: () => media });
        try {
            const view = await render(<>
                <nav className="crab-docs-header-links"><a href="/components" aria-current="true">桌面组件入口</a></nav>
                <UI.MobileNavigation {...state} open navigation={<span>导航内容</span>} setOpen={setOpen} />
            </>);
            const dialog = screen.getByRole("dialog");
            expect(setOpen).not.toHaveBeenCalled();
            flushSync(() => { media.matches = true; media.dispatchEvent(new Event("change")); });
            expect(setOpen).toHaveBeenCalledWith(false);
            flushSync(() => { dialog.dispatchEvent(new Event("close")); });
            expect(document.activeElement).toBe(screen.getByRole("link", { name: "桌面组件入口" }));
            expect(state.route.focusContent).not.toHaveBeenCalled();
            await view.unmount();
        } finally {
            Object.defineProperty(window, "matchMedia", { configurable: true, value: original });
        }
    });

    it("移动导航取消时关闭抽屉且不抢正文焦点", async () => {
        const state = common();
        const setOpen = mock.fn();
        await render(
            <UI.MobileNavigation
                {...state}
                open
                navigation={<span>导航内容</span>}
                setOpen={setOpen}
            />,
        );
        const dialog = screen.getByRole("dialog");
        flushSync(() => {
            dialog.dispatchEvent(new Event("cancel"));
        });
        expect(setOpen).toHaveBeenCalledWith(false);
        flushSync(() => {
            dialog.dispatchEvent(new Event("close"));
        });
        expect(state.route.focusContent).not.toHaveBeenCalled();
    });

    it("打开空搜索框后连续输入查询，列表与回车使用最后一轮结果", async () => {
        const state = common();
        const search = searchState({ query: "", results: [{ ...searchState().results[0]!, slug: "/", title: "首页" }] });
        const view = await renderComponent(UI.SearchDialog, { ...state, search });
        await view.updateProps({ ...state, search: { ...search, query: "按钮", results: searchState().results } });
        expect(screen.getAllByRole("option")[0].textContent).toContain("Button 按钮");
        await view.updateProps({ ...state, search: { ...search, query: "Select onValueChange", results: [] } });
        expect(screen.getAllByRole("option")[0].textContent).toContain("onValueChange");
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).toHaveBeenCalledWith("/components/rc-select#api-SelectProps-onValueChange");
    });

    it("中文组件名优先于名称带同一关键词的示例，回车打开组件", async () => {
        const component = searchState().results[0]!;
        const search = searchState({ query: "按钮", results: [
            { ...component, title: "按钮式路径操作 — 路径", slug: "/components/rc-breadcrumbs#operations", kind: "章节" },
            { ...component, title: "按钮组 — 组合", slug: "/components/rc-button#group", kind: "章节" },
            component,
        ] });
        await render(<UI.SearchDialog {...common()} search={search} />);
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).toHaveBeenCalledWith("/components/rc-button");
        expect(screen.getAllByRole("option")[0].textContent).toContain("Button 按钮");
    });

    it("搜索示例标题打开实际卡片并跳过隐藏的索引标题", async () => {
        const search = searchState({ query: "图标位置", results: [{
            ...searchState().results[0]!, slug: "/components/rc-button#图标位置-说明",
            title: "图标位置 — 说明", kind: "章节",
        }] });
        await render(<UI.SearchDialog {...common()} search={search} />);
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).toHaveBeenCalledWith("/components/rc-button#demo-icon-after");
    });

    it("按组件名查找原生属性可直达折叠表中的对应行", async () => {
        const search = searchState({ query: "Button onmouseover", results: [] });
        await render(<UI.SearchDialog {...common()} search={search} />);
        await fireEvent.click(screen.getByRole("option", { name: "onMouseOver" }));
        expect(search.select).toHaveBeenCalledWith("/components/rc-button#api-ButtonPropsNativeAttributes-onMouseOver");
    });

    it("属性结果跳转到具体属性而非整个接口", async () => {
        const search = searchState({ query: "Select onValueChange", results: [{
            ...searchState().results[0]!, slug: "/components/rc-select#api-SelectProps",
            kind: "属性", title: "onValueChange", detail: "Select 选择器",
        }] });
        await render(<UI.SearchDialog {...common()} search={search} />);
        await fireEvent.click(screen.getByRole("option", { name: "onValueChange" }));
        expect(search.select).toHaveBeenCalledWith("/components/rc-select#api-SelectProps-onValueChange");
    });

    it("同名设计原型和组件都匹配时，搜索组件名优先打开组件文档", async () => {
        const component = searchState().results[0]!;
        const search = searchState({ results: [
            { ...component, kind: "guide", slug: "/design/button", href: "/handbook/design/button", detail: "原型" },
            component,
        ] });
        await render(<UI.SearchDialog {...common()} search={search} />);
        const options = screen.getAllByRole("option");
        expect(options[0].textContent).toContain("触发操作");
        expect(options[1].textContent).toContain("原型");
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).toHaveBeenCalledWith(component.slug);
    });
    it("搜索键盘选择不越界，选择页面后在关闭完成时恢复正文焦点", async () => {
        const state = common();
        const search = searchState();
        await render(<UI.SearchDialog {...state} search={search} />);
        const input = screen.getByRole("combobox", { name: "搜索组件、属性或教程" });
        const option = screen.getByRole("option", { name: "Button 按钮" });
        expect(input.getAttribute("aria-activedescendant")).toBe(option.id);
        expect(option.getAttribute("aria-selected")).toBe("true");
        expect(input.getAttribute("aria-controls")).toBe(screen.getByRole("listbox").id);
        await fireEvent.keyDown(input, { key: "Enter", isComposing: true });
        expect(search.select).not.toHaveBeenCalled();
        await fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
        expect(search.select).not.toHaveBeenCalled();
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(search.setActiveIndex).toHaveBeenCalledWith(0);
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(search.select).toHaveBeenCalledWith("/components/rc-button");
        expect(state.route.focusContent).not.toHaveBeenCalled();
        flushSync(() => {
            screen.getByRole("dialog").dispatchEvent(new Event("close"));
        });
        expect(state.route.focusContent).toHaveBeenCalledTimes(1);
    });

    it("搜索空结果按 Enter 不选择页面，取消关闭不抢正文焦点", async () => {
        const state = common();
        const search = searchState({ results: [] });
        await render(<UI.SearchDialog {...state} search={search} />);
        expect(screen.getByText("没有匹配的文档")).toBeTruthy();
        expect(screen.getAllByRole("status").length).toBe(1);
        const input = screen.getByRole("combobox");
        expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).not.toContain("Enter");
        await click("清空关键词");
        expect(search.setQuery).toHaveBeenCalledWith("");
        expect(document.activeElement).toBe(input);
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).not.toHaveBeenCalled();
        flushSync(() => {
            screen.getByRole("dialog").dispatchEvent(new Event("close"));
        });
        expect(state.route.focusContent).not.toHaveBeenCalled();
    });

    it("清除搜索将关键词交回 Wake，并恢复输入焦点", async () => {
        const search = searchState();
        await render(<UI.SearchDialog {...common()} search={search} />);
        await click("清除搜索");
        expect(search.setQuery).toHaveBeenCalledWith("");
        expect(document.activeElement).toBe(screen.getByRole("combobox"));
    });

    it("搜索关闭使用原生取消路径，关闭控件保留明确名称", async () => {
        const search = searchState();
        await render(<UI.SearchDialog {...common()} search={search} />);
        expect(screen.getByRole("heading", { name: "搜索文档" })).toBeTruthy();
        const hostEscape = mock.fn();
        window.addEventListener("keydown", hostEscape);
        try {
            const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
            flushSync(() => { screen.getByRole("combobox").dispatchEvent(escape); });
            expect(hostEscape).not.toHaveBeenCalled();
            expect(escape.defaultPrevented).toBe(false);
        } finally {
            window.removeEventListener("keydown", hostEscape);
        }
        await click("关闭");
        expect(search.setOpen).toHaveBeenCalledWith(false);
    });

    it("搜索取消后为已消失的抽屉入口提供返回位置，保留有效的原焦点", async () => {
        const state = common();
        await render(<>
            <button className="crab-docs-rail-search">搜索入口</button>
            <input aria-label="正在编辑的内容" />
            <UI.SearchDialog {...state} search={searchState()} />
        </>);
        const dialog = screen.getByRole("dialog");
        flushSync(() => { screen.getByRole("combobox").blur(); dialog.dispatchEvent(new Event("close")); });
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "搜索入口" }));
        const editor = screen.getByRole("textbox", { name: "正在编辑的内容" });
        flushSync(() => { editor.focus(); dialog.dispatchEvent(new Event("close")); });
        expect(document.activeElement).toBe(editor);
        expect(state.route.focusContent).not.toHaveBeenCalled();
    });

    it("减少动画先恢复导航入口时，搜索仍消费一次正确的返回位置", async () => {
        const searchReturnFocus = { current: true };
        await render(<SearchReturnFocusContext.Provider value={searchReturnFocus}>
            <button className="crab-docs-rail-search">搜索入口</button>
            <button>导航入口</button>
            <input aria-label="正在编辑的内容" />
            <UI.SearchDialog {...common()} search={searchState()} />
        </SearchReturnFocusContext.Provider>);
        const dialog = screen.getByRole("dialog");
        flushSync(() => { screen.getByRole("button", { name: "导航入口" }).focus(); dialog.dispatchEvent(new Event("close")); });
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "搜索入口" }));
        expect(searchReturnFocus.current).toBe(false);
        const editor = screen.getByRole("textbox", { name: "正在编辑的内容" });
        flushSync(() => { editor.focus(); dialog.dispatchEvent(new Event("close")); });
        expect(document.activeElement).toBe(editor);
    });

    it("示例搜索结果分开名称、说明与来源，保留完整无障碍描述", async () => {
        const search = searchState({
            results: [
                {
                    ...searchState().results[0]!,
                    title: "链接按钮 — 传入 href 时渲染为 a 元素",
                    detail: "Button 按钮 · 组件 / 输入与操作",
                },
            ],
        });
        await render(<UI.SearchDialog {...common()} search={search} />);
        const option = screen.getByRole("option", { name: "链接按钮" });
        const descriptions = option
            .getAttribute("aria-describedby")!
            .split(" ")
            .map((id) => document.getElementById(id)?.textContent);
        expect(descriptions).toEqual([
            "传入 href 时渲染为 a 元素",
            "Button 按钮 · 组件 / 输入与操作",
        ]);
    });

    it("搜索展示所有公开示例，键盘选择当前结果", async () => {
        const names = ["链接按钮", "形状与连接式按钮组"];
        const search = searchState({ activeIndex: 1, results: names.map((name, index) => ({
            ...searchState().results[0]!, title: name + " — 操作", slug: `/components/rc-button#demo-${index}`,
        })) });
        await render(<UI.SearchDialog {...common()} search={search} />);
        expect(screen.getAllByRole("option").map(option => option.getAttribute("aria-label"))).toEqual(names);
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).toHaveBeenLastCalledWith("/components/rc-button#demo-1");
    });

    it("搜索更新与错误状态不会打开过期结果", async () => {
        const search = searchState({ loading: true });
        const state = common();
        const view = await renderComponent(UI.SearchDialog, { ...state, search });
        expect(screen.getAllByRole("status").length).toBe(1);
        expect(screen.queryByRole("option")).toBe(null);
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).not.toHaveBeenCalled();
        await view.updateProps({ ...state, search: { ...search, loading: false, error: "索引不可用" } });
        expect(screen.queryByRole("option")).toBe(null);
        expect(screen.getByText("索引不可用")).toBeTruthy();
        expect(screen.getByRole("alert").textContent).not.toContain("索引不可用");
        expect(document.querySelector(".crab-docs-error-details")?.hasAttribute("open")).toBe(false);
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
        expect(search.select).not.toHaveBeenCalled();
        await click("浏览组件目录");
        expect(search.select).toHaveBeenCalledWith("/learn/components");
        flushSync(() => { screen.getByRole("dialog").dispatchEvent(new Event("close")); });
        expect(state.route.focusContent).toHaveBeenCalledTimes(1);
    });

    it("章节目录保留完整名称和长标题提示，并调用 Wake 目录导航", async () => {
        const navigate = mock.fn();
        const title = "容器会执行 sourceCode 吗？";
        await render(
            <UI.TableOfContents
                {...common()}
                headings={[
                    {
                        id: "api",
                        title,
                        depth: 2,
                        href: "/handbook/components/rc-button#api",
                    },
                ]}
                activeId="api"
                variant="desktop"
                navigate={navigate}
            />,
        );
        const link = screen.getByRole("link", { name: title });
        expect(link.querySelector("[title]")?.getAttribute("title")).toBe(title);
        expect(link.getAttribute("aria-current")).toBe("location");
        await fireEvent.click(link);
        expect(navigate).toHaveBeenCalledWith("api");
    });

    it("复制失败保留可选源码和重试入口", async () => {
        const copy = mock.fn(async () => {});
        await render(
            <UI.CodeBlock
                {...common()}
                code="const value = 1"
                language="ts"
                copyStatus="error"
                copy={copy}
            >
                const value = 1
            </UI.CodeBlock>,
        );
        expect(document.querySelector("pre code")?.textContent).toBe("const value = 1");
        expect(document.querySelector('pre [data-token="keyword"]')?.textContent).toBe("const");
        expect(screen.getByRole("status").textContent).toContain("复制失败");
        await click("重试复制");
        expect(copy).toHaveBeenCalledTimes(1);
    });

    it("TSX 代码块按原始源码高亮，保留空行、缩进和标签文本", async () => {
        const code = "const first = useState(1);\n\n    const second = <button onClick={save}/>;";
        const props = { ...common(), code, language: "tsx", copyStatus: "idle" as const, copy: mock.fn(async () => {}) };
        const view = await render(<UI.CodeBlock {...props}>
            {[<span key="a">旧内容</span>, <span key="b" />, <span key="c">旧内容</span>]}
        </UI.CodeBlock>);
        const source = () => view.container.querySelector("pre > code");
        expect(source()?.querySelector('[data-token="aot"]')?.textContent).toBe("useState");
        expect(source()?.querySelector('[data-token="event"]')?.textContent).toBe("onClick");
        expect(source()?.textContent).toBe(code);
        expect(source()?.querySelector("button")).toBeNull();
        await view.rerender(<UI.CodeBlock {...props} language="sh"><span>不完整的高亮节点</span></UI.CodeBlock>);
        expect(Array.from(view.container.querySelectorAll(".crab-docs-code-line"))
            .map(line => line.textContent === "\n" ? "" : line.textContent).join("\n")).toBe(code);
    });

    it("可以按公开类型和属性名链接到 API，并区分事件与普通属性", async () => {
        const property = { name: "value", type_text: "string", description: "当前选择", required: true, deprecated: false };
        await render(<UI.ApiTable {...common()} symbol="SelectProps" description="" total={2}
            properties={[property, { ...property, name: "onValueChange", type_text: "(value: string) => void", required: false }]}
            inherited={[]} warnings={[]} filter="" setFilter={mock.fn()} error={null} />);
        const api = screen.getByRole("region", { name: "SelectProps 属性参考" });
        expect(api.id).toBe("api-SelectProps");
        expect(screen.getByRole("link", { name: "value" }).getAttribute("href")).toBe("#api-SelectProps-value");
        const event = screen.getByRole("link", { name: "onValueChange" });
        expect(document.getElementById("api-SelectProps-onValueChange")?.contains(event)).toBe(true);
        expect(api.querySelector('[aria-label="事件"]')?.contains(event)).toBe(true);
        expect(screen.getByText("必填")).toBeTruthy();
    });

    it("属性表只呈现真实默认值，缺失信息不生成重复的占位文案", async () => {
        const property = { name: "children", type_text: "Child", description: "暂无说明。", required: false, deprecated: false };
        await render(<UI.ApiTable {...common()} symbol="ButtonProps" description="" total={2}
            properties={[property, { ...property, name: "appearance", description: "按钮外观", default_value: "outlined" }]}
            inherited={[]} warnings={[]} filter="" setFilter={mock.fn()} error={null} />);
        const api = screen.getByRole("region", { name: "ButtonProps 属性参考" });
        expect(api.textContent).not.toContain("未声明");
        expect(api.textContent).not.toContain("暂无说明");
        expect(api.textContent).toContain("outlined");
    });

    it("API 空结果与继承信息、警告同时保留", async () => {
        const setFilter = mock.fn();
        await render(
            <UI.ApiTable
                {...common()}
                symbol="ButtonProps"
                description=""
                properties={[]}
                total={10}
                inherited={[{ name: "id", source: "HTMLAttributes", type_text: "string" }]}
                warnings={["部分类型需要展开查看"]}
                filter="missing"
                setFilter={setFilter}
                error={null}
            />,
        );
        expect(screen.getByText("没有匹配的属性")).toBeTruthy();
        expect(screen.getByText("继承属性（1）")).toBeTruthy();
        expect(screen.getByText("部分类型需要展开查看")).toBeTruthy();
        await click("清除筛选");
        expect(setFilter).toHaveBeenCalledWith("");
        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "筛选 API 属性" }));
    });

    it("同一属性表首次筛选无匹配后可以清空筛选，输入节点保持不变", async () => {
        const setFilter = mock.fn();
        const initial = {
            ...common(), symbol: "ButtonProps", description: "", properties: [], total: 1,
            inherited: [], warnings: [], filter: "", setFilter, error: null,
        };
        const view = await renderComponent(UI.ApiTable, initial);
        const field = screen.getByRole("textbox", { name: "筛选 API 属性" });
        await view.updateProps({ ...initial, filter: "missing" });
        expect(screen.getByText("没有匹配的属性")).toBeTruthy();
        await click("清除筛选");
        expect(setFilter).toHaveBeenCalledWith("");
        expect(document.activeElement).toBe(field);
    });

    it("API 没有属性时不误报筛选无结果，也不提供无效的清除操作", async () => {
        await render(<UI.ApiTable {...common()} symbol="NoProps" description="" properties={[]} total={0}
            inherited={[]} warnings={[]} filter="" setFilter={mock.fn()} error={null} />);
        expect(screen.getByText("暂无属性说明")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "清除筛选" })).toBeNull();
    });

    it("API 错误保留原始诊断，但不混入主提示或误报为空结果", async () => {
        await render(<UI.ApiTable {...common()} symbol="ButtonProps" description="" properties={[]} total={0}
            inherited={[]} warnings={[]} filter="value" setFilter={mock.fn()} error="Failed to import api-data.js" />);
        expect(screen.getByRole("alert").textContent).toContain("API 加载失败");
        expect(screen.getByRole("alert").textContent).not.toContain("api-data.js");
        expect(document.querySelector(".crab-docs-error-details pre")?.textContent).toContain("api-data.js");
        expect(screen.queryByText("没有匹配的属性")).toBeNull();
    });

    it("页面错误使用 Wake 提供的重试操作", async () => {
        const retry = mock.fn();
        await render(<UI.PageError {...common()} error="模块加载失败" retry={retry} />);
        expect(screen.getByRole("heading", { name: "文档加载失败", level: 1 })).toBeTruthy();
        expect(screen.getByRole("alert").textContent).not.toContain("模块加载失败");
        expect(document.querySelector(".crab-docs-error-details pre")?.textContent).toBe("模块加载失败");
        expect(document.querySelector(".crab-docs-error-details")?.hasAttribute("open")).toBe(false);
        expect(screen.getByRole("link", { name: "查看组件目录" }).getAttribute("href")).toBe("/handbook/learn/components");
        await click("重试加载");
        expect(retry).toHaveBeenCalledTimes(1);
    });

    it("404 提供真正的正文标题和带部署前缀的目录、首页入口", async () => {
        await render(<UI.NotFound {...common()} />);
        expect(screen.getByRole("heading", { name: "找不到这篇文档", level: 1 })).toBeTruthy();
        expect(screen.getByRole("link", { name: "查看组件目录" }).getAttribute("href")).toBe("/handbook/learn/components");
        expect(screen.getByRole("link", { name: "返回首页" }).getAttribute("href")).toBe("/handbook/");
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("文档重试成功后将键盘焦点交给真实正文标题", async () => {
        await render(<DocumentRecoveryFixture />);
        await click("重试加载");
        expect(document.activeElement).toBe(document.querySelector(".crab-docs-page-heading h1"));
    });

    it("文档重试期间转向导航后，完成时保留用户的新焦点", async () => {
        await render(<DocumentRecoveryFixture deferred />);
        await click("重试加载");
        expect(document.activeElement?.getAttribute("aria-label")).toBe("文档内容");
        const navigation = screen.getByRole("button", { name: "继续操作导航" });
        flushSync(() => { navigation.focus(); });
        await fireEvent.click(navigation);
        expect(screen.getByText("文档正文")).toBeTruthy();
        expect(document.activeElement).toBe(navigation);
    });

    it("整页刷新后只消费一次正文焦点恢复请求", async () => {
        rememberDocumentRecovery("/guides/getting-started");
        await render(<DocumentRecoveryFixture reloaded />);
        expect(document.activeElement).toBe(document.querySelector(".crab-docs-page-heading h1"));
        expect(consumeDocumentRecovery()).toBeNull();
    });

    it("展开示例后才按原文高亮源码", async () => {
        const props: DemoProps = {
            ...common(), id: "source", title: "测试预览", description: "", loading: false, background: "transparent",
            padding: "0", error: null, source: "const x = bind(() => 1);", highlightedSource: <span>旧内容</span>,
            sourceLanguage: "tsx", codeOpen: false, fullscreen: false, viewport: "responsive", copied: false,
            preview: <span>预览</span>, setCodeOpen: mock.fn(), setFullscreen: mock.fn(), setViewport: mock.fn(), copy: mock.fn(async () => {}),
        };
        const view = await renderComponent(UI.Demo, props);
        expect(view.container.querySelector("pre")).toBeNull();
        await view.updateProps({ ...props, codeOpen: true });
        expect(view.container.querySelector("code")?.textContent).toBe(props.source);
        expect(view.container.querySelector('[data-token="aot"]')?.textContent).toBe("bind");
    });

    it("全屏退出期间 preview 始终只挂载一次", async () => {
        function Example() {
            const [fullscreen, setFullscreen] = useState(false);
            const props: DemoProps = {
                ...common(),
                id: "example",
                title: "测试预览",
                description: "",
                loading: false,
                background: "transparent",
                padding: "0",
                error: null,
                source: "example",
                highlightedSource: null,
                sourceLanguage: "tsx",
                codeOpen: false,
                fullscreen,
                viewport: "responsive",
                copied: false,
                preview: <span data-testid="unique-preview">真实预览</span>,
                setCodeOpen: mock.fn(),
                setFullscreen,
                setViewport: mock.fn(),
                copy: mock.fn(async () => {}),
            };
            return (
                <>
                    <UI.Demo {...props} />
                    <UI.PageError
                        {...common()}
                        error="关闭控制"
                        retry={() => setFullscreen(false)}
                    />
                </>
            );
        }
        await render(<Example />);
        expect(screen.getAllByTestId("unique-preview").length).toBe(1);
        await click("全屏");
        expect(screen.getAllByTestId("unique-preview").length).toBe(1);
        await click("重试加载");
        expect(screen.getAllByTestId("unique-preview").length).toBe(1);
        flushSync(() => {
            document.querySelector("dialog")?.dispatchEvent(new Event("close"));
        });
        expect(screen.getAllByTestId("unique-preview").length).toBe(1);
    });
});
