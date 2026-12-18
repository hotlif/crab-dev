import { cx } from "@crab-dev/css";
import * as baseStyles from "../styles/base.js";
import * as layoutStyles from "../styles/layout.js";
import { bind, useContext, type DOMEvent } from "@crab-dev/aot-dom";
import type * as UI from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import ThemeSwitch from "../themeSwitch.js";
import { categoryForPath, DocumentNavigationContext, navigationCategories } from "../navigationCategories.js";
import CrabMark from "../crabMark.js";
import { GitHubIcon, SearchIcon } from "./icons.js";

export function follow(event: DOMEvent<HTMLElement, MouseEvent>, slug: string, navigate: (slug: string) => void) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
    event.preventDefault();
    navigate(slug);
}

export const primaryCategories = navigationCategories.filter(item => item.id !== "tools" && item.id !== "design");

export function Header({ site, route, search, mobileNavigation, theme }: UI.HeaderProps) {
    const navigation = useContext(DocumentNavigationContext);
    const activeCategory = () => categoryForPath(route.page?.slug ?? route.path);
    const links = bind(() => primaryCategories.map(item => <Button key={item.id} appearance="text" className={cx(layoutStyles.railItem, "crab-docs-rail-item")}
        data-active={activeCategory() === item.id}
        aria-current={activeCategory() === item.id ? "true" : undefined}
        href={route.href(item.slug)}
        onClick={(event: DOMEvent<HTMLElement, MouseEvent>) => follow(event, item.slug, route.navigate)}>{item.title}</Button>),
        () => [activeCategory(), route.href, route.navigate]);
    return (
        <header className={cx(baseStyles.header, layoutStyles.header, "crab-docs-header crab-docs-rail")} role="banner">
            <Button
                appearance="text"
                className={cx(layoutStyles.brand, "crab-docs-brand")}
                aria-label="Crab UI"
                aria-current={route.path === "/" ? "page" : undefined}
                icon={
                    <span className="crab-docs-rail-indicator"><CrabMark /></span>
                }
                href={site.homeHref}
                onClick={(event) => follow(event, "/", route.navigate)}
            >
                <span className={cx(layoutStyles.brandDesktop, "crab-docs-brand-desktop")}>Crab <span>UI</span></span>
                <span className="crab-docs-alpha">ALPHA</span>
            </Button>
            <nav className={cx(layoutStyles.headerLinks, "crab-docs-header-links")} role="navigation" aria-label="主导航">
                {links}
            </nav>
            <Button appearance="text" className={cx(layoutStyles.railSearch, "crab-docs-rail-search")} icon={<SearchIcon />}
                aria-label="搜索文档" aria-haspopup="dialog" title={`搜索文档 (${search.shortcut})`}
                onClick={() => search.setOpen(true)}>
                <span className="crab-docs-rail-search-label">搜索文档…</span><kbd className="crab-docs-search-hint">{search.shortcut}</kbd>
            </Button>
            <div className={cx(layoutStyles.headerTools, "crab-docs-header-tools")}>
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
                    icon={<svg className={baseStyles.toolIcon} viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" /></svg>}
                />
            </div>
        </header>
    );
}
