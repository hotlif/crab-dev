import { bind, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type Child, type DOMEvent } from "@crab-dev/aot-dom";
import LineEdit from "@crab-dev/rc-line-edit";
import { componentInfo } from "../../_generated/component-info.js";

import type * as UI from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import { useConfig } from "@crab-dev/rc-config-provider";

import Drawer from "@crab-dev/rc-drawer";

import ThemeSwitch from "../themeSwitch.js";

import { categoryForPath, DocumentNavigationContext, groupsForCategory, navigationCategories } from "../documentNavigation.js";

import CrabMark from "../crabMark.js";
import SiteIcon from "../siteIcon.js";

import { GitHubIcon, SearchIcon, NavigationChevron } from "./icons.js";
import { isSearchShortcut, SearchReturnFocusContext } from "./search-return-focus.js";

export function follow(event: DOMEvent<HTMLElement, MouseEvent>, slug: string, navigate: (slug: string) => void) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
    event.preventDefault();
    navigate(slug);
}

export function moveNavigationFocus(event: DOMEvent<HTMLElement, KeyboardEvent>) {
    if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")]
        .filter(item => !item.closest('[hidden], [inert], [aria-hidden="true"]'));
    const index = items.findIndex(item => item === event.target || item.contains(event.target as Node));
    if (index < 0 || !items.length) return;
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    event.preventDefault();
    items[next]?.focus();
}

export function NavigationLabel({ page }: { page: UI.PageLink }) {
    // Token packages use two-word names; qualifiers such as PDF and WebGL
    // belong with the translation, leaving the component's API name intact.
    const bilingual = page.slug.startsWith("/components/")
        ? /^([A-Za-z][A-Za-z0-9]*(?: Tokens)?)\s+(?=.*[\u3400-\u9fff])(.+)$/u.exec(page.title)
        : null;
    const catalog = page.slug === "/learn/components";
    return <span className={catalog ? "crab-docs-nav-label crab-docs-nav-catalog" : "crab-docs-nav-label"}>
        <span className="crab-docs-nav-name">{catalog && <SiteIcon name="components" />}{bilingual?.[1] ?? page.title}</span>
        {bilingual && <span className="crab-docs-nav-translation">{bilingual[2]}</span>}
    </span>;
}

const primaryCategories = navigationCategories.filter(item => item.id !== "tools" && item.id !== "design");

export function Header({ site, route, search, mobileNavigation, theme }: UI.HeaderProps) {
    const navigation = useContext(DocumentNavigationContext);
    const activeCategory = () => categoryForPath(route.page?.slug ?? route.path);
    const links = bind(() => primaryCategories.map(item => <Button key={item.id} appearance="text" className="crab-docs-rail-item"
        data-active={activeCategory() === item.id}
        aria-current={activeCategory() === item.id ? "true" : undefined}
        href={route.href(item.slug)}
        onClick={(event: DOMEvent<HTMLElement, MouseEvent>) => follow(event, item.slug, route.navigate)}>{item.title}</Button>),
        () => [activeCategory(), route.href, route.navigate]);
    return (
        <header className="crab-docs-header crab-docs-rail" role="banner">
            <Button
                appearance="text"
                className="crab-docs-brand"
                aria-label="Crab UI"
                aria-current={route.path === "/" ? "page" : undefined}
                icon={
                    <span className="crab-docs-rail-indicator"><CrabMark /></span>
                }
                href={site.homeHref}
                onClick={(event) => follow(event, "/", route.navigate)}
            >
                <span className="crab-docs-brand-desktop">Crab <span>UI</span></span>
                <span className="crab-docs-alpha">ALPHA</span>
            </Button>
            <nav className="crab-docs-header-links" role="navigation" aria-label="主导航">
                {links}
            </nav>
            <Button appearance="text" className="crab-docs-rail-search" icon={<SearchIcon />}
                aria-label="搜索文档" aria-haspopup="dialog" title={`搜索文档 (${search.shortcut})`}
                onClick={() => search.setOpen(true)}>
                <span className="crab-docs-rail-search-label">搜索文档…</span><kbd className="crab-docs-search-hint">{search.shortcut}</kbd>
            </Button>
            <div className="crab-docs-header-tools">
                {site.repositoryUrl && <Button appearance="text" className="crab-docs-repository-link"
                    aria-label="GitHub" title="GitHub" href={site.repositoryUrl} icon={<GitHubIcon />} />}
                <ThemeSwitch theme={theme} />
                <Button
                    className="crab-docs-menu-trigger"
                    appearance="text"
                    aria-label="导航"
                    title="导航"
                    aria-haspopup="dialog"
                    aria-expanded={mobileNavigation.open}
                    onClick={() => { navigation?.select(activeCategory()); mobileNavigation.setOpen(true); }}
                    icon={<svg className="crab-docs-tool-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" /></svg>}
                />
            </div>
        </header>
    );
}

type SidebarGroup = UI.NavigationProps["groups"][number];
type PageRenderer = (page: UI.PageLink) => Child;

function NavigationSection({ section, id, toggleSection, link }: {
    section: SidebarGroup["sections"][number];
    id: string;
    toggleSection: UI.NavigationProps["toggleSection"];
    link: PageRenderer;
}) {
    return (
        <div className="crab-docs-nav-section">
            <h3 className="crab-docs-section-heading">
                <Button
                    appearance="text"
                    className="crab-docs-section-toggle"
                    aria-expanded={section.expanded}
                    aria-controls={id}
                    onClick={() => toggleSection(section.id)}
                    icon={<NavigationChevron />}
                >
                    {section.title}
                </Button>
            </h3>
            <div id={id} inert={!section.expanded} aria-hidden={!section.expanded}
                data-expanded={section.expanded} className="crab-docs-section-collapse">
                <div className="crab-docs-section-clip">
                    <div className="crab-docs-section-pages">
                        {section.pages.map(link)}
                    </div>
                </div>
            </div>
        </div>
    );
}

function NavigationGroup({ group, showTitle, id, toggleSection, link }: {
    group: SidebarGroup;
    showTitle: boolean;
    id: string;
    toggleSection: UI.NavigationProps["toggleSection"];
    link: PageRenderer;
}) {
    const [query, setQuery] = useState("");
    const [filtering, setFiltering] = useState(false);
    const trigger = useRef<HTMLElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const [purpose, setPurpose] = useState(false);
    const [collapsed, setCollapsed] = useState<string[]>([]);
    const closeFilter = () => {
        setQuery("");
        setFiltering(false);
        trigger.current?.focus({ preventScroll: true });
    };
    useLayoutEffect(() => {
        if (filtering) input.current?.focus({ preventScroll: true });
    }, () => [filtering]);
    const sections = bind(() => {
        const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
        if (!purpose && !words.length) return [];
        const groups = new Map<string, UI.PageLink[]>();
        for (const section of group.sections) {
            for (const page of section.pages) {
                const category = componentInfo[page.slug.split("/").pop()!]?.category ?? section.title;
                const text = [page.title, page.slug, category].join(" ").toLowerCase();
                if (!words.every(word => text.includes(word))) continue;
                const title = purpose ? category : section.title;
                if (!groups.has(title)) groups.set(title, []);
                groups.get(title)!.push(page);
            }
        }
        return [...groups].map(([title, pages]) => ({
            id: "category-" + title, title, pages, active: false, expanded: !collapsed.includes(title),
        }));
    }, () => [group.sections, purpose, query, collapsed]);
    return (
        <section>
            {showTitle && <h2>{group.title}</h2>}
            {group.pages.filter(page => group.id !== "components" || page.slug !== "/learn/components").map(link)}
            {group.id === "components" && <>
                <div className="crab-docs-finder">
                    {group.pages.filter(page => page.slug === "/learn/components").map(link)}
                    <Button size="s" className="crab-docs-group-mode" appearance="text" aria-pressed={purpose}
                        aria-label="按用途分类" title={purpose ? "恢复默认分类" : "按用途分类"} icon={<SiteIcon name="tools" />}
                        onClick={() => { setPurpose(value => !value); setCollapsed([]); }}>按用途</Button>
                    <Button size="s" className="crab-docs-filter-toggle" appearance="text"
                        ref={node => { trigger.current = node; }} aria-expanded={filtering} aria-controls={id + "-filter"}
                        aria-label={filtering ? "关闭筛选" : "筛选组件"} title={filtering ? "关闭筛选 (Esc)" : "筛选组件"}
                        icon={filtering ? <SiteIcon name="close" /> : <SearchIcon />}
                        onClick={() => filtering ? closeFilter() : setFiltering(true)} />
                    <div id={id + "-filter"} hidden={!filtering} className="crab-docs-filter-field">
                        {filtering && <LineEdit className="crab-docs-filter-input" ref={node => { input.current = node; }} size="small" bordered={false} allowClear
                            prefix={<SearchIcon />} aria-label="筛选组件" placeholder="输入名称或用途" value={query}
                            onKeyDown={event => {
                                if (event.key !== "Escape" || event.isComposing) return;
                                event.preventDefault();
                                event.stopPropagation();
                                closeFilter();
                            }}
                            onValueChange={value => { setQuery(value); setCollapsed([]); }} />}
                    </div>
                </div>
                {() => (purpose || Boolean(query.trim())) && !sections().length && <p className="crab-docs-no-matches" role="status">没有匹配的组件</p>}
                {() => sections().map(section => <NavigationSection key={section.id} id={id + "-" + section.id}
                    section={section} link={link} toggleSection={() => {
                        setCollapsed(names => names.includes(section.title)
                            ? names.filter(name => name !== section.title) : [...names, section.title]);
                    }} />)}
            </>}
            {!purpose && !query.trim() && <div>
                {group.sections.map(section => group.id === "design" ? (
                    <div key={section.id} className="crab-design-nav-section">
                        <h3>{section.title}</h3>
                        {section.pages.map(link)}
                    </div>
                ) : (
                    <NavigationSection key={section.id} id={`${id}-${section.id}`}
                        section={section} toggleSection={toggleSection} link={link} />
                ))}
            </div>}
        </section>
    );
}

export function Navigation({ groups, current, toggleSection, onNavigate, site }: UI.NavigationProps) {
    const id = useId();
    const navigation = useContext(DocumentNavigationContext);
    const root = useRef<HTMLElement>(null);
    useLayoutEffect(() => {
        if (!navigation || navigation.presentation === "mobile") return;
        const reveal = () => {
            const selected = root.current?.querySelector<HTMLElement>('a[aria-current="page"]');
            if (selected?.getClientRects().length) selected.scrollIntoView({ block: "nearest" });
        };
        const desktop = window.matchMedia("(min-width: 1280px)");
        const frame = requestAnimationFrame(reveal);
        desktop.addEventListener("change", reveal);
        return () => {
            cancelAnimationFrame(frame);
            desktop.removeEventListener("change", reveal);
        };
    }, () => [current]);
    const link = (page: UI.PageLink) => (
        <Button
            key={page.slug}
            appearance="text"
            className="crab-docs-nav-page"
            href={page.href}
            title={page.title}
            aria-label={page.title}
            aria-current={current === page.slug ? "page" : undefined}
            onClick={event => follow(event, page.slug, onNavigate)}
        >
            <NavigationLabel page={page} />
        </Button>
    );
    const renderGroups = (visibleGroups: UI.NavigationProps["groups"]) => visibleGroups.map(group => (
        <NavigationGroup key={group.id} group={group} showTitle={!navigation} id={id}
            toggleSection={toggleSection} link={link} />
    ));
    return (
        <nav ref={root} className="crab-docs-navigation" aria-label={navigation ? "站点导航" : "文档分类"} onKeyDown={moveNavigationFocus}>
            {navigation && navigation.presentation !== "mobile" ? (
                navigation.category && renderGroups(groupsForCategory(groups, navigation.category))
            ) : navigation ? <>
                <Button appearance="text" className="crab-docs-nav-page" href={site.homeHref}
                    aria-current={current === "/" ? "page" : undefined}
                    onClick={event => follow(event, "/", onNavigate)}>首页</Button>
                {primaryCategories.map(item => <section className="crab-docs-category" key={item.id} data-expanded={navigation.category === item.id}>
                    <h2 className="crab-docs-category-heading">
                        <Button appearance="text" className="crab-docs-section-toggle"
                            aria-expanded={navigation.category === item.id} aria-controls={`${id}-${item.id}`}
                            onClick={() => navigation.select(navigation.category === item.id ? null : item.id)}
                            iconAfter={<NavigationChevron />}>{item.title}</Button>
                    </h2>
                    <div id={`${id}-${item.id}`} className="crab-docs-section-collapse"
                        data-expanded={navigation.category === item.id}
                        inert={navigation.category !== item.id} aria-hidden={navigation.category !== item.id}>
                        <div className="crab-docs-section-clip">
                            <div className="crab-docs-category-content">{renderGroups(groupsForCategory(groups, item.id))}</div>
                        </div>
                    </div>
                </section>)}
            </> : renderGroups(groups.filter(group => group.id !== "design"))}
        </nav>
    );
}

export function MobileNavigation({
    open,
    setOpen,
    navigation,
    route,
    theme,
}: UI.MobileNavigationProps) {
    const { designSystem: design } = useConfig();
    const title = "文档导航";
    const navigationState = useContext(DocumentNavigationContext);
    const searchReturnFocus = useContext(SearchReturnFocusContext);
    // DOM instance used after Drawer enters the top layer, never during rendering.
    const navigationRoot = useRef<HTMLDivElement>(null);
    // 例外：记录弹层关闭原因，直到原生 close 事件完成焦点恢复。
    const closeReason = useRef<"navigation" | "cancel" | "desktop" | "search">("navigation");
    // Cancel the pending focus handoff if the normal close event arrives first.
    const fallbackFrame = useRef<number | undefined>(undefined);
    const closed = () => {
        if (fallbackFrame.current !== undefined) cancelAnimationFrame(fallbackFrame.current);
        fallbackFrame.current = undefined;
        if (closeReason.current === "search") {
            const search = document.querySelector<HTMLDialogElement>(".crab-docs-search-dialog[open]");
            if (search) {
                if (!search.contains(document.activeElement)) search.querySelector<HTMLInputElement>('input[role="combobox"]')?.focus({ preventScroll: true });
            } else document.querySelector<HTMLButtonElement>(".crab-docs-rail-search")?.focus({ preventScroll: true });
        } else if (closeReason.current === "desktop") {
            const trigger = document.querySelector<HTMLElement>(".crab-docs-header-links a[aria-current], .crab-docs-brand[aria-current]");
            if (trigger) trigger.focus({ preventScroll: true });
            else route.focusContent();
        } else if (closeReason.current === "cancel") {
            document.querySelector<HTMLButtonElement>(".crab-docs-menu-trigger")?.focus({ preventScroll: true });
        } else route.focusContent();
    };
    const dismiss = (reason: "cancel" | "desktop" | "search") => {
        closeReason.current = reason;
        const dialog = navigationRoot.current?.querySelector("dialog[open]");
        setOpen(false);
        // Wake can replace the open drawer before its native close event fires.
        if (dialog) fallbackFrame.current = requestAnimationFrame(() => {
            fallbackFrame.current = undefined;
            if (!dialog.isConnected && document.activeElement === document.body) closed();
        });
    };
    useLayoutEffect(() => {
        if (!open) return;
        closeReason.current = "navigation";
        const focusCurrent = () => {
            const items = navigationRoot.current?.querySelectorAll<HTMLElement>("nav a[href], nav button:not(:disabled)");
            const visible = [...items ?? []].filter(item => !item.closest('[inert], [hidden], [aria-hidden="true"]')
                && item.getAttribute("aria-disabled") !== "true");
            const destination = visible.find(item => item.getAttribute("aria-current") === "page") ?? visible[0];
            destination?.focus({ preventScroll: true });
            destination?.scrollIntoView?.({ block: "nearest" });
        };
        // The drawer mounts its actual contents when it enters the top layer.
        if (navigationRoot.current?.querySelector("dialog[open] nav")) focusCurrent();
        else {
            const frame = requestAnimationFrame(focusCurrent);
            return () => cancelAnimationFrame(frame);
        }
    }, () => [open]);
    useEffect(() => {
        if (!open) return;
        const desktop = window.matchMedia("(min-width: 1280px)");
        const update = () => {
            if (!desktop.matches) return;
            dismiss("desktop");
        };
        desktop.addEventListener("change", update);
        return () => desktop.removeEventListener("change", update);
    });
    return (
        <div
            ref={(node) => {
                navigationRoot.current = node;
                // 原生 close 不冒泡；站点挂载点通过捕获阶段等待 Drawer 退出动画。
                node?.addEventListener("close", closed, true);
                return () => {
                    navigationRoot.current = null;
                    node?.removeEventListener("close", closed, true);
                };
            }}
        >
            <Drawer
                className="crab-docs-dialog crab-docs-mobile-drawer"
                data-theme={theme.resolved}
                data-crab-design={design}
                title={title}
                aria-label={title}
                placement="left"
                size="small"
                closeLabel="关闭导航"
                open={open}
                onKeyDown={event => {
                    // Let the native dialog cancel path own Escape; Wake's
                    // window shortcut would otherwise close it before onCancel.
                    if (event.key === "Escape") event.stopPropagation();
                    // Wake still owns the search shortcut. Close this surface
                    // in the same event so its exit cannot take search focus.
                    if (isSearchShortcut(event)) {
                        if (searchReturnFocus) searchReturnFocus.current = true;
                        dismiss("search");
                    }
                }}
                onOpenChange={(value) => {
                    if (!value) return dismiss("cancel");
                    navigationState?.select(categoryForPath(route.page?.slug ?? route.path));
                    setOpen(true);
                }}
            >
                {!navigationState && <nav className="crab-docs-mobile-primary" role="navigation" aria-label="主导航">
                    {[["首页", "/"]].map(([label, slug]) => (
                        <Button key={slug} appearance="text" href={route.href(slug)} onClick={(event: DOMEvent<HTMLAnchorElement, MouseEvent>) => {
                            follow(event, slug, route.navigate);
                            if (event.defaultPrevented) setOpen(false);
                        }}>{label}</Button>
                    ))}
                </nav>}
                <DocumentNavigationContext.Provider value={navigationState ? { ...navigationState, presentation: "mobile" } : null}>
                    <div className="crab-docs-mobile-navigation">{navigation}</div>
                </DocumentNavigationContext.Provider>
            </Drawer>
        </div>
    );
}
