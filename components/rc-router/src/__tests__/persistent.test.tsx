import { flushSync, useEffect, type Component } from '@crab-dev/aot-dom';
import { describe, expect, fireEvent, it, mock, render, screen } from '@crab-dev/wake/test/dom';
import Router, { Link, NavLink, Outlet, useMatch, useMatches, useParams, useSearchParams } from '../index.js';
import type { RouteObject } from '../types.js';
import { createTestWindow } from './testWindow.js';

function teams(Layout: Component): RouteObject<{ title: string }>[] {
    return [{
        id: 'layout', path: '/teams/:team', Component: Layout,
        children: [
            { id: 'overview', path: 'overview', handle: { title: 'Overview' }, element: <p>Summary</p> },
            { id: 'activity', path: 'activity', handle: { title: 'Activity' }, element: <p>Timeline</p> },
        ],
    }];
}

describe('persistent route branches', () => {
    it('keeps native anchors in sync with the latest route and path bases', async () => {
        function Layout() {
            return <>
                <Link to="/teams/red/activity">Switch</Link>
                <Link to="overview">Summary link</Link>
                <Link to="../overview" relative="path">Path link</Link>
                <NavLink to="activity" end className={({ isActive }) => isActive ? 'current' : 'idle'}>
                    {({ isActive }) => isActive ? 'Selected activity' : 'Open activity'}
                </NavLink>
                <Outlet />
            </>;
        }
        const target = createTestWindow('/base/teams/blue/overview');
        await render(<Router basename="/base" window={target} routes={teams(Layout)} />);
        const summary = screen.getByText('Summary link');
        const byPath = screen.getByText('Path link');
        const activity = screen.getByText('Open activity');
        expect(summary.getAttribute('href')).toBe('/base/teams/blue/overview');
        expect(activity.getAttribute('aria-current')).toBeNull();
        await fireEvent.click(screen.getByText('Switch'));
        expect(screen.getByText('Summary link')).toBe(summary);
        expect(summary.getAttribute('href')).toBe('/base/teams/red/overview');
        expect(byPath.getAttribute('href')).toBe('/base/teams/red/overview');
        expect(screen.getByText('Selected activity')).toBe(activity);
        expect(activity.getAttribute('href')).toBe('/base/teams/red/activity');
        expect(activity.getAttribute('aria-current')).toBe('page');
        expect(activity.className).toBe('current');
        await fireEvent.click(summary);
        expect(target.location.pathname).toBe('/base/teams/red/overview');
        expect(activity.getAttribute('aria-current')).toBeNull();
        expect(activity.className).toBe('idle');
    });

    it('refreshes links after native POP entries without a router-generated key', async () => {
        function Layout() {
            return <><Link to="overview">Summary</Link><NavLink to="activity">Activity</NavLink></>;
        }
        const target = createTestWindow('/teams/blue/overview');
        await render(<Router window={target} routes={teams(Layout)} />);
        const summary = screen.getByText('Summary');
        const activity = screen.getByText('Activity');
        target.history.pushState(null, '', '/teams/red/activity');
        flushSync(() => target.dispatchEvent(new PopStateEvent('popstate')));
        expect(summary.getAttribute('href')).toBe('/teams/red/overview');
        expect(activity.getAttribute('aria-current')).toBe('page');
    });

    it('reads a pattern through null, a match, and null without remounting', async () => {
        function Layout() {
            const activity = useMatch<'team'>('/teams/:team/activity');
            return <>
                <Link to="/teams/red/activity">Activity</Link>
                <Link to="/teams/green/overview">Overview</Link>
                <p data-testid="match">{activity()?.params.team ?? 'none'}</p>
                <Outlet />
            </>;
        }
        await render(<Router window={createTestWindow('/teams/blue/overview')} routes={teams(Layout)} />);
        const result = screen.getByTestId('match');
        expect(result.textContent).toBe('none');
        await fireEvent.click(screen.getByText('Activity'));
        expect(result.textContent).toBe('red');
        await fireEvent.click(screen.getByText('Overview'));
        expect(screen.getByTestId('match')).toBe(result);
        expect(result.textContent).toBe('none');
    });

    it('shows the latest params, leaf metadata and query in retained JSX and event handlers', async () => {
        const capture = mock.fn();
        function Layout() {
            const { team } = useParams<'team'>();
            const matches = useMatches<{ title: string }>();
            const [query, setQuery] = useSearchParams({ tab: 'default' });
            return <>
                <Link to="/teams/red/activity?tab=recent#entry">Switch</Link>
                <p data-testid="reading">{team}/{matches.at(-1)?.handle?.title}/{query.get('tab')}</p>
                <button onClick={() => {
                    capture(team, matches.at(-1)?.id, query.get('tab'));
                    setQuery(previous => {
                        previous.set('team', team ?? '');
                        return previous;
                    });
                }}>Apply</button>
                <Outlet />
            </>;
        }
        const target = createTestWindow('/teams/blue/overview');
        await render(<Router window={target} routes={teams(Layout)} />);
        const reading = screen.getByTestId('reading');
        expect(reading.textContent).toBe('blue/Overview/default');
        await fireEvent.click(screen.getByText('Switch'));
        expect(reading.textContent).toBe('red/Activity/recent');
        await fireEvent.click(screen.getByText('Apply'));
        expect(capture).toHaveBeenCalledWith('red', 'activity', 'recent');
        expect(target.location.pathname).toBe('/teams/red/activity');
        expect(target.location.search).toBe('?tab=recent&team=red');
        expect(target.location.hash).toBe('');
    });

    it('distinguishes an empty element from a branch with no element', async () => {
        const mount = mock.fn();
        function Child() { mount(); return <p>Hidden child</p>; }
        await render(<Router window={createTestWindow('/empty/nested')} routes={[{
            path: '/empty', element: null, children: [{ path: 'nested', Component: Child }],
        }]} />);
        expect(mount).not.toHaveBeenCalled();
        expect(screen.queryByText('Hidden child')).toBeNull();
    });

    it('mounts a recovered page only once across subsequent parameter changes', async () => {
        const mount = mock.fn();
        const dispose = mock.fn();
        function Page() {
            const params = useParams<'team'>();
            if (params.team === 'broken') throw new Error('unavailable');
            mount();
            useEffect(() => dispose, []);
            return <><input aria-label="Draft" /><p>Team {params.team}</p><Link to="/teams/green">Continue</Link></>;
        }
        const view = await render(<Router window={createTestWindow('/teams/broken')} routes={[{
            path: '/teams/:team', Component: Page, ErrorBoundary: () => <Link to="/teams/red">Recover</Link>,
        }]} />);
        await fireEvent.click(screen.getByText('Recover'));
        const draft = screen.getByLabelText('Draft') as HTMLInputElement;
        draft.value = 'pending';
        expect(screen.getByText('Team red')).toBeTruthy();
        expect(mount).toHaveBeenCalledTimes(1);
        await fireEvent.click(screen.getByText('Continue'));
        expect(screen.getByText('Team green')).toBeTruthy();
        expect(mount).toHaveBeenCalledTimes(1);
        expect(dispose).not.toHaveBeenCalled();
        expect(screen.getByLabelText('Draft')).toBe(draft);
        expect(draft.value).toBe('pending');
        await view.unmount();
        expect(dispose).toHaveBeenCalledTimes(1);
    });
});
