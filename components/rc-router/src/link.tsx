import { bind, isMountable, type DOMEvent } from '@crab-dev/aot-dom';
import { resolveRouteTarget, useLocation, useNavigate, useNavigationContext, useRouteContext } from './hooks.js';
import { isAbsoluteUrl, normalizeBasename, stripBasename } from './path.js';
import type { LinkProps, NavLinkProps, NavLinkRenderProps, To } from './types.js';

interface LinkTarget {
    href: string;
    /** External URLs do not have an application pathname. */
    pathname?: string;
    navigationTarget: To;
}

function useLinkTarget(readTo: () => To, relative: () => LinkProps['relative']): () => LinkTarget {
    const context = useRouteContext();
    const { basename, history } = useNavigationContext();
    const location = useLocation();
    return bind((): LinkTarget => {
        const to = readTo();
        if (typeof to !== 'string' || !isAbsoluteUrl(to)) {
            const { pathname, historyPath } = resolveRouteTarget(to, relative(), location, context, basename);
            return { href: history.createHref(historyPath), pathname, navigationTarget: to };
        }
        let url: URL;
        try {
            url = new URL(to, history.window.location.href);
        } catch {
            return { href: to, navigationTarget: to };
        }
        const pathname = stripBasename(url.pathname, normalizeBasename(basename));
        if (url.origin !== history.window.location.origin || pathname === null) {
            return { href: url.href, navigationTarget: to };
        }
        return {
            href: url.href,
            pathname,
            navigationTarget: { pathname, search: url.search, hash: url.hash },
        };
    }, () => [readTo(), relative(), basename, location.pathname, location.search, location.hash, context.matches]);
}

function shouldProcessClick(
    event: DOMEvent<HTMLAnchorElement, MouseEvent>,
    target: string | undefined,
): boolean {
    return (
        event.button === 0 &&
        (!target || target === '_self') &&
        !event.metaKey &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.shiftKey
    );
}

/**
 * 渲染具有真实 href、同时支持客户端导航的链接。
 */
export function Link({
    ref,
    to,
    replace,
    state,
    relative,
    reloadDocument,
    onClick,
    target,
    download,
    ...anchorProps
}: LinkProps) {
    const navigate = useNavigate();
    const linkTarget = useLinkTarget(() => to, () => relative);

    const handleClick = (event: DOMEvent<HTMLAnchorElement, PointerEvent>): void => {
        onClick?.(event);
        const destination = linkTarget();
        if (
            event.defaultPrevented ||
            reloadDocument ||
            destination.pathname === undefined ||
            download !== undefined ||
            !shouldProcessClick(event, target)
        ) {
            return;
        }
        event.preventDefault();
        navigate(destination.navigationTarget, { replace, state, relative });
    };

    return (
        <a
            {...anchorProps}
            ref={ref}
            href={() => linkTarget().href}
            target={target}
            download={download}
            onClick={handleClick}
        />
    );
}

function isPathActive(
    currentPathname: string,
    targetPathname: string,
    end: boolean,
    caseSensitive: boolean,
): boolean {
    const current = caseSensitive ? currentPathname : currentPathname.toLowerCase();
    const target = caseSensitive ? targetPathname : targetPathname.toLowerCase();
    if (target === '/') {
        return current === '/';
    }
    if (end) {
        return current === target;
    }
    return current === target || current.startsWith(`${target}/`);
}

/**
 * 在 Link 基础上提供当前路径的激活状态和 aria-current 反馈。
 */
export function NavLink({
    to,
    relative,
    caseSensitive = false,
    end = false,
    className,
    children,
    'aria-current': ariaCurrent,
    ...linkProps
}: NavLinkProps) {
    const location = useLocation();
    const linkTarget = useLinkTarget(() => to, () => relative);
    const active = bind(() => {
        const path = linkTarget().pathname;
        return path !== undefined && isPathActive(location.pathname, path, end, caseSensitive);
    }, () => [location.pathname, linkTarget(), end, caseSensitive]);
    const renderProps: NavLinkRenderProps = { get isActive() { return active(); }, isPending: false };
    const resolvedChildren = () => typeof children === 'function' && !isMountable(children)
        ? children(renderProps) : children;

    return (
        <Link
            {...linkProps}
            to={to}
            relative={relative}
            className={typeof className === 'function' ? className(renderProps) : className}
            aria-current={active() ? (ariaCurrent ?? 'page') : undefined}
        >
            {resolvedChildren}
        </Link>
    );
}
