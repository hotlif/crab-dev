import { designPresentation } from "../designPresentation.js";
import { bind, useEffect, useLayoutEffect, useId, useRef, useState } from "@crab-dev/aot-dom";

import type * as UI from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import ConfigProvider from "@crab-dev/rc-config-provider";

import { DEFAULT_SITE_DESIGN, SiteContext, TutorialDirectoryContext } from "../siteContext.js";
import { categoryForPath, DocumentNavigationContext, navigationCategories } from "../navigationCategories.js";
import type { NavigationCategory } from "../navigationCategories.js";
import { consumeDocumentRecovery, DocumentRecoveryContext, rememberDocumentRecovery } from "./document-recovery.js";
import { SearchReturnFocusContext } from "./search-return-focus.js";
import "../siteStyles.js";
import "../documentStyles.js";
import { cx } from "@crab-dev/css";
import * as designStyles from "../designStyles.js";
import * as paletteStyles from "../paletteStyles.js";
import * as baseStyles from "../styles/base.js";
import * as layoutStyles from "../styles/layout.js";
import * as motionStyles from "../styles/motion.js";
import * as pageLoadingStyles from "../styles/page-loading.js";
import * as responsiveStyles from "../styles/responsive.js";
import * as surfacesStyles from "../styles/surfaces.js";

export function Root({ children, ...state }: UI.RootProps) {
    // Keep the complementary range out of the CSS minifier, which currently
    // turns unicode-range into an invalid declaration. Register without loading.
    useLayoutEffect(() => {
        if (typeof globalThis.FontFace === "undefined" || !document.fonts) return;
        const base = state.site.basePath.replace(/\/$/, "");
        // Production home already declares the core face in its critical CSS.
        const core = document.querySelector("style[data-home-critical]") ? null
            : new globalThis.FontFace("Roboto", `url("${base}/fonts/roboto-core.woff2")`, { weight: "100 900", display: "swap" });
        if (core) document.fonts.add(core);
        const latin = new globalThis.FontFace("Roboto", `url("${base}/fonts/roboto-latin.woff2")`, {
            weight: "100 900", display: "swap",
            unicodeRange: "U+A1-A4,U+A6-B6,U+B8-FF,U+131,U+152-153,U+2BC,U+2C6,U+2DA,U+2DC,U+300-301,U+303,U+309,U+323,U+2002,U+2009,U+200B,U+2013-2014,U+2018-201A,U+201E,U+2022,U+2032-2033,U+2039-203A,U+2044,U+20AC,U+2122,U+2212,U+FEFF,U+FFFD",
        });
        document.fonts.add(latin);
        return () => {
            if (core) document.fonts.delete(core);
            document.fonts.delete(latin);
        };
    }, []);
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
            <ConfigProvider className={cx(designStyles.docsRoot, paletteStyles.docsRoot, baseStyles.docsRoot, motionStyles.docsRoot, responsiveStyles.docsRoot, surfacesStyles.docsRoot, "crab-docs")} colorMode={state.theme.resolved}>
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
                <div className={cx(layoutStyles.layout, pageLoadingStyles.layout, "crab-docs-layout")} data-home={bind(home)} data-catalog={bind(catalog)}
                    data-reading={bind(() => !!props.route.page && !home() && !catalog())}
                    data-navigation-open={bind(() => !home() && !catalog())}>
                    <Button className={baseStyles.skipLink} appearance="primary" href={`#${contentId}`}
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
                    <div className={cx(responsiveStyles.topbar, "crab-docs-topbar")}>{props.header}</div>
                    <div className="crab-docs-grid">
                        <aside className={cx(layoutStyles.sidebar, "crab-docs-sidebar")} id={sidebarId} aria-label={navigationCategories.find(item => item.id === navigation.category)?.heading}>
                            <div className={cx(layoutStyles.sidebarScroll, "crab-docs-sidebar-scroll")} key={navigation.category}>{bind(() => home() || catalog() ? null : props.navigation)}</div>
                        </aside>
                        <DocumentRecoveryContext.Provider value={recovery}>
                            <div className={cx(baseStyles.content, layoutStyles.content, "crab-docs-content")} id={contentId} ref={content}
                                role="group" aria-label="文档内容" tabIndex={-1}>{props.children}</div>
                        </DocumentRecoveryContext.Provider>
                        <aside className="crab-docs-directory">
                            <div className="crab-docs-directory-panel">
                                <div ref={setDirectory} />
                                {props.tableOfContents}
                            </div>
                        </aside>
                    </div>
                    <div className={cx(layoutStyles.alphaNote, "crab-docs-alpha-note")} role="note" aria-label="Alpha 预览版">
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 9v4m0 4h.01" />
                        </svg>
                        <div><strong>Alpha 预览版</strong>{designPresentation.alphaNotice}</div>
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
