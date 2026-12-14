import { bind, useBeforeUpdate, useContext, useEffect, useEvent, useState } from '@crab-dev/aot-dom';
import type { Child } from '@crab-dev/aot-dom';
import { LocationContext, MatchesContext, NavigationContext, OutletContext, RouteContext, } from './contexts.js';
import type { LocationContextValue, NavigationContextValue, RouteContextValue, } from './contexts.js';
import { joinPaths, matchPath, normalizeBasename, resolveTo } from './path.js';
import { createSearchParams } from './path.js';
import type { Location, NavigateFunction, NavigateOptions, NavigationType, Params, Path, PathMatch, PathPattern, SetURLSearchParams, To, URLSearchParamsInit, } from './types.js';
import type { Blocker, BlockerFunction, BlockerFunctionArgs, RouteMatch } from './types.js';
import { stripBasename } from './path.js';

export function useNavigationContext(): NavigationContextValue {
    const context = useContext(NavigationContext);
    if (context === null) {
        throw new Error('Router: this hook must be used within <Router>.');
    }
    return context;
}

export function useLocationContext(): LocationContextValue {
    useNavigationContext();
    const context = useContext(LocationContext);
    if (context === null) {
        throw new Error('Router: location context is unavailable.');
    }
    return context;
}

export function useRouteContext(): RouteContextValue {
    useNavigationContext();
    const context = useContext(RouteContext);
    if (context === null) {
        throw new Error('Router: route context is unavailable.');
    }
    return context;
}

function getRoutePathnames(context: RouteContextValue): string[] {
    const pathnames = context.matches
        .filter((match) => match.route.index !== true && match.route.path !== undefined)
        .map((match) => match.pathnameBase);
    return pathnames.length === 0 ? ['/'] : pathnames;
}

/** Both href generation and imperative navigation use the same route base. */
export function resolveRouteTarget(
    to: To,
    relative: NavigateOptions['relative'],
    location: Location,
    context: RouteContextValue,
    basename: string,
): { pathname: string; historyPath: Path } {
    const path = resolveTo(to, location, getRoutePathnames(context), relative);
    return {
        pathname: path.pathname,
        historyPath: basename === '/' ? path : { ...path, pathname: joinPaths([basename, path.pathname]) },
    };
}

export function useNavigate(): NavigateFunction {
    return useNavigateWithCommit();
}

function useNavigateWithCommit(): (to: To | number, options?: NavigateOptions, onCommit?: () => void) => void {
    const { basename, history } = useNavigationContext();
    const { location } = useLocationContext();
    const routeContext = useRouteContext();

    const navigate = (
        to: To | number,
        options: NavigateOptions = {},
        onCommit?: () => void,
    ): void => {
        if (typeof to === 'number') {
            history.go(to);
            return;
        }

        const { historyPath } = resolveRouteTarget(to, options.relative, location, routeContext, basename);
        if (options.replace) {
            history.replace(historyPath, options.state, onCommit);
        } else {
            history.push(historyPath, options.state, onCommit);
        }
    };

    return navigate;
}

export function useLocation<State = unknown>(): Location<State> {
    return useLocationContext().location as Location<State>;
}

export function useNavigationType(): () => NavigationType {
    const context = useLocationContext();
    return () => context.navigationType;
}

/** 返回整个 Router 的命中链；Handle 泛型由应用与路由表共享。 */
export function useMatches<Handle = unknown>(): readonly RouteMatch<Handle>[] {
    useNavigationContext();
    const read = useContext(MatchesContext);
    const collect = () => read().map(({ id, params, pathname, pathnameBase, route }) => ({
        id, params, pathname, pathnameBase, handle: route.handle as Handle | undefined,
    }));
    const [matches] = useState(collect);
    useBeforeUpdate(() => { matches.splice(0, matches.length, ...collect()); }, () => [read()]);
    return matches;
}

export function useBlocker(shouldBlock: boolean | BlockerFunction): Blocker {
    const { history, basename } = useNavigationContext();
    const [blocker, setBlocker] = useState<Blocker>({ state: 'unblocked' });
    const toAppLocation = (location: Location): Location => ({
        ...location,
        pathname: stripBasename(location.pathname, normalizeBasename(basename)) ?? location.pathname,
    });
    const evaluate = useEvent((args: BlockerFunctionArgs): boolean => (
        typeof shouldBlock === 'boolean' ? shouldBlock : shouldBlock({
            ...args,
            currentLocation: toAppLocation(args.currentLocation),
            nextLocation: toAppLocation(args.nextLocation),
        })
    ));
    const update = useEvent((next: Blocker): void => {
        setBlocker(next.state === 'unblocked' ? next : { ...next, location: toAppLocation(next.location) });
    });
    useEffect(() => history.block(evaluate, update));
    return {
        get state() { return blocker.state; },
        get location() { return blocker.location; },
        get proceed() { return blocker.proceed; },
        get reset() { return blocker.reset; },
    } as Blocker;
}

/** 刷新或关闭文档时请求浏览器原生确认；不能等待异步保存。 */
export function useBeforeUnload(enabled?: boolean | (() => boolean)): void {
    const { history } = useNavigationContext();
    const active = () => typeof enabled === 'function' ? enabled() : enabled ?? true;
    useEffect(() => {
        if (!active()) return;
        const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
            event.preventDefault();
            event.returnValue = '';
        };
        history.window.addEventListener('beforeunload', handleBeforeUnload);
        return () => history.window.removeEventListener('beforeunload', handleBeforeUnload);
    });
}

export function useParams<Key extends string = string>(): Params<Key> {
    const context = useRouteContext();
    const [values] = useState(() => ({ ...context.matches.at(-1)?.params }));
    useBeforeUpdate(() => {
        for (const key of Object.keys(values)) delete values[key];
        Object.assign(values, context.matches.at(-1)?.params);
    }, () => [context.matches]);
    return values as Params<Key>;
}

export function useMatch<ParamKey extends string = string>(
    pattern: PathPattern | string,
): () => PathMatch<ParamKey> | null {
    const location = useLocation();
    return bind(() => matchPath<ParamKey>(pattern, location.pathname), () => [location.pathname]);
}

export function useOutlet(): Child {
    const route = useRouteContext();
    return () => route.outlet;
}

export function useOutletContext<Context = unknown>(): Context {
    useNavigationContext();
    return useContext(OutletContext) as Context;
}

export function useSearchParams(
    defaultInit?: URLSearchParamsInit,
): [URLSearchParams, SetURLSearchParams] {
    const location = useLocation();
    const navigate = useNavigateWithCommit();
    const [defaultParams] = useState(() => createSearchParams(defaultInit));
    const [hasSetSearchParams, setHasSearchParams] = useState(false);
    const params = createSearchParams(!hasSetSearchParams && location.search === '' ? defaultParams : location.search);

    const setSearchParams: SetURLSearchParams = (nextInit, navigateOptions) => {
        const nextValue =
            typeof nextInit === 'function'
                ? nextInit(new URLSearchParams(params))
                : nextInit;
        const nextParams = createSearchParams(nextValue);
        navigate(
            { search: nextParams.size === 0 ? '' : `?${nextParams.toString()}` },
            navigateOptions,
            () => setHasSearchParams(true),
        );
    };

    return [params, setSearchParams];
}
