import { bind, createContext, useCell, useEffect, useId, useLayoutEffect, useRef, useState, type Child } from "@crab-dev/aot-dom";
import type { NavigationProps, PageProps } from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import { NavigationChevron } from "./ui/icons.js";

export const navigationCategories = [
    { id: "start", title: "开始", heading: "开始使用", slug: "/guides/getting-started" },
    { id: "components", title: "组件", heading: "组件", slug: "/learn/components" },
    { id: "design", title: "设计", heading: "设计", slug: "/design" },
    { id: "tools", title: "维护", heading: "组件库维护", slug: "/guides/contributing" },
] as const;

export type NavigationCategory = typeof navigationCategories[number]["id"];
export interface DocumentNavigationState {
    category: NavigationCategory | null;
    sidebarId: string;
    presentation?: "desktop" | "mobile";
    select: (category: NavigationCategory | null) => void;
}
export const DocumentNavigationContext = createContext<DocumentNavigationState | null>(null);

// Wake's same-page search uses pushState, which does not emit hashchange.
export const searchFragmentEvent = "crab-docs-search-fragment";

export function watchFragment(reveal: (fragment: string) => void) {
    const changed = () => reveal(window.location.hash.slice(1));
    const selected = (event: Event) => reveal((event as CustomEvent<string>).detail);
    window.addEventListener("hashchange", changed);
    window.addEventListener(searchFragmentEvent, selected);
    return () => {
        window.removeEventListener("hashchange", changed);
        window.removeEventListener(searchFragmentEvent, selected);
    };
}

export function categoryForPath(path: string): NavigationCategory | null {
    const slug = path.replace(/^\//, "").replace(/\/$/, "");
    if (slug.startsWith("components/") || slug === "learn/components") return "components";
    if (slug === "design" || slug.startsWith("design/") || ["guides/design-styles", "guides/component-sizing", "guides/design-coverage"].includes(slug)) return "design";
    if (["guides/toolchain", "guides/contributing", "guides/dependencies"].includes(slug)) return "tools";
    return slug.startsWith("guides/") ? "start" : null;
}

export function groupsForCategory(groups: NavigationProps["groups"], category: NavigationCategory) {
    if (category === "design") return groups.filter(group => group.id === "design");
    const sections = category === "start"
        ? groups.flatMap(group => group.sections.filter(section => section.id === "project/reference"))
        : [];
    const pages = groups.flatMap(group => [...group.pages, ...group.sections.flatMap(section => sections.includes(section) ? [] : section.pages)]);
    const selectedPages = pages.filter(page => categoryForPath(page.slug) === category);
    if (category === "components") {
        return groups.filter(group => group.id === "components").map(group => ({
            ...group,
            pages: [...selectedPages.filter(page => page.slug.replace(/^\//, "") === "learn/components"), ...group.pages],
        }));
    }
    return [{ id: category, title: navigationCategories.find(item => item.id === category)!.heading, pages: selectedPages, sections }];
}

type DemoEntry = { id: string; title: string; group: string | null };
export const DemoIndexContext = createContext<((entries: DemoEntry[]) => void) | null>(null);

export function PageSections({ page, preview, children }: Pick<PageProps, "page"> & { preview?: Child; children?: Child }) {
    const headings = page.headings.filter(item => item.depth === 2);
    const [demos, setDemos] = useCell<DemoEntry[]>([]);
    const example = headings.find(item => item.title === "示例" || item.title === "工作台示例");
    const entries = bind(() => headings.flatMap(item => {
        const heading = { ...item, group: null, section: null, demo: false };
        if (item !== example) return [heading];
        let section: string | null = null;
        return [heading, ...demos().map(demo => {
            if (demo.group) section = demo.group;
            return { ...demo, section, demo: true, href: page.href + "#" + encodeURIComponent(demo.id) };
        })];
    }), () => [demos(), page.headings]);
    const component = categoryForPath(page.slug) === "components";
    const initialSection = component ? headings[0]?.id : undefined;
    const [active, setActive] = useState(initialSection);
    const [collapsed, setCollapsed] = useState<string[]>([]);
    const toggleGroup = (name: string) => setCollapsed(names => names.includes(name)
        ? names.filter(item => item !== name) : [...names, name]);
    const outlineRef = useRef<HTMLElement>(null);
    const [wide, setWide] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const outlineId = useId();
    useEffect(() => {
        const content = document.querySelector<HTMLElement>(".crab-docs-content");
        if (!content) return;
        // A restored fragment initially points into a page of placeholders.
        // Follow the requested example through their size changes only until
        // the reader starts interacting. Reuse the outline's resize observer.
        const fragment = window.location.hash;
        const restore = example && fragment.startsWith("#demo-") ? new AbortController() : null;
        let target: HTMLElement | null = null;
        if (restore) {
            const cancel = () => restore.abort();
            for (const event of ["wheel", "touchstart", "pointerdown", "keydown", "hashchange"]) {
                window.addEventListener(event, cancel, { passive: true, capture: true, signal: restore.signal });
            }
        }
        let frame = 0;
        const update = () => {
            frame = 0;
            setWide(content.clientWidth >= 1000 && window.innerWidth >= 1280);
            if (!restore || restore.signal.aborted || window.location.hash !== fragment) return;
            if (!target?.isConnected) {
                const entry = demos().find(demo => "#" + encodeURIComponent(demo.id) === fragment);
                if (entry) target = document.getElementById(entry.id);
            }
            if (target?.getClientRects().length) target.scrollIntoView({ block: "start", behavior: "instant" });
        };
        // Changing the outline also changes its observed ancestor's height. Commit
        // outside ResizeObserver delivery so WebKit can finish the current layout.
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
        observer?.observe(content);
        schedule();
        window.addEventListener("resize", schedule);
        return () => {
            restore?.abort();
            observer?.disconnect();
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
        };
    }, []);
    useLayoutEffect(() => {
        const markers = entries().map(item => document.getElementById(item.id)).filter(node => node !== null);
        let frame = 0;
        const update = () => {
            frame = 0;
            if (!markers.length || outlineRef.current?.closest("[hidden]")) return;
            const offset = Number.parseFloat(getComputedStyle(markers[0]).scrollMarginTop) || 96;
            let current = initialSection;
            let nearest = -Infinity;
            for (const marker of markers) {
                const top = marker.getBoundingClientRect().top;
                // Count the first visible card header when only the action row
                // of the preceding example remains above it.
                const threshold = offset + (marker.hasAttribute("data-component-demo-id") ? 48 : 2);
                if (top <= threshold && (top > nearest || (top === nearest && marker.id === active))) {
                    current = marker.id;
                    nearest = top;
                }
            }
            setActive(current);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
        };
    }, () => [entries()]);
    useLayoutEffect(() => {
        const outline = outlineRef.current;
        if (!outline || (!wide && !expanded)) return;
        const link = outline.querySelector<HTMLElement>('a[aria-current="location"]');
        if (!link) return;
        const box = outline.getBoundingClientRect();
        const item = link.getBoundingClientRect();
        if (item.top < box.top) outline.scrollTop += item.top - box.top;
        else if (item.bottom > box.bottom) outline.scrollTop += item.bottom - box.bottom;
    }, () => [active, wide, expanded]);
    const outline = headings.length > 0 && <aside key="outline" className="crab-docs-page-outline"
        onKeyDown={event => {
            if (wide || !expanded || event.key !== "Escape") return;
            event.preventDefault();
            setExpanded(false);
            event.currentTarget.querySelector("button")?.focus({ preventScroll: true });
        }}>
        {wide ? <p className="crab-docs-outline-label">本页内容</p> :
            <Button key="toggle" appearance="text" className="crab-docs-outline-toggle" aria-label="本页内容" aria-expanded={expanded} aria-controls={outlineId}
                icon={<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>}
                onClick={() => setExpanded(current => !current)}>
                本页内容{component && <span className="crab-docs-current-section">{() => entries().find(item => item.id === active)?.title}</span>}
            </Button>}
        <div className="crab-docs-section-collapse" data-expanded={wide || expanded} inert={!wide && !expanded} aria-hidden={!wide && !expanded}>
            <div className="crab-docs-section-clip">
                <nav ref={outlineRef} id={outlineId} className="crab-docs-page-sections" role="navigation" aria-label="章节导航" aria-hidden={!wide && !expanded}>
                    {() => entries().map(item => <div key={item.id} className="crab-docs-outline-entry" data-example={item.demo}>
                        {item.group && <Button className="crab-docs-demo-group" appearance="text"
                            aria-expanded={!collapsed.includes(item.group)} iconAfter={<NavigationChevron />}
                            onClick={() => toggleGroup(item.group!)}>{item.group}</Button>}
                        <Button appearance="text" href={item.href}
                            hidden={item.section !== null && collapsed.includes(item.section)}
                            aria-hidden={item.section !== null && collapsed.includes(item.section) ? true : undefined}
                            aria-current={active === item.id ? "location" : undefined}
                            onClick={event => {
                                if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                                event.preventDefault();
                                window.history.pushState(null, "", item.href);
                                const heading = document.getElementById(item.id);
                                setActive(item.id);
                                if (!wide) setExpanded(false);
                                if (heading) {
                                    if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
                                    heading.focus({ preventScroll: true });
                                    heading.scrollIntoView?.({ block: "start" });
                                }
                            }}>
                            {item.title}
                        </Button>
                    </div>)}
                </nav>
            </div>
        </div>
        </aside>;
    return <div className="crab-docs-reading-body" data-wide={wide && headings.length > 0}>
            {outline}
            {preview}
            {/* Keep the article in place: moving a keyed ancestor still removes
                native dialogs from the top layer. CSS places the wide outline. */}
            <div key="content" className="crab-docs-prose"><DemoIndexContext.Provider value={example ? setDemos : null}>
                {bind(() => children, () => [page.slug])}
            </DemoIndexContext.Provider></div>
        </div>;
}
