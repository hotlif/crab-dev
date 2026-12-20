import { cx } from "@crab-dev/css";
import * as paletteStyles from "../paletteStyles.js";
import * as baseStyles from "../styles/base.js";
import * as feedbackStyles from "../styles/feedback.js";
import * as navigationStyles from "../styles/navigation.js";
import * as pageLoadingStyles from "../styles/page-loading.js";
import * as responsiveStyles from "../styles/responsive.js";
import * as surfacesStyles from "../styles/surfaces.js";
import * as contentStyles from "../styles/content.js";
import * as previewStyles from "../styles/preview.js";
import * as readingStyles from "../styles/reading.js";
import { bind, isMountable, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type DOMEvent } from "@crab-dev/aot-dom";

import type * as UI from "@crab-dev/wake/docs";
import { componentGzipBytes } from "../../_build/component-sizes.mjs";
import { performanceSummary } from "../../_generated/performance.js";
import { stability } from "../../_generated/stability.js";
import { componentInfo } from "../../_generated/component-info.js";
import Button from "@crab-dev/rc-button";
import CodeHighlight, { isCodeHighlightLanguage } from "@crab-dev/rc-code-highlight";
import { useConfig } from "@crab-dev/rc-config-provider";

import Dialog from "@crab-dev/rc-dialog";

import LineEdit from "@crab-dev/rc-line-edit";

import Segmented from "@crab-dev/rc-segmented";
import { Loading } from "./loading.js";
import { useMediaQuery } from "@crab-dev/rc-hooks";
import { resolveSiteHref, useSiteHref } from "../siteContext.js";
import { PageSections, watchFragment } from "../documentNavigation.js";

import SiteIcon from "../siteIcon.js";
import { ComponentDemoScope } from "../componentDemo.js";
import ComponentHeroPreview from "../componentHeroPreview.js";
import { isStandaloneDemo } from "../demoDelivery.mjs";
import { SearchIcon } from "./icons.js";
import { follow } from "./header.js";
export { default as PageLoading } from "./page-loading.js";
export { PageError, NotFound } from "./document-state.js";
import { EmptyFeedback, ErrorFeedback } from "./feedback.js";
import { DocumentRecoveryContext } from "./document-recovery.js";
import ComponentViews from "../componentViews.js";
import { componentPreviews } from "../../_generated/component-previews.js";
import type { ComponentPreviewRecord } from "../componentHeroPreview.js";
import { designSystemRegistry } from "@crab-dev/rc-token-semantic";
import { designPresentation } from "../designPresentation.js";

export function revealDocumentLink(event: DOMEvent<HTMLElement, FocusEvent>) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link || !event.currentTarget.contains(link) || link.closest("[data-wake-demo], [data-live-example]")) return;
    const scrollport = link.closest<HTMLElement>(".crab-docs-prose > .table-scroll");
    if (!scrollport || !event.currentTarget.contains(scrollport) || scrollport.clientWidth <= 0
        || scrollport.scrollWidth <= scrollport.clientWidth) return;
    // Native Tab scrolling can leave a partially visible link clipped. Reveal it
    // within this document-owned horizontal scrollport without moving the page.
    const box = scrollport.getBoundingClientRect();
    const left = box.left + scrollport.clientLeft;
    const right = left + scrollport.clientWidth;
    const rect = link.getBoundingClientRect();
    const style = link.ownerDocument.defaultView?.getComputedStyle(link);
    const outline = Math.max(0, Number.parseFloat(style?.outlineWidth ?? "") || 0)
        + Math.max(0, Number.parseFloat(style?.outlineOffset ?? "") || 0);
    const start = rect.left - outline;
    const end = rect.right + outline;
    // An oversized label cannot fit at once; expose its reading-order start.
    const delta = end - start > scrollport.clientWidth
        ? style?.direction === "rtl" ? end - right : start - left
        : start < left ? start - left : end > right ? end - right : 0;
    if (delta !== 0) scrollport.scrollBy({ left: delta, behavior: "instant" });
}

export function TableOfContents({
    headings,
    activeId,
    navigate,
    variant,
    route,
}: UI.TableOfContentsProps) {
    const component = () => /(^|\/)components\//.test(route.page?.slug ?? route.path);
    const visible = headings.filter((heading) => component() ? heading.depth === 2 : heading.depth <= 3);
    // Component pages show chapters only; a nested heading keeps its parent chapter active.
    const currentId = () => component()
        ? headings.slice(0, headings.findIndex(heading => heading.id === activeId) + 1)
            .findLast(heading => heading.depth === 2)?.id
        : activeId;
    if (!visible.length) return null;
    return (
        <nav className={cx(contentStyles.toc, navigationStyles.toc)} role="navigation" data-variant={variant} aria-label="本页目录">
            <strong>本页内容</strong>
            {visible.map((heading) => (
                <Button
                    key={heading.id}
                    appearance="text"
                    href={heading.href}
                    aria-current={currentId() === heading.id ? "location" : undefined}
                    onClick={(event) => follow(event, heading.id, navigate)}
                >
                    <span title={heading.title}>{heading.title}</span>
                </Button>
            ))}
        </nav>
    );
}

const phases = ["Experimental", "Alpha", "Beta", "RC", "Stable"];
const guidance: Record<string, string> = {
    experimental: "仅供探索和验证。接口与交互仍可能变化，建议在独立示例中试用。",
    alpha: "适合团队内部试用。升级前请核对接口和核心交互。",
    beta: "可用于非关键业务。接口已部分冻结，升级前请做回归测试。",
    rc: "上线候选版本。接口已冻结，建议在目标环境完成上线验证。",
    stable: "已通过生产验收。可用于生产项目，升级时请查阅变更记录。",
    deprecated: "已停止推荐使用。请按迁移方案替换现有用法。",
};

function QualityDetail({ slug }: { slug: string }) {
    const [view, setView] = useState("stability");
    return <div className={readingStyles.quality}>
        <Segmented aria-label="质量详情" size="small" value={view} onValueChange={value => setView(String(value))}
            options={[{ label: "稳定性详情", value: "stability" }, { label: "性能报告", value: "performance" }]} />
        {view === "performance" ? <PerformanceDetail slug={slug} /> : <StabilityDetail slug={slug} />}
    </div>;
}

function PerformanceDetail({ slug }: { slug: string }) {
    const href = useSiteHref();
    const data = performanceSummary[slug];
    return <div className={readingStyles.detail}>
        {data ? <>
            <div className={readingStyles.packageMeta}>@crab-dev/{slug} · {data.date} UTC</div>
            <p>生命周期检测 · {data.lifecycle}</p>
            <dl>
                <div><dt>指标达标率</dt><dd>{Math.round(data.passed * 100 / data.total)}%</dd></div>
                <div><dt>达标指标</dt><dd>{data.passed} / {data.total}</dd></div>
                <div><dt>测试场景</dt><dd>{data.count}</dd></div>
                <div><dt>性能回退</dt><dd>{data.baselineCount ? data.regressions : "无基线"}</dd></div>
            </dl>
            {data.baselineCount > 0 && data.baselineCount < data.total &&
                <p>{data.baselineCount} / {data.total} 项指标有历史基线，其余仅检查预算。</p>}
            <div className={readingStyles.performanceRows}>
                {data.rows.map(row => <div key={row.label}>
                    <span>{row.label}<small>预算 {row.limit}{row.change === "—" ? "" : " · 变化 " + row.change}</small></span>
                    <strong>{row.value}</strong><span data-met={String(row.result === "达标")}>{row.result}</span>
                </div>)}
            </div>
        </> : <div><strong>暂无数据</strong><div>该组件尚无完整的性能测试记录。</div></div>}
        <nav aria-label="性能参考">
            {data && <a href={href("guides/performance-detail#" + slug)}>查看完整性能报告</a>}
            <a href={href("guides/performance-report")}>全部组件性能报告</a>
            <a href={href("guides/performance")}>测试规范</a>
        </nav>
    </div>;
}

function StabilityDetail({ slug }: { slug: string }) {
    const href = useSiteHref();
    const { version, status, tag, planned } = componentInfo[slug];
    const { lines, branches, passed, visual, next, checks } = stability[slug];
    const contract = slug === "rc-token-global";
    const percent = (value: number | null) => value == null ? (contract ? "不适用" : "待测") : value + "%";
    return <div className={readingStyles.detail}>
        <div className={readingStyles.packageMeta}>@crab-dev/{slug} · v{version}</div>
        {tag && <div>npm 渠道 <code>@{tag}</code>{planned && <span> · 计划版本 v{planned}（尚未发布）</span>}</div>}
        {status === "deprecated" ? <strong>Deprecated</strong> :
            <ol aria-label="稳定性阶段">{phases.map(phase =>
                <li key={phase} aria-current={phase.toLowerCase() === status ? "step" : undefined}>{phase}</li>)}</ol>}
        <div>{guidance[status]}</div>
        <dl>
            <div><dt>行覆盖率</dt><dd>{percent(lines)}</dd></div>
            <div><dt>分支覆盖率</dt><dd>{percent(branches)}</dd></div>
            <div><dt>{contract ? "检查方式" : "通过用例"}</dt><dd>{contract ? "令牌契约" : passed ?? "待测"}</dd></div>
            <div><dt>视觉验收</dt><dd>{visual === "verified" ? "已验收" : visual === "partial" ? "部分覆盖" : "无需独立验收"}</dd></div>
        </dl>
        {next && <div>
            <div className={readingStyles.checkHeading}>
                <strong>晋级 {next} 的条件</strong>
                <span>已满足 {checks.filter(([, met]) => met).length} / {checks.length}</span>
            </div>
            <ul>{checks.map(([label, met]) => <li key={label}>
                <span role="img" aria-label={met ? "已满足" : "待验证"} title={met ? "已满足" : "待验证"} data-met={String(met)}>
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d={met ? "m8 12 3 3 5-6" : "M12 7v5l3 2"} />
                    </svg>
                </span>{label}
            </li>)}</ul>
        </div>}
        <nav aria-label="稳定性参考">
            <a href={href("guides/stability")}>稳定性规范</a>
            <a href={href("guides/stability-report")}>全部组件审计报告</a>
        </nav>
    </div>;
}

function PackageName({ slug, theme }: { slug: string; theme: string }) {
    const name = `@crab-dev/${slug}`;
    const [message, setMessage] = useState("");
    const [open, setOpen] = useState(false);
    const { designSystem } = useConfig();
    const info = componentInfo[slug];
    const gzipBytes = componentGzipBytes[slug];
    const install = info?.tag ? "yarn add " + name + "@" + info.tag : "";
    async function copy(text: string) {
        try {
            await navigator.clipboard.writeText(text);
            setMessage(text === name ? "已复制" : "安装命令已复制");
        } catch {
            setMessage(text === name ? "请手动复制包名" : install);
        }
    }
    return <><div className={cx(readingStyles.packageInfo, "crab-docs-package")}>
        <span className={readingStyles.packageName}>
            <code>{name}</code>
            <Button appearance="text" size="s" aria-label={`复制包名 ${name}`} title="复制包名"
                icon={<SiteIcon name="copy" />} onClick={() => copy(name)} />
        </span>
        {info && <Button appearance="text" size="s" className={readingStyles.version} aria-haspopup="dialog" title="查看稳定性与性能报告" onClick={() => setOpen(true)}>
            v{info.planned ?? info.version} · {info.planned ? "计划" : "评级 " + (info.status === "rc" ? "RC" : info.status.charAt(0).toUpperCase() + info.status.slice(1))}
        </Button>}
        {gzipBytes !== undefined && (
            <span className={readingStyles.componentSize}
                title="本包 ESM 与公开 CSS 的 gzip 体积，不含外部依赖和额外资源。实际增量取决于打包方式。">
                {(gzipBytes / 1000).toFixed(2)} KB gzip
            </span>
        )}
        {install && <Button className="crab-docs-install" appearance="text" size="s" aria-label="复制安装命令"
            title={install} onClick={() => copy(install)}>复制安装命令</Button>}
        <span role="status">{message}</span>
    </div>
    {info && <Dialog open={open} onOpenChange={setOpen} footer={null}
        className={cx(paletteStyles.surface, baseStyles.dialog, responsiveStyles.dialog, readingStyles.stabilityDialog)}
        data-theme={theme} data-crab-design={designSystem}
        title={info.title + " · 质量详情"}>
        <QualityDetail slug={slug} />
    </Dialog>}</>;
}

export function Page({ theme, page, previous, next, route, site, children }: UI.PageProps) {
    const { designSystem } = useConfig();
    const recovery = useContext(DocumentRecoveryContext);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    // 例外：持有本站正文 DOM，将历史 Markdown 根路径链接适配到公开部署前缀。
    const article = useRef<HTMLElement>(null);
    useLayoutEffect(() => {
        // The directory ref can settle in the same commit. Restore focus once the final heading is mounted.
        let active = true;
        queueMicrotask(() => {
            if (!active) return;
            const heading = article.current?.querySelector<HTMLElement>("h1") ?? null;
            // On the first lazy document load the router can only focus main.
            // Hand off to the heading unless focus has moved or a fragment owns it.
            if (heading && !window.location.hash && heading.closest("main") === document.activeElement) {
                heading.focus({ preventScroll: true });
            }
            recovery?.complete(page.slug, heading);
        });
        return () => { active = false; };
    }, () => [page.slug, recovery]);
    useLayoutEffect(() => {
        const base = site.basePath.replace(/\/$/, "");
        if (!base) return;
        for (const anchor of article.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ??
            []) {
            if (anchor.closest("[data-wake-demo]")) continue;
            const href = anchor.getAttribute("href");
            if (
                !href ||
                !href.startsWith("/") ||
                href.startsWith("//") ||
                href === base ||
                href.startsWith(`${base}/`)
            )
                continue;
            anchor.setAttribute("href", resolveSiteHref(href, route.href));
        }
    }, () => [children, page.slug, route.href, site.basePath]);
    const home = page.href === site.homeHref;
    const catalog = page.slug.replace(/^\//, "") === "learn/components";
    const designWorkspace = /^\/?design(?:\/|$)/.test(page.slug);
    const component = /^\/?components\/[^/]+$/.test(page.slug);
    const packageName = page.slug.split("/").at(-1) ?? "";
    const previews: Readonly<Partial<Record<string, ComponentPreviewRecord>>> = componentPreviews;
    const preview = previews[packageName]?.designs?.[designSystem] ?? previews[packageName];
    const hasFederatedHero = component && preview !== undefined && !isStandaloneDemo(`${packageName}/${preview.id}`);
    const exampleHref = page.headings.find(item => item.depth === 2 && (item.title === "示例" || item.title === "工作台示例"))?.href;
    const pageTail = !home && <>
        <nav className={cx(contentStyles.pager, readingStyles.pager)} role="navigation" aria-label="文档翻页">
            {previous && <Button appearance="text" href={previous.href}
                onClick={(event) => follow(event, previous.slug, route.navigate)}>
                <span className={readingStyles.pagerLabel}>← 上一篇</span><strong>{previous.title}</strong>
            </Button>}
            {next && <Button appearance="text" href={next.href}
                onClick={(event) => follow(event, next.slug, route.navigate)}>
                <span className={readingStyles.pagerLabel}>下一篇 →</span><strong>{next.title}</strong>
            </Button>}
        </nav>
        <footer className={readingStyles.footer}>
            <div><strong>Crab UI</strong><p>{designPresentation.footer}</p></div>
            <nav aria-label="页脚导航">
                <Button appearance="text" href={route.href("guides/getting-started")}>开始使用</Button>
                <Button appearance="text" href={route.href("guides/accessibility")}>无障碍</Button>
                {site.repositoryUrl && <Button appearance="text" href={site.repositoryUrl}>GitHub ↗</Button>}
            </nav>
            <Button appearance="outlined" className="crab-docs-back-top" aria-label="返回顶部" icon={<SiteIcon name="up" />}
                onClick={() => {
                    article.current?.querySelector("h1")?.focus({ preventScroll: true });
                    window.scrollTo({ top: 0 });
                }} />
        </footer>
    </>;
    if (designWorkspace) return <article ref={article} className={cx(baseStyles.page, contentStyles.page, readingStyles.page, responsiveStyles.page, "crab-docs-page")} data-reading="true">
        {bind(() => children, () => [page.slug])}
        {pageTail}
    </article>;
    return (
        <article ref={article} className={cx(baseStyles.page, contentStyles.page, readingStyles.page, responsiveStyles.page, "crab-docs-page")} data-home={home} data-component={component} data-reading={!home && !catalog}
            onFocusCapture={revealDocumentLink}>
            <ComponentDemoScope key={page.slug} hasHero={hasFederatedHero}>
            <div className={cx(readingStyles.pageMain, "crab-docs-page-main")}>
                {!home && (
                    <div className={cx(pageLoadingStyles.pageHero, "crab-docs-page-hero")}>
                        <header className={cx(contentStyles.pageHeading, readingStyles.pageHeading, responsiveStyles.pageHeading, "crab-docs-page-heading")}>
                            {!component && <div className={cx(readingStyles.designLabel, "crab-docs-design-label")}>
                                <SiteIcon name={catalog ? "components" : "learn"} />
                                {designSystemRegistry[designSystem].fullName + " 文档"}
                            </div>}
                            <h1 tabIndex={-1}>{page.title}</h1>
                            <p>{page.description}</p>
                            {component && (
                                <>
                                    {reducedMotion() && <p className="crab-docs-motion-note" role="status">
                            已启用减少动态效果，示例中的位移与展开动画已减弱。
                                    </p>}
                                </>
                            )}
                        </header>
                    </div>
                )}
                {/* Appearance changes update the mounted article. Only a new route replaces its content. */}
                {bind(() => component ? <ComponentViews key={page.slug} name={packageName} page={page}
                    packageControl={<PackageName slug={packageName} theme={theme.resolved} />}
                    preview={hasFederatedHero && <ComponentHeroPreview key={page.slug} name={packageName} exampleHref={exampleHref} />}>{children}</ComponentViews>
                    : !home && !catalog ? <PageSections key={page.slug} page={page}>{children}</PageSections>
                    : <div className={cx(baseStyles.prose, contentStyles.prose, readingStyles.prose, responsiveStyles.prose, surfacesStyles.prose, "crab-docs-prose")}>{bind(() => children, () => [page.slug])}</div>, () => [page.slug])}
                {pageTail}
            </div>
            </ComponentDemoScope>
        </article>
    );
}

function OtherCode({ code, children }: Pick<UI.CodeBlockProps, "code" | "children">) {
    const lines = code.replace(/\r\n?/g, "\n").split("\n");
    const rendered = typeof children === "function" && !isMountable(children) ? children() : children;
    const highlighted = Array.isArray(rendered) ? rendered : rendered == null ? [] : [rendered];
    const content = highlighted.length === lines.length ? highlighted : lines;
    return <pre tabIndex={0}><code>
        {content.map((line, index) => <span className={cx(contentStyles.codeLine, "crab-docs-code-line")} key={index}>{line || "\n"}</span>)}
    </code></pre>;
}

export function CodeBlock({
    title,
    language,
    code,
    children,
    copy,
    copyStatus,
}: UI.CodeBlockProps) {
    return (
        <figure className={cx(contentStyles.code, responsiveStyles.code, surfacesStyles.code, "crab-docs-code")}>
            <figcaption>
                <span>{title || language || "代码"}</span>
                <Button size="s" appearance="text" onClick={copy}>
                    {copyStatus === "copied"
                        ? "已复制"
                        : copyStatus === "error"
                            ? "重试复制"
                            : "复制"}
                </Button>
            </figcaption>
            {isCodeHighlightLanguage(language ?? "")
                ? <CodeHighlight code={code} aria-label={title || language || "代码"} />
                : <OtherCode code={code}>{children}</OtherCode>}
            {copyStatus === "error" && <p className={feedbackStyles.copyFeedback} role="status">复制失败，请重试或手动选择代码。</p>}
        </figure>
    );
}

function groupApiProperties(symbol: string, properties: UI.ApiTableProps["properties"]) {
    type Property = (typeof properties)[number];
    const sections: Record<string, Property[]> = { 属性: [], 事件: [], 方法: [] };
    for (const item of properties) {
        const kind = /^on[A-Z]/.test(item.name) ? "事件"
            : symbol.endsWith("Handle") && item.type_text.includes("=>") ? "方法" : "属性";
        sections[kind].push(item);
    }
    return Object.entries(sections).filter(([, items]) => items.length);
}

export function ApiTable(props: Pick<UI.ApiTableProps, "symbol" | "description" | "total" | "properties" | "inherited" | "warnings" | "filter" | "setFilter" | "error">) {
    const filterInput = useRef<HTMLInputElement>(null);
    const filtered = props.filter.trim().length > 0;
    const anchor = "api-" + props.symbol;
    useLayoutEffect(() => {
        let frame = 0;
        const reveal = (id: string) => {
            cancelAnimationFrame(frame);
            if (id !== anchor && !id.startsWith(anchor + "-")) return;
            if (props.filter && id !== anchor) props.setFilter("");
            // The API portal, expanded native table and cleared filter must be
            // committed before the row has a measurable position.
            frame = requestAnimationFrame(() => {
                if (window.location.hash !== "#" + id) return;
                document.getElementById(id)?.scrollIntoView?.({ block: "start", behavior: "instant" });
            });
        };
        const stop = watchFragment(reveal);
        reveal(window.location.hash.slice(1));
        return () => { stop(); cancelAnimationFrame(frame); };
    }, () => [props.symbol]);
    const sections = bind(() => groupApiProperties(props.symbol, props.properties), () => [props.symbol, props.properties]);
    return (
        <section role="region" id={anchor} className={cx(contentStyles.api, "crab-docs-api")} aria-label={`${props.symbol} 属性参考`}>
            <div className={cx(contentStyles.apiHeading, "crab-docs-api-heading")}>
                <strong><a href={"#" + anchor}>{props.symbol}</a></strong>
                <span>
                    {props.properties.length} / {props.total} 项属性
                </span>
            </div>
            {props.description && <p>{props.description}</p>}
            <LineEdit
                className={contentStyles.apiFilter}
                ref={filterInput}
                aria-label="筛选 API 属性"
                placeholder="筛选属性…"
                prefix={<SearchIcon />}
                value={props.filter}
                onValueChange={(value) => props.setFilter(value)}
            />
            {props.error && (
                <ErrorFeedback title="API 加载失败" detail={props.error}>
                    属性说明暂时无法显示，可以先阅读本页的用法与示例，稍后重新打开文档。
                </ErrorFeedback>
            )}
            {() => sections().map(([kind, items]) => (
                <div key={kind} className={contentStyles.apiGroup}>
                    <strong>{kind}</strong>
                    <dl className={cx(contentStyles.properties, responsiveStyles.properties, "crab-docs-properties")} aria-label={kind}>
                        {items.map(property => {
                            const id = anchor + "-" + property.name;
                            return <div key={property.name} id={id}>
                                <dt>
                                    <a href={"#" + encodeURIComponent(id)}><code>{property.name}</code></a>
                                    {property.required && <span data-kind="required">必填</span>}
                                    {property.deprecated && <span data-kind="deprecated">已弃用</span>}
                                </dt>
                                <dd>
                                    {property.description && !/^暂无说明。?$/.test(property.description) && <p>{property.description}</p>}
                                    <code>{property.type_text}</code>
                                    {kind === "属性" && property.default_value != null && <span className={cx(contentStyles.muted, "crab-docs-muted")}>默认值：<code>{property.default_value}</code></span>}
                                    {property.since && <span className={cx(contentStyles.muted, "crab-docs-muted")}> 自 {property.since}</span>}
                                </dd>
                            </div>;
                        })}
                    </dl>
                </div>
            ))}
            {!props.error && props.properties.length === 0 && (
                <EmptyFeedback search={filtered} title={filtered ? "没有匹配的属性" : "暂无属性说明"}
                    description={filtered ? "试试更短的属性名，或清除筛选查看全部属性。" : "可继续查看组件用法、继承属性与示例。"}
                    actions={filtered && <Button appearance="outlined" onClick={() => {
                        props.setFilter("");
                        filterInput.current?.focus();
                    }}>清除筛选</Button>} />
            )}
            {props.inherited.length > 0 && (
                <details>
                    <summary>继承属性（{props.inherited.length}）</summary>
                    <ul>
                        {props.inherited.map((item, index) => (
                            <li key={`${item.name}-${index}`}>
                                <code>
                                    {item.name}: {item.type_text}
                                </code>{" "}
                                — {item.source}
                            </li>
                        ))}
                    </ul>
                </details>
            )}
            {props.warnings.length > 0 && (
                <details>
                    <summary>类型提取提示</summary>
                    <ul>
                        {props.warnings.map((warning, index) => (
                            <li key={index}>{warning}</li>
                        ))}
                    </ul>
                </details>
            )}
        </section>
    );
}

export function Demo(props: UI.DemoProps) {
    const { designSystem: design } = useConfig();
    const [dialogSurface, setDialogSurface] = useState(false);
    const codeId = useId();
    // Dialog 退出动画结束前继续承载唯一 preview，包含外部状态驱动的关闭。
    useEffect(() => {
        if (props.fullscreen) setDialogSurface(true);
    });
    const inDialog = props.fullscreen || dialogSurface;
    const preview = (
        <div
            className={previewStyles.demoViewport}
            data-viewport={props.viewport}
            data-background={props.background}
            data-padding={props.padding === "0" || props.padding === "0px" ? "none" : "default"}
            data-wake-demo
        >
            {props.preview}
        </div>
    );
    return (
        <section className={cx(previewStyles.demo, surfacesStyles.demo)} aria-busy={props.loading}>
            <h3>{props.title}</h3>
            <p>{props.description}</p>
            {props.loading && (
                <Loading kind="demo" label="正在加载示例" />
            )}
            {props.error && (
                <ErrorFeedback title="示例加载失败" detail={props.error}>
                    预览暂时无法显示，可以展开下方源码继续阅读。
                </ErrorFeedback>
            )}
            {!inDialog && preview}
            <div className={cx(baseStyles.actions, "crab-docs-actions")}>
                <Button
                    aria-expanded={props.codeOpen}
                    aria-controls={codeId}
                    onClick={() => props.setCodeOpen(!props.codeOpen)}
                >
                    源码
                </Button>
                <Segmented
                    aria-label="示例视口"
                    size="small"
                    value={props.viewport}
                    options={[
                        { label: "自适应", value: "responsive" },
                        { label: "平板", value: "tablet" },
                        { label: "手机", value: "mobile" },
                    ]}
                    onValueChange={(value) => {
                        if (value === "responsive" || value === "tablet" || value === "mobile")
                            props.setViewport(value);
                    }}
                />
                <Button onClick={() => props.setFullscreen(true)}>全屏</Button>
                <Button onClick={props.copy}>{props.copied ? "已复制" : "复制源码"}</Button>
            </div>
            <div id={codeId} hidden={!props.codeOpen} className={cx(contentStyles.code, responsiveStyles.code, surfacesStyles.code, "crab-docs-code")}>
                {props.codeOpen && (isCodeHighlightLanguage(props.sourceLanguage ?? "tsx")
                    ? <CodeHighlight code={props.source} aria-label={props.title} />
                    : <pre tabIndex={0}><code>{props.highlightedSource || props.source}</code></pre>)}
            </div>
            <Dialog
                className={cx(paletteStyles.surface, baseStyles.dialog, responsiveStyles.dialog, previewStyles.fullscreen, "crab-docs-dialog")}
                data-theme={props.theme.resolved}
                data-crab-design={design}
                title={props.title}
                open={props.fullscreen}
                onOpenChange={props.setFullscreen}
                ref={(node) => {
                    const closed = () => setDialogSurface(false);
                    node?.addEventListener("close", closed);
                    return () => node?.removeEventListener("close", closed);
                }}
            >
                {inDialog && preview}
            </Dialog>
        </section>
    );
}
