import { cx } from "@crab-dev/css";
import * as designStyles from "../designStyles.js";
import * as paletteStyles from "../paletteStyles.js";
import * as baseStyles from "../styles/base.js";
import * as responsiveStyles from "../styles/responsive.js";
import { bind, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type Child, type DOMEvent } from "@crab-dev/aot-dom";
import LineEdit from "@crab-dev/rc-line-edit";
import { componentPreviews } from "../../_generated/component-previews.js";
import { demoGroup, isStandaloneDemo } from "../demoDelivery.mjs";
import { menuIntent, preloadDistance } from "../demoPreload.js";
import { useSiteHref } from "../siteContext.js";
import { componentInfo } from "../../_generated/component-info.js";

import type * as UI from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import { useConfig } from "@crab-dev/rc-config-provider";

import Drawer from "@crab-dev/rc-drawer";

import { follow, primaryCategories } from "./header.js";
import * as navigationStyles from "../styles/navigation.js";

import { groupsForCategory } from "../documentNavigation.js";
import { categoryForPath, DocumentNavigationContext, NavigationSource } from "../navigationCategories.js";

import SiteIcon from "../siteIcon.js";

import { SearchIcon, NavigationChevron } from "./icons.js";
import { isSearchShortcut, SearchReturnFocusContext } from "./search-return-focus.js";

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
    return <span className={catalog ? cx(navigationStyles.navLabel, navigationStyles.navCatalog, "crab-docs-nav-label") : cx(navigationStyles.navLabel, "crab-docs-nav-label")}>
        <span className={cx(navigationStyles.navName, "crab-docs-nav-name")}>{catalog && <SiteIcon name="components" />}{bilingual?.[1] ?? page.title}</span>
        {bilingual && <span className={cx(navigationStyles.navTranslation, "crab-docs-nav-translation")}>{bilingual[2]}</span>}
    </span>;
}

type SidebarGroup = UI.NavigationProps["groups"][number];
type PageRenderer = (page: UI.PageLink) => Child;

function NavigationSection({ section, id, toggleSection, link, drawer }: {
    drawer?: Set<string>;
    section: SidebarGroup["sections"][number];
    id: string;
    toggleSection: UI.NavigationProps["toggleSection"];
    link: PageRenderer;
}) {
    // Keep the drawer accordion local. Updating the desktop slot would also
    // rebuild the drawer categories and detach the focused button.
    const [open, setOpen] = useState(section.expanded || !!drawer?.has(section.id));
    const expanded = () => drawer ? open : section.expanded;
    const toggle = () => {
        if (!drawer) return toggleSection(section.id);
        if (open) drawer.delete(section.id);
        else drawer.add(section.id);
        setOpen(!open);
    };
    return (
        <div className={cx(navigationStyles.navSection, "crab-docs-nav-section")}>
            <h3 className={navigationStyles.sectionHeading}>
                <Button
                    appearance="text"
                    className={cx(navigationStyles.sectionToggle, "crab-docs-section-toggle")}
                    aria-expanded={expanded()}
                    aria-controls={id}
                    onClick={toggle}
                    icon={<NavigationChevron />}
                >
                    {section.title}
                </Button>
            </h3>
            <div id={id} inert={!expanded()} aria-hidden={!expanded()}
                data-expanded={expanded()} className={cx(baseStyles.sectionCollapse, responsiveStyles.sectionCollapse, "crab-docs-section-collapse")}>
                <div className={baseStyles.sectionClip}>
                    <div className={cx(navigationStyles.sectionPages, "crab-docs-section-pages")}>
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
    const navigation = useContext(DocumentNavigationContext);
    const saved = group.id === "components" && navigation?.presentation === "mobile" ? navigation.mobileFinder : undefined;
    const [query, setQuery] = useState(saved?.query ?? "");
    const [filtering, setFiltering] = useState(saved?.filtering ?? false);
    const trigger = useRef<HTMLElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const [purpose, setPurpose] = useState(saved?.purpose ?? false);
    const [collapsed, setCollapsed] = useState<string[]>(saved?.collapsed ?? []);
    useLayoutEffect(() => {
        if (saved) Object.assign(saved, { query, filtering, purpose, collapsed });
    }, () => [query, filtering, purpose, collapsed]);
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
                <div className={cx(navigationStyles.finder, "crab-docs-finder")}>
                    {group.pages.filter(page => page.slug === "/learn/components").map(link)}
                    <Button size="s" className={cx(navigationStyles.groupMode, "crab-docs-group-mode")} appearance="text" aria-pressed={purpose}
                        aria-label="按用途分类" title={purpose ? "恢复默认分类" : "按用途分类"} icon={<SiteIcon name="tools" />}
                        onClick={() => { setPurpose(value => !value); setCollapsed([]); }}>按用途</Button>
                    <Button size="s" className="crab-docs-filter-toggle" appearance="text"
                        ref={node => { trigger.current = node; }} aria-expanded={filtering} aria-controls={id + "-filter"}
                        aria-label={filtering ? "关闭筛选" : "筛选组件"} title={filtering ? "关闭筛选 (Esc)" : "筛选组件"}
                        icon={filtering ? <SiteIcon name="close" /> : <SearchIcon />}
                        onClick={() => filtering ? closeFilter() : setFiltering(true)} />
                    <div id={id + "-filter"} hidden={!filtering} className={cx(navigationStyles.filterField, "crab-docs-filter-field")}>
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
                {() => (purpose || Boolean(query.trim())) && !sections().length && <p className={navigationStyles.noMatches} role="status">没有匹配的组件</p>}
                {() => sections().map(section => <NavigationSection key={section.id} id={id + "-" + section.id}
                    section={section} link={link} toggleSection={() => {
                        setCollapsed(names => names.includes(section.title)
                            ? names.filter(name => name !== section.title) : [...names, section.title]);
                    }} />)}
            </>}
            {!purpose && !query.trim() && <div>
                {group.sections.map(section => group.id === "design" ? (
                    <div key={section.id} className={navigationStyles.designNavSection}>
                        <h3>{section.title}</h3>
                        {section.pages.map(link)}
                    </div>
                ) : (
                    <NavigationSection key={section.id} id={`${id}-${section.id}`}
                        drawer={navigation?.presentation === "mobile" ? navigation.mobileExpanded : undefined}
                        section={section} toggleSection={toggleSection} link={link} />
                ))}
            </div>}
        </section>
    );
}

export function Navigation(props: UI.NavigationProps) {
    const publish = useContext(NavigationSource);
    useLayoutEffect(() => {
        publish?.({ ...props });
    }, () => [props.current, props.groups]);
    return publish ? null : <NavigationView {...props} />;
}

function NavigationView({ groups, current, toggleSection, onNavigate, site }: UI.NavigationProps) {
    const id = useId();
    const navigation = useContext(DocumentNavigationContext);
    const root = useRef<HTMLElement>(null);
    const revealed = useRef(false);
    useLayoutEffect(() => {
        if (!navigation || navigation.presentation === "mobile") return;
        const reveal = () => {
            const selected = root.current?.querySelector<HTMLElement>('a[aria-current="page"]');
            if (!selected?.getClientRects().length || selected.closest("[inert]")) return;
            const smooth = revealed.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            selected.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "instant" });
            revealed.current = true;
        };
        const desktop = window.matchMedia("(min-width: 1280px)");
        const frame = requestAnimationFrame(reveal);
        desktop.addEventListener("change", reveal);
        return () => {
            cancelAnimationFrame(frame);
            desktop.removeEventListener("change", reveal);
        };
    }, () => [current]);
    const href = useSiteHref();
    useLayoutEffect(() => {
        const nav = root.current;
        if (!nav || !preloadDistance()) return;
        const intent = (event: PointerEvent | FocusEvent) => {
            if ("pointerType" in event && event.pointerType === "touch") return;
            const anchor = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
            if (!anchor || anchor.hasAttribute("aria-current")) return;
            if (event.relatedTarget instanceof Node && anchor.contains(event.relatedTarget)) return;
            const slug = /\/components\/([\w-]+)\/?$/.exec(new URL(anchor.href).pathname)?.[1];
            if (!slug || !Object.hasOwn(componentPreviews, slug)) return;
            const preview = componentPreviews[slug as keyof typeof componentPreviews];
            if (!isStandaloneDemo(slug + "/" + preview.id)) {
                menuIntent.schedule(href("/federated-demos/" + demoGroup(slug) + "/lock.json"));
            }
        };
        const leave = (event: PointerEvent | FocusEvent) => {
            const anchor = event.target instanceof Element && event.target.closest("a");
            if (anchor && event.relatedTarget instanceof Node && anchor.contains(event.relatedTarget)) return;
            menuIntent.cancel();
        };
        nav.addEventListener("pointerover", intent);
        nav.addEventListener("pointerout", leave);
        nav.addEventListener("focusin", intent);
        nav.addEventListener("focusout", leave);
        return () => {
            menuIntent.cancel();
            nav.removeEventListener("pointerover", intent);
            nav.removeEventListener("pointerout", leave);
            nav.removeEventListener("focusin", intent);
            nav.removeEventListener("focusout", leave);
        };
    }, () => [current]);
    const link = (page: UI.PageLink) => (
        <Button
            key={page.slug}
            appearance="text"
            className={cx(navigationStyles.navPage, "crab-docs-nav-page")}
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
        <nav ref={root} className={cx(designStyles.navigation, designStyles.selection, navigationStyles.navigation, responsiveStyles.navigation, "crab-docs-navigation")} aria-label={navigation ? "站点导航" : "文档分类"} onKeyDown={moveNavigationFocus}>
            {navigation && navigation.presentation !== "mobile" ? (
                navigation.category && renderGroups(groupsForCategory(groups, navigation.category))
            ) : navigation ? <>
                <Button appearance="text" className={cx(navigationStyles.navPage, "crab-docs-nav-page")} href={site.homeHref}
                    aria-current={current === "/" ? "page" : undefined}
                    onClick={event => follow(event, "/", onNavigate)}>首页</Button>
                {primaryCategories.map(item => <section className="crab-docs-category" key={item.id} data-expanded={navigation.category === item.id}>
                    <h2 className="crab-docs-category-heading">
                        <Button appearance="text" className={cx(navigationStyles.sectionToggle, "crab-docs-section-toggle")}
                            aria-expanded={navigation.category === item.id} aria-controls={`${id}-${item.id}`}
                            onClick={() => navigation.select(navigation.category === item.id ? null : item.id)}
                            iconAfter={<NavigationChevron />}>{item.title}</Button>
                    </h2>
                    <div id={`${id}-${item.id}`} className={cx(baseStyles.sectionCollapse, responsiveStyles.sectionCollapse, "crab-docs-section-collapse")}
                        data-expanded={navigation.category === item.id}
                        inert={navigation.category !== item.id} aria-hidden={navigation.category !== item.id}>
                        <div className={baseStyles.sectionClip}>
                            <div className={navigationStyles.categoryContent}>{renderGroups(groupsForCategory(groups, item.id))}</div>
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
                className={cx(paletteStyles.surface, baseStyles.dialog, responsiveStyles.dialog, navigationStyles.mobileDrawer, "crab-docs-dialog crab-docs-mobile-drawer")}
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
                {!navigationState && <nav className={responsiveStyles.mobilePrimary} role="navigation" aria-label="主导航">
                    {[["首页", "/"]].map(([label, slug]) => (
                        <Button key={slug} appearance="text" href={route.href(slug)} onClick={(event: DOMEvent<HTMLAnchorElement, MouseEvent>) => {
                            follow(event, slug, route.navigate);
                            if (event.defaultPrevented) setOpen(false);
                        }}>{label}</Button>
                    ))}
                </nav>}
                <DocumentNavigationContext.Provider value={navigationState ? { ...navigationState, presentation: "mobile" } : null}>
                    <div className={responsiveStyles.mobileNavigation}>{navigation}</div>
                </DocumentNavigationContext.Provider>
            </Drawer>
        </div>
    );
}
