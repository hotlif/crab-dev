import { bind, useEffect, useId, useRef, useState } from "@crab-dev/aot-dom";

import type * as UI from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import ConfigProvider from "@crab-dev/rc-config-provider";

import { DEFAULT_SITE_DESIGN, SiteContext, TutorialDirectoryContext } from "../siteContext.js";
import { categoryForPath, DocumentNavigationContext, navigationCategories } from "../documentNavigation.js";
import type { NavigationCategory } from "../documentNavigation.js";
import { consumeDocumentRecovery, DocumentRecoveryContext, rememberDocumentRecovery } from "./document-recovery.js";
import { SearchReturnFocusContext } from "./search-return-focus.js";

export function Root({ children, ...state }: UI.RootProps) {
    useEffect(() => {
        const root = document.documentElement;
        const previous = root.getAttribute("data-crab-design");
        root.setAttribute("data-crab-design", DEFAULT_SITE_DESIGN);
        return () => {
            if (previous === null) root.removeAttribute("data-crab-design");
            else root.setAttribute("data-crab-design", previous);
        };
    }, []);
    return (
        <SiteContext.Provider value={state}>
            <ConfigProvider className="crab-docs" colorMode={state.theme.resolved}>
                {children}
            </ConfigProvider>
        </SiteContext.Provider>
    );
}

export function Layout(props: UI.LayoutProps) {
    const contentId = useId();
    const sidebarId = useId();
    const searchReturnFocus = useRef(false);
    const path = () => props.route.page?.slug ?? props.route.path;
    const home = () => props.route.page?.href === props.site.homeHref || path() === "/";
    const catalog = () => path().replace(/^\//, "").replace(/\/$/, "") === "learn/components";
    const [selection, setSelection] = useState<{ path: string; category: NavigationCategory | null } | null>(null);
    const routeCategory = () => categoryForPath(path()) ?? "start";
    const category = selection?.path === path() ? selection.category : routeCategory();
    // Desktop navigation stays visible; only the mobile accordion can have no expanded category.
    const navigation = { get category() { return routeCategory(); }, sidebarId,
        select: (value: NavigationCategory | null) => setSelection({ path: path(), category: value }) };
    // DOM reference for the in-page keyboard shortcut; it does not trigger routing.
    const content = useRef<HTMLDivElement>(null);
    const recoveryTarget = useRef<string | null>(null);
    useEffect(() => {
        if (recoveryTarget.current !== path()) recoveryTarget.current = null;
    });
    const recovery = {
        request() {
            recoveryTarget.current = path();
            // Wake's public retry reloads the document. Carry this one focus
            // request across that reload without changing navigation or drafts.
            rememberDocumentRecovery(path());
            content.current?.focus({ preventScroll: true });
        },
        complete(slug: string, heading: HTMLElement | null) {
            const stored = consumeDocumentRecovery();
            const requested = recoveryTarget.current;
            if ((requested ?? stored) !== slug) return;
            recoveryTarget.current = null;
            const active = document.activeElement;
            if (active === content.current || (!requested && stored === slug && active === document.body)) {
                heading?.focus({ preventScroll: true });
            }
        },
    };
    const [directory, setDirectory] = useState<HTMLDivElement | null>(null);
    const component = () => /(^|\/)components\//.test(path());
    return (
        <SearchReturnFocusContext.Provider value={searchReturnFocus}>
        <TutorialDirectoryContext.Provider value={component() ? null : directory}>
            <DocumentNavigationContext.Provider value={navigation}>
                <div className="crab-docs-layout" data-home={bind(home)} data-catalog={bind(catalog)}
                    data-reading={bind(() => !!props.route.page && !home() && !catalog())}
                    data-navigation-open={bind(() => !home() && !catalog())}>
                    <Button className="crab-docs-skip-link" appearance="primary" href={`#${contentId}`}
                        onClick={event => {
                            event.preventDefault();
                            const main = content.current?.querySelector("main");
                            if (main) {
                                main.focus({ preventScroll: true });
                                main.scrollIntoView?.({ block: "start" });
                            } else props.route.focusContent();
                        }}>
                        跳到主要内容
                    </Button>
                    <div className="crab-docs-topbar">{props.header}</div>
                    <div className="crab-docs-alpha-note" role="note" aria-label="Alpha 预览版">
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 9v4m0 4h.01" />
                        </svg>
                        <div><strong>Alpha 预览版</strong>当前版本极不稳定，API、组件行为及版本号均可能随时发生变化，暂不建议用于生产环境。</div>
                    </div>
                    <div className="crab-docs-grid">
                        <aside className="crab-docs-sidebar" id={sidebarId} aria-label={navigationCategories.find(item => item.id === navigation.category)?.heading}>
                            <div className="crab-docs-sidebar-scroll" key={navigation.category}>{props.navigation}</div>
                        </aside>
                        <DocumentRecoveryContext.Provider value={recovery}>
                            <div className="crab-docs-content" id={contentId} ref={content}
                                role="group" aria-label="文档内容" tabIndex={-1}>{props.children}</div>
                        </DocumentRecoveryContext.Provider>
                        <aside className="crab-docs-directory">
                            <div className="crab-docs-directory-panel">
                                <div ref={setDirectory} />
                                {props.tableOfContents}
                            </div>
                        </aside>
                    </div>
                    <DocumentNavigationContext.Provider value={{ ...navigation, category }}>
                        {props.mobileNavigation}
                    </DocumentNavigationContext.Provider>
                    {props.searchDialog}
                </div>
            </DocumentNavigationContext.Provider>
        </TutorialDirectoryContext.Provider>
        </SearchReturnFocusContext.Provider>
    );
}
