import { cx } from "@crab-dev/css";
import * as baseStyles from "./styles/base.js";
import * as contentStyles from "./styles/content.js";
import * as layoutStyles from "./styles/layout.js";
import * as pageLoadingStyles from "./styles/page-loading.js";
import * as readingStyles from "./styles/reading.js";
import * as responsiveStyles from "./styles/responsive.js";
import * as surfacesStyles from "./styles/surfaces.js";
import { bind, useCell, useLayoutEffect, useRef, useState, type Child } from "@crab-dev/aot-dom";
import Tabs from "@crab-dev/rc-tabs";
import { useMediaQuery } from "@crab-dev/rc-hooks";
import type { PageProps } from "@crab-dev/wake/docs";
import { prototypeLoaders, prototypePaths } from "../_generated/library.js";
import { ApiPanelHost } from "./apiPanel.js";
import { PageSections, watchFragment } from "./documentNavigation.js";
import { InlineExample } from "./inlineExample.js";
import { InlinePrototypeContext } from "./prototypeContext.js";
import SiteIcon from "./siteIcon.js";

export default function ComponentViews({ name, page, packageControl, preview, children }: Pick<PageProps, "page"> & {
    name: string;
    packageControl: Child;
    preview?: Child;
    children?: Child;
}) {
    const load = prototypeLoaders[name];
    const api = page.headings.find(item => item.depth === 2 && item.title === "API");
    const content = <PageSections page={{ ...page, headings: page.headings.filter(item => item !== api) }}
        preview={preview}>{children}</PageSections>;
    if (!load && !api) return <><div className={cx(pageLoadingStyles.pageHero, "crab-docs-page-hero")}>{packageControl}</div>{content}</>;

    const compact = useMediaQuery("(max-width: 1023px)");
    const frame = useRef<HTMLDivElement>(null);
    // Reading positions belong to this component page, not to the whole site.
    const positions = new Map<string, number>();
    const pendingScroll = useRef<number | null>(null);
    const [host, setHost] = useCell<HTMLDivElement | null>(null);
    const viewFor = (hash: string) => {
        if (load && (hash === "prototype" || document.getElementById(hash)?.closest(".crab-docs-component-views .crab-design-workspace"))) return "prototype";
        if (api && (hash === api.id || hash.startsWith("api-"))) return "api";
        return "preview";
    };
    const [view, setView] = useState(viewFor(window.location.hash.slice(1)));
    useLayoutEffect(() => {
        const top = pendingScroll.current;
        if (top === null) return;
        pendingScroll.current = null;
        window.scrollTo({ top, behavior: "instant" });
    }, () => [view]);
    const [visited, setVisited] = useCell(view === "prototype");
    const select = (key: string) => {
        if (key === "prototype") setVisited(true);
        setView(key);
    };
    useLayoutEffect(() => {
        let frameId = 0;
        const stop = watchFragment(id => {
            select(viewFor(id));
            cancelAnimationFrame(frameId);
            if (id.startsWith("demo-")) frameId = requestAnimationFrame(() => {
                document.getElementById(id)?.scrollIntoView({ block: "start" });
            });
        });
        return () => { stop(); cancelAnimationFrame(frameId); };
    }, []);
    const items = [
        ...(load ? [{
            key: "prototype", className: cx(readingStyles.viewTab, "crab-docs-view-tab"), label: "设计原型", icon: <SiteIcon name="prototype" />,
            children: <InlinePrototypeContext.Provider value={prototypePaths[name]}>
                {bind(() => visited() && <InlineExample load={load} />, () => [visited()])}
            </InlinePrototypeContext.Provider>,
        }] : []),
        { key: "preview", className: cx(readingStyles.viewTab, "crab-docs-view-tab"), label: "组件预览", icon: <SiteIcon name="preview" />, children: content },
        ...(api ? [{ key: "api", className: cx(readingStyles.viewTab, "crab-docs-view-tab"), label: "API", icon: <SiteIcon name="code" />, children: <div className={cx(baseStyles.prose, contentStyles.prose, readingStyles.prose, responsiveStyles.prose, surfacesStyles.prose, "crab-docs-prose")} ref={setHost} /> }] : []),
    ];
    return <ApiPanelHost.Provider value={host}>
        {compact() && <div className={cx(pageLoadingStyles.pageHero, "crab-docs-page-hero")}>{packageControl}</div>}
        <div ref={frame} className={cx(layoutStyles.viewFrame, readingStyles.viewFrame, "crab-docs-view-frame")}>
            <Tabs aria-label="组件文档" type="pill" className={cx(readingStyles.componentViews, "crab-docs-component-views")}
                items={items} value={view} tabBarExtraContent={compact() ? undefined : { right: packageControl }}
                onValueChange={key => {
                    const node = frame.current;
                    if (node && key !== view) {
                        const y = window.scrollY;
                        const inset = Number.parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
                        const start = Math.max(0, node.getBoundingClientRect().top + y - inset);
                        positions.set(view, y);
                        const next = positions.get(key) ?? Math.min(y, start);
                        pendingScroll.current = y === next ? null : next;
                    }
                    select(key);
                    window.history.pushState(null, "", "#" + (key === "api" ? api?.id : key));
                }} />
        </div>
    </ApiPanelHost.Provider>;
}
