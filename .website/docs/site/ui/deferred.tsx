import { NavigationSource } from "../navigationCategories.js";
import { Loading } from "./loading.js";
import { cx } from "@crab-dev/css";
import * as baseStyles from "../styles/base.js";
import * as responsiveStyles from "../styles/responsive.js";
import * as surfacesStyles from "../styles/surfaces.js";
import { bind, useCell, useLayoutEffect, type Child } from "@crab-dev/aot-dom";
import type * as UI from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";

// Share a single request across Wake slots. Later documents mount synchronously
// so fragment navigation and focus restoration see their headings immediately.
function moduleLoader<T extends object>(load: () => Promise<T>) {
    let cached: T | undefined;
    let pending: Promise<T> | undefined;
    return function useModule(enabled: () => boolean) {
        const [loaded, setLoaded] = useCell(cached);
        const [failed, setFailed] = useCell(false);
        const [attempt, setAttempt] = useCell(0);
        useLayoutEffect(() => {
            if (!enabled() || loaded()) return;
            let active = true;
            pending ??= load().then(value => cached = value).finally(() => { pending = undefined; });
            void pending.then(value => {
                if (active) setLoaded(value);
            }, () => {
                if (active) setFailed(true);
            });
            return () => { active = false; };
        }, () => [enabled(), attempt()]);
        return { loaded, failed, retry: () => { setFailed(false); setAttempt(value => value + 1); } };
    };
}

const useDocument = moduleLoader(() => import("./content.js"));
const useSearch = moduleLoader(() => import("./search-dialog.js"));

export function SearchDialog(props: UI.SearchDialogProps) {
    const { loaded, failed, retry } = useSearch(() => props.search.open);
    return bind(() => {
        const module = loaded();
        return module ? <module.SearchDialog {...props} /> : failed() && props.search.open
            ? <Button onClick={retry}>重新加载搜索</Button> : props.search.open && <Loading kind="search" label="正在加载搜索" />;
    });
}

export function Page(props: UI.PageProps) {
    const home = () => props.page.href === props.site.homeHref;
    const { loaded, failed, retry } = useDocument(() => !home());
    return bind(() => {
        const module = loaded();
        if (home()) return (
            <article className={cx(baseStyles.page, responsiveStyles.page, "crab-docs-page")} data-home="true" data-component="false" data-reading="false">
                <div className="crab-docs-page-main">
                    <div className={cx(baseStyles.prose, responsiveStyles.prose, surfacesStyles.prose, "crab-docs-prose")}>{bind(() => props.children, () => [props.page.slug])}</div>
                </div>
            </article>
        );
        if (module) return <module.Page {...props} />;
        return failed() ? <Button onClick={retry}>重新加载文档</Button> : <Loading kind="document" label="正在加载文档" />;
    }, () => [home(), loaded(), failed()]);
}

export function TableOfContents(props: UI.TableOfContentsProps) {
    const { loaded } = useDocument(() => props.headings.length > 0 && props.route.page?.href !== props.site.homeHref);
    return bind(() => {
        const module = loaded();
        return module ? <module.TableOfContents {...props} /> : props.headings.length > 0 && props.route.page?.href !== props.site.homeHref && <Loading kind="navigation" />;
    });
}

export function CodeBlock(props: UI.CodeBlockProps) {
    const { loaded } = useDocument(() => true);
    return bind(() => {
        const module = loaded();
        return module ? <module.CodeBlock {...props} /> : <Loading kind="code" />;
    });
}

export function Demo(props: UI.DemoProps) {
    const { loaded } = useDocument(() => true);
    return bind(() => {
        const module = loaded();
        return module ? <module.Demo {...props} /> : <Loading kind="demo" />;
    });
}

export function ApiTable(props: UI.ApiTableProps) {
    const { loaded } = useDocument(() => true);
    return bind(() => {
        const module = loaded();
        return module ? <module.ApiTable {...props} /> : <Loading kind="table" />;
    });
}

const useNavigation = moduleLoader(() => import("./navigation.js"));

// Wake replaces its slot on every route and expansion change. Keep the view
// beside the slot so those replacements only publish new navigation data.
export function NavigationHost({ children }: { children: Child }) {
    const [source, publish] = useCell<UI.NavigationProps | null>(null);
    return <>
        <NavigationSource.Provider value={publish}>{children}</NavigationSource.Provider>
        {bind(() => source() && <Navigation {...source()!} />, () => [!!source()])}
    </>;
}

export function Navigation(props: UI.NavigationProps) {
    const { loaded, failed, retry } = useNavigation(() => true);
    return bind(() => {
        const module = loaded();
        return module ? <module.Navigation {...props} /> : failed() ? <Button onClick={retry}>重新加载导航</Button> : <Loading kind="navigation" label="正在加载导航" />;
    });
}

export function MobileNavigation(props: UI.MobileNavigationProps) {
    const { loaded, failed, retry } = useNavigation(() => props.open);
    return bind(() => {
        const module = loaded();
        return module ? <module.MobileNavigation {...props} /> : props.open && (failed() ? <Button onClick={retry}>重新加载菜单</Button> : <Loading kind="menu" label="正在加载菜单" />);
    });
}
