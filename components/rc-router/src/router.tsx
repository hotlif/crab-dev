import { bind, useContext, useSyncExternalStore, type Child } from '@crab-dev/aot-dom';
import { LocationContext, MatchesContext, NavigationContext, RouteContext } from './contexts.js';
import RouteErrorBoundary from './routeErrorBoundary.js';
import { createBrowserHistory } from './history.js';
import { matchRoutes, type RouteMatch } from './matcher.js';
import { normalizeBasename, stripBasename } from './path.js';
import type { RouteObject, RouterProps } from './types.js';

interface BranchProps {
    matches: readonly RouteMatch[];
    index: number;
    outlet: Child;
    locationKey: string;
}

function page(route: RouteObject): Child {
    if (route.element !== undefined && route.Component !== undefined) {
        throw new Error('Router: a route cannot define both element and Component.');
    }
    if (route.Component !== undefined) {
        const Page = route.Component;
        return <Page />;
    }
    return route.element;
}

// A persistent branch owns its context and layout. Only its outlet changes
// when the next location resolves to a different descendant.
function Branch(props: BranchProps) {
    // Before-update readers run before keyed branch props are refreshed. Read
    // the current URL's matches directly, limited to this branch's ancestors.
    const read = useContext(MatchesContext);
    const ancestors = bind(() => read().slice(0, props.index + 1), () => [read(), props.index]);
    const context = {
        get matches() { return ancestors(); },
        get outlet() { return props.outlet; },
    };
    const route = bind(() => props.matches[props.index].route, () => [props.matches, props.index]);
    const content = bind(() => {
        const element = page(route());
        return element === undefined ? () => props.outlet : element;
    }, () => [route().Component, route().element]);
    const child = bind(() => {
        const fallback = route().ErrorBoundary;
        return fallback
            ? <RouteErrorBoundary key="boundary" locationKey={props.locationKey} fallback={fallback}>{content}</RouteErrorBoundary>
            : content();
    }, () => [route().ErrorBoundary, content()]);
    return <RouteContext.Provider value={context}>{child}</RouteContext.Provider>;
}

function renderMatches(matches: readonly RouteMatch[], locationKey: string): Child {
    let outlet: Child = null;
    for (let index = matches.length - 1; index >= 0; index -= 1) {
        outlet = <Branch key={matches[index].id} index={index} matches={matches} locationKey={locationKey} outlet={outlet} />;
    }
    return outlet;
}

/** 使用浏览器 History API 渲染对象式路由配置。 */
export default function Router({ routes, basename = '/', window: windowOverride }: RouterProps) {
    const targetWindow = windowOverride ?? globalThis.window;
    if (!targetWindow) throw new Error('Router: a browser Window is required.');
    const history = createBrowserHistory(targetWindow);
    const snapshot = useSyncExternalStore(history.listen, history.getSnapshot);
    const navigation = { history, get basename() { return normalizeBasename(basename); } };
    const path = bind(() => stripBasename(snapshot.location.pathname, navigation.basename),
        () => [snapshot.location.pathname, navigation.basename]);
    const location = {
        get pathname() { return path() ?? '/'; },
        get search() { return snapshot.location.search; },
        get hash() { return snapshot.location.hash; },
        get state() { return snapshot.location.state; },
        get key() { return snapshot.location.key; },
    };
    const current = { location, get navigationType() { return snapshot.action; } };
    const matches = bind(() => {
        const pathname = path();
        return pathname === null ? [] : matchRoutes(routes, pathname) ?? [];
    }, () => [routes, path()]);
    const branch = bind(() => renderMatches(matches(), location.key), () => [matches(), location.key]);
    return <NavigationContext.Provider value={navigation}>
        <LocationContext.Provider value={current}>
            <MatchesContext.Provider value={() => matches()}>{branch}</MatchesContext.Provider>
        </LocationContext.Provider>
    </NavigationContext.Provider>;
}
