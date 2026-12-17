import { cx } from "@crab-dev/css";
import * as paletteStyles from "../paletteStyles.js";
import * as baseStyles from "../styles/base.js";
import * as feedbackStyles from "../styles/feedback.js";
import * as motionStyles from "../styles/motion.js";
import * as responsiveStyles from "../styles/responsive.js";
import * as surfacesStyles from "../styles/surfaces.js";
import * as searchStyles from "../styles/search.js";
import { bind, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "@crab-dev/aot-dom";

import type * as UI from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import { useConfig } from "@crab-dev/rc-config-provider";

import Dialog from "@crab-dev/rc-dialog";

import LineEdit from "@crab-dev/rc-line-edit";

import { SpinIndicator } from "@crab-dev/rc-spin";
import { EmptyFeedback, ErrorFeedback } from "./feedback.js";

import { SearchIcon } from "./icons.js";
import { SearchReturnFocusContext } from "./search-return-focus.js";
import { searchFragmentEvent } from "../documentNavigation.js";
import { componentInfo } from "../../_generated/component-info.js";

type SearchIndex = typeof import("../../_generated/component-search.js");
type Result = UI.SearchState["results"][number];

function resultKind(result: Result) {
    if (/^\/?components\/[^#]+$/.test(result.slug)) return "组件";
    if (result.slug.includes("#api-")) return "API";
    if (result.title.includes(" — ") || result.slug.includes("#demo-")) return "示例";
    if (/^\/?design\//.test(result.slug)) return "设计";
    if (/^\/?learn\//.test(result.slug)) return "教程";
    return searchResultKind(result.kind) ?? (result.slug.includes("#") ? "章节" : "指南");
}

function lookupProperties(term: string, { propertyGroups, apiOwners }: SearchIndex) {
    const words = term.split(/\s+/);
    const field = words.pop()!;
    const matches: Result[] = [];
    if (!/^[a-z][\w-]*$/.test(field)) return matches;
    for (const [names, owners] of propertyGroups) {
        // The DOM declarations contain both onMouseover and onMouseOver.
        const name = names.findLast(candidate => candidate.toLowerCase() === field);
        if (!name) continue;
        for (const index of owners) {
            const [slug, symbol] = apiOwners[index]!;
            const title = componentInfo[slug]!.title;
            const terms = [slug, ...title.toLowerCase().split(/\s+/)];
            if (words.some(word => !terms.includes(word))) continue;
            const path = "/components/" + slug + "#api-" + symbol + "-" + name;
            matches.push({ slug: path, href: path, title: name, kind: "属性", detail: title + " · " + symbol });
            if (matches.length === 12) return matches;
        }
    }
    return matches;
}

function searchResults(results: UI.SearchState["results"], query: string, index?: SearchIndex) {
    const term = query.trim().toLowerCase();
    if (!term) return results;
    const words = term.split(/\s+/);
    const candidates = [...results];
    if (results.length >= 12 && !results.some(item => resultKind(item) === "组件" && item.title.toLowerCase().split(/\s+/).includes(term))) {
        const component = Object.entries(componentInfo).find(([, info]) => info.title.toLowerCase().split(/\s+/).includes(term));
        if (component) {
            const [slug, info] = component;
            const path = "/components/" + slug;
            candidates.unshift({ slug: path, href: path, title: info.title, detail: info.description, kind: "component" });
        }
    }
    const seen = new Set<string>();
    // Keep Wake's relevance order within each tier. Its property results point
    // to an interface, while our renderer also gives every property its own id.
    const exactProperties = index ? lookupProperties(term, index) : [];
    // A qualified lookup follows the component's declared table order. For
    // example ButtonProps.appearance precedes ButtonGroupProps.appearance.
    const merged = words.length > 1 ? [...exactProperties, ...candidates] : [...candidates, ...exactProperties];
    return merged.map(item => {
        const kind = resultKind(item);
        const title = item.title.toLowerCase();
        const exact = title === term || title.split(/\s+/).includes(term);
        const rank = kind === "组件" && exact ? 0
            : kind === "API" && words.includes(title) && words.every(word =>
                word === title || item.detail.toLowerCase().includes(word) || item.slug.toLowerCase().includes(word)) ? 1
            : kind === "组件" && title.includes(term) ? 2
            : kind === "示例" && title.split(" — ")[0] === term ? 3 : 4;
        const page = item.slug.split("#")[0]!;
        const id = kind === "示例" && !item.slug.includes("#demo-") && index?.exampleIds[page.split("/").pop()!]?.[item.title.split(" — ")[0]!];
        const slug = id ? page + "#demo-" + id : /#api-[\w$]+$/.test(item.slug) && item.title !== item.slug.split("#api-")[1]
            ? item.slug + "-" + encodeURIComponent(item.title) : item.slug;
        return { rank, item: slug === item.slug ? item : { ...item, slug } };
    }).sort((a, b) => a.rank - b.rank).filter(({ item }) => {
        if (seen.has(item.slug)) return false;
        seen.add(item.slug);
        return true;
    }).slice(0, 12).map(entry => entry.item);
}

export function SearchDialog({ search, route, theme }: UI.SearchDialogProps) {
    const { designSystem: design } = useConfig();
    const searchReturnFocus = useContext(SearchReturnFocusContext);
    const id = useId();
    // 例外：搜索输入 DOM 和关闭原因只供事件、effect 使用，不触发渲染。
    const input = useRef<HTMLInputElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const navigating = useRef(false);
    const [index, setIndex] = useState<SearchIndex>();
    useEffect(() => {
        if (!search.open || index) return;
        let active = true;
        void import("../../_generated/component-search.js").then(data => {
            if (active) setIndex(data);
        }, () => {
            // Keep Wake results available offline and retry on the next open.
        });
        return () => { active = false; };
    });
    const results = bind(() => search.loading || search.error ? [] : searchResults(search.results, search.query, index),
        () => [search.loading, search.error, search.results, search.query, index]);
    const activeIndex = () => Math.min(search.activeIndex, results().length - 1);
    const activeResult = () => results()[activeIndex()];
    const closed = () => {
        const returnToSearch = searchReturnFocus?.current;
        if (searchReturnFocus) searchReturnFocus.current = false;
        if (navigating.current) {
            navigating.current = false;
            route.focusContent();
        } else {
            const active = document.activeElement;
            // A shortcut can open search from the navigation drawer. Its old
            // control may be hidden by the time the native dialog returns focus.
            if (returnToSearch || active === document.body || active?.closest('[inert], dialog:not([open])')) {
                document.querySelector<HTMLButtonElement>(".crab-docs-rail-search")?.focus({ preventScroll: true });
            }
        }
    };
    const dismiss = (slug?: string) => {
        const dialog = input.current?.closest("dialog");
        navigating.current = slug !== undefined;
        if (slug !== undefined) {
            const [path, fragment] = slug.split("#");
            const samePage = path === route.path.split(/[?#]/, 1)[0];
            search.select(slug);
            if (samePage && fragment) window.dispatchEvent(new CustomEvent(searchFragmentEvent, { detail: fragment }));
        } else search.setOpen(false);
        // A replaced dialog cannot dispatch its native close event to this ref.
        if (dialog) queueMicrotask(() => {
            if (!dialog.isConnected) closed();
        });
    };
    const clear = () => {
        search.setQuery("");
        input.current?.focus();
    };
    useEffect(() => {
        if (search.open) {
            navigating.current = false;
            input.current?.focus();
        }
    });
    useLayoutEffect(() => {
        if (!search.open) return;
        const active = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
        active?.scrollIntoView?.({ block: "nearest" });
    }, () => [search.open, search.activeIndex, search.query, search.loading]);
    return (
        <Dialog
            className={cx(paletteStyles.dialog, baseStyles.dialog, responsiveStyles.dialog, searchStyles.searchDialog, "crab-docs-dialog crab-docs-search-dialog")}
            data-theme={theme.resolved}
            data-crab-design={design}
            title="搜索文档"
            header={null}
            aria-labelledby={`${id}-title`}
            open={search.open}
            maskClosable
            footer={null}
            i18n={{ cancelText: "关闭" }}
            onOpenChange={open => open ? search.setOpen(true) : dismiss()}
            onKeyDown={event => {
                // Native cancel owns dismissal and return focus. Do not let
                // Wake's window shortcut close an underlying surface as well.
                if (event.key === "Escape") event.stopPropagation();
            }}
            ref={(node) => {
                node?.addEventListener("close", closed);
                return () => node?.removeEventListener("close", closed);
            }}
        >
            <div className={cx(searchStyles.search, "crab-docs-search")} aria-busy={search.loading}>
                <div className={cx(searchStyles.searchHeading, surfacesStyles.searchHeading)}>
                    <h2 id={`${id}-title`}>搜索文档</h2>
                    <Button appearance="text" className="crab-docs-search-close" aria-label="关闭"
                        onClick={() => dismiss()}
                        icon={<svg className={baseStyles.toolIcon} viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>} />
                </div>
                <div className={cx(searchStyles.searchField, surfacesStyles.searchField)}>
                    <LineEdit
                        id={`${id}-query`}
                        className={cx(searchStyles.searchInput, "crab-docs-search-input")}
                        size="large"
                        bordered={false}
                        ref={node => {
                            input.current = node;
                            if (node && search.open) node.focus();
                        }}
                        autoFocus
                        role="combobox"
                        aria-label="搜索组件、属性或教程"
                        aria-autocomplete="list"
                        aria-expanded={bind(() => results().length > 0)}
                        aria-controls={`${id}-results`}
                        aria-activedescendant={
                            activeResult() ? `${id}-result-${activeIndex()}` : undefined
                        }
                        aria-describedby={`${id}-help`}
                        autoComplete="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="search"
                        placeholder="搜索组件、API 或教程…"
                        prefix={<SearchIcon />}
                        suffix={
                            search.query ? (
                                <Button
                                    className="crab-docs-search-clear"
                                    appearance="text"
                                    aria-label="清除搜索"
                                    onClick={clear}
                                >
                                    <svg
                                        className={baseStyles.toolIcon}
                                        viewBox="0 0 20 20"
                                        aria-hidden="true"
                                    >
                                        <path d="m5 5 10 10M15 5 5 15" />
                                    </svg>
                                </Button>
                            ) : undefined
                        }
                        value={search.query}
                        onValueChange={(value) => search.setQuery(value)}
                        onKeyDown={(event) => {
                            if (event.isComposing || event.keyCode === 229) return;
                            if (event.key === "ArrowDown" && results().length) {
                                event.preventDefault();
                                search.setActiveIndex(
                                    Math.min(activeIndex() + 1, results().length - 1),
                                );
                            }
                            if (event.key === "ArrowUp" && results().length) {
                                event.preventDefault();
                                search.setActiveIndex(Math.max(activeIndex() - 1, 0));
                            }
                            const selected = activeResult();
                            if (event.key === "Enter" && selected) {
                                event.preventDefault();
                                dismiss(selected.slug);
                            }
                        }}
                    />
                </div>
                <div className={searchStyles.searchMeta} role={search.error ? undefined : "status"}>
                    <span>{search.query.trim() ? "搜索结果" : "文档索引"}</span>
                    <span>
                        {() => search.loading
                            ? "正在搜索"
                            : search.error
                                ? "搜索失败"
                                : `${results().length} 个结果`}
                    </span>
                </div>
                <div className={cx(feedbackStyles.searchScroll, searchStyles.searchScroll, "crab-docs-search-scroll")}>
                    {search.loading && (
                        <div className={baseStyles.loadingStatus} aria-hidden="true">
                            <SpinIndicator /> 正在搜索…
                        </div>
                    )}
                    {search.error && (
                        <ErrorFeedback title="搜索暂时不可用" detail={search.error}
                            actions={<Button appearance="outlined" onClick={() => dismiss("/learn/components")}>浏览组件目录</Button>}>
                            暂时无法获取搜索结果，可以先通过组件目录或站点导航查找文档。
                        </ErrorFeedback>
                    )}
                    {() => !search.loading && !search.error && results().length === 0 && (
                        <EmptyFeedback search announce={false}
                            title={search.query ? "没有匹配的文档" : "输入关键词开始搜索"}
                            description={search.query ? "试试更短的关键词，或清空后查看文档推荐。" : "可以搜索组件名、API 属性或教程步骤。"}
                            actions={search.query && <Button appearance="outlined" onClick={clear}>清空关键词</Button>}
                        />
                    )}
                    <ul
                        className={cx(motionStyles.results, searchStyles.results, surfacesStyles.results)}
                        ref={list}
                        id={`${id}-results`}
                        role="listbox"
                        aria-label="搜索结果"
                    >
                        {() => results().map((result, index) => {
                            // 生成的示例标题使用“名称 — 说明”；展示分层，完整文字仍参与无障碍描述。
                            const separator = result.title.indexOf(" — ");
                            const title =
                                separator > 0 ? result.title.slice(0, separator) : result.title;
                            const detail = separator > 0 ? result.title.slice(separator + 3) : result.detail;
                            const kind = resultKind(result);
                            return (
                                <li key={`${result.slug}-${index}`} role="presentation">
                                    <Button
                                        appearance="text"
                                        id={`${id}-result-${index}`}
                                        role="option"
                                        tabIndex={-1}
                                        aria-selected={index === activeIndex()}
                                        aria-label={title}
                                        aria-describedby={`${id}-detail-${index}${separator > 0 ? ` ${id}-source-${index}` : ""}`}
                                        onClick={() => dismiss(result.slug)}
                                    >
                                        <span className={cx(searchStyles.resultHeading, "crab-docs-result-heading")}>
                                            <strong>{title}</strong>
                                            {kind && (
                                                <span className={searchStyles.resultKind}>
                                                    {kind}
                                                </span>
                                            )}
                                        </span>
                                        <span
                                            className={searchStyles.resultDetail}
                                            id={`${id}-detail-${index}`}
                                        >
                                            {detail}
                                        </span>
                                        {separator > 0 && (
                                            <span
                                                className={searchStyles.resultSource}
                                                id={`${id}-source-${index}`}
                                            >
                                                {result.detail}
                                            </span>
                                        )}
                                        <span className={cx(searchStyles.resultEnter, "crab-docs-result-enter")} aria-hidden="true">
                                            ↵
                                        </span>
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
                <div className={cx(searchStyles.searchHelp, "crab-docs-search-help")} id={`${id}-help`}>
                    {() => results().length > 0 && <><span>
                        <kbd>↑</kbd> <kbd>↓</kbd> 选择
                    </span>
                    <span>
                        <kbd>Enter</kbd> 打开
                    </span></>}
                    <span>
                        <kbd>Esc</kbd> 关闭
                    </span>
                </div>
            </div>
        </Dialog>
    );
}

export function searchResultKind(kind: string) {
    const labels: Record<string, string> = {
        component: "组件",
        api: "API",
        demo: "示例",
        guide: "指南",
        tutorial: "教程",
    };
    return labels[kind];
}
