import { useState } from "@crab-dev/aot-dom";
import { afterEach, describe, expect, it } from '@crab-dev/wake/test';
import { fireEvent, render, screen, waitFor } from "@crab-dev/wake/test/dom";
import Router from '../../router.js';
import Outlet from '../../outlet.js';
import Navigate from '../../navigate.js';
import { Link, NavLink } from '../../link.js';
import { useBlocker, useLocation, useMatch, useMatches, useNavigate, useParams, useSearchParams } from '../../hooks.js';
import type { RouteObject } from '../../types.js';
import type { Blocker } from '../../types.js';
import { createBrowserHistory } from '../../history.js';
import { flushSync } from "@crab-dev/aot-dom";

const initialUrl = window.location.href;
const initialState: unknown = window.history.state;
afterEach(() => window.history.replaceState(initialState, '', initialUrl));

function Shell() {
    const location = useLocation();
    const [session, setSession] = useState('session');
    return <><input aria-label="Session" value={session} onInput={event => setSession(event.currentTarget.value)} />
        <button onClick={() => setSession('retained session')}>Start session</button>
        <p data-testid="location">{location.pathname}{location.search}</p><Outlet /></>;
}

function Editor() {
    const [dirty, setDirty] = useState(false);
    const [error, setError] = useState('');
    const [params, setParams] = useSearchParams();
    const navigate = useNavigate();
    const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
    return <><p>Editor {params.get('workspace')}</p><button onClick={() => setDirty(true)}>Edit draft</button>
        <button onClick={() => setParams({ workspace: 'two' })}>Workspace two</button>
        <button onClick={() => navigate('/done', { replace: true })}>Replace with done</button>
        <Link to="/done">Done</Link><p>{error}</p>
        {blocker.state === 'blocked' && <section aria-label="Unsaved changes">
            <p>Leave for {blocker.location.pathname}</p>
            <button onClick={blocker.reset}>Stay</button>
            <button onClick={async () => { await Promise.resolve(); setError('Save failed'); }}>Fail save</button>
            <button onClick={async () => { await Promise.resolve(); setDirty(false); blocker.proceed(); }}>Save and leave</button>
        </section>}
    </>;
}

const routes: RouteObject[] = [{ Component: Shell, children: [
    { path: '/', element: <Link to="/edit?workspace=one">Open editor</Link> },
    { path: '/edit', Component: Editor },
    { path: '/done', element: <p>Finished</p> },
    { path: '/login', element: <Navigate to="/edit?workspace=one" replace /> },
    { path: '*', element: <p>Not found</p> },
] }];

async function traverse(delta: number, expectedPath: string) {
    await (async () => {
        window.history.go(delta);
        await waitFor(() => expect(window.location.pathname).toBe(expectedPath));
    })(); flushSync();
}

describe('native browser navigation', () => {
    it('blocks multi-entry back and forward traversals, including another back while confirming', async () => {
        window.history.replaceState(null, '', '/router-native/start');
        const history = createBrowserHistory(window);
        const path = (pathname: string) => ({ pathname, search: '', hash: '' });
        history.push(path('/router-native/a'));
        history.push(path('/router-native/b'));
        history.push(path('/router-native/c'));
        const states: Blocker[] = [];
        const cleanup = history.block(() => true, next => states.push(next));
        try {
            window.history.go(-2);
            await waitFor(() => expect(states.at(-1)?.state).toBe('blocked'));
            expect(window.location.pathname).toBe('/router-native/c');
            const backward = states.at(-1);
            if (backward?.state !== 'blocked') throw new Error('Missing backward blocker');
            expect(backward.location.pathname).toBe('/router-native/a');
            // A second native POP starts rollback before the user approves the
            // original intent. Approval must wait for rollback to finish.
            window.addEventListener('popstate', () => backward.proceed(), { once: true });
            window.history.back();
            await waitFor(() => expect(history.getSnapshot().location.pathname).toBe('/router-native/a'));
            expect(window.location.pathname).toBe('/router-native/a');
            expect(states.at(-1)?.state).toBe('unblocked');
            window.history.go(2);
            await waitFor(() => expect(states.at(-1)?.state).toBe('blocked'));
            expect(window.location.pathname).toBe('/router-native/a');
            const forward = states.at(-1);
            if (forward?.state !== 'blocked') throw new Error('Missing forward blocker');
            expect(forward.location.pathname).toBe('/router-native/c');
            forward.reset();
            expect(window.location.pathname).toBe('/router-native/a');
        } finally {
            cleanup();
        }
    });
    it('restores a blocked back traversal, retains drafts on cancellation, then continues and goes forward', async () => {
        window.history.replaceState(null, '', '/router-test/');
        const result = await render(<Router basename="/router-test" routes={routes} />);
        await fireEvent.click(screen.getByText('Start session'));
        expect((screen.getByLabelText('Session') as HTMLInputElement).value).toBe('retained session');
        await fireEvent.click(screen.getByText('Open editor'));
        await fireEvent.click(screen.getByText('Edit draft'));
        await (async () => {
            window.history.back();
            await waitFor(() => expect(screen.getByText('Leave for /')).toBeTruthy());
        })(); flushSync();
        expect(window.location.pathname).toBe('/router-test/edit');
        expect(screen.getByText('Editor one')).toBeTruthy();
        await fireEvent.click(screen.getByText('Fail save'));
        expect(await screen.findByText('Save failed')).toBeTruthy();
        expect(window.location.pathname).toBe('/router-test/edit');
        await fireEvent.click(screen.getByText('Stay'));
        await (async () => {
            window.history.back();
            await waitFor(() => expect(screen.getByText('Leave for /')).toBeTruthy());
        })(); flushSync();
        await (async () => {
            await fireEvent.click(screen.getByText('Save and leave'));
            await waitFor(() => expect(window.location.pathname).toBe('/router-test/'));
        })(); flushSync();
        expect(screen.getByText('Open editor')).toBeTruthy();
        expect((screen.getByLabelText('Session') as HTMLInputElement).value).toBe('retained session');
        await traverse(1, '/router-test/edit');
        expect(screen.getByText('Editor one')).toBeTruthy();
        await result.unmount();
    });

    it('blocks replace, permits workspace query changes, and preserves history length', async () => {
        window.history.replaceState(null, '', '/router-test/edit?workspace=one');
        const result = await render(<Router basename="/router-test" routes={routes} />);
        await fireEvent.click(screen.getByText('Edit draft'));
        await fireEvent.click(screen.getByText('Workspace two'));
        expect(screen.getByText('Editor two')).toBeTruthy();
        const length = window.history.length;
        await fireEvent.click(screen.getByText('Replace with done'));
        expect(screen.getByText('Leave for /done')).toBeTruthy();
        expect(window.location.pathname).toBe('/router-test/edit');
        await fireEvent.click(screen.getByText('Save and leave'));
        expect(await screen.findByText('Finished')).toBeTruthy();
        expect(window.history.length).toBe(length);
        await result.unmount();
    });

    it('reads deep links on remount, replaces login redirects, and renders a wildcard 404', async () => {
        window.history.replaceState(null, '', '/router-test/login');
        const length = window.history.length;
        const first = await render(<Router basename="/router-test" routes={routes} />);
        expect(await screen.findByText('Editor one')).toBeTruthy();
        expect(window.history.length).toBe(length);
        await first.unmount();
        const remounted = await render(<Router basename="/router-test" routes={routes} />);
        expect(screen.getByText('Editor one')).toBeTruthy();
        await remounted.unmount();
        window.history.replaceState(null, '', '/router-test/unknown');
        const missing = await render(<Router basename="/router-test" routes={routes} />);
        expect(screen.getByText('Not found')).toBeTruthy();
        await missing.unmount();
    });
});

describe('links inside a shared layout', () => {
    it('keeps the same anchor, parameter, match and search output through PUSH and native POP', async () => {
        function Layout() {
            const params = useParams<'team'>();
            const match = useMatch('/teams/:team/activity');
            const matches = useMatches();
            const [query] = useSearchParams();
            return <>
                <Link to="/teams/red/activity?tab=two">Switch teams</Link>
                <NavLink to="activity">Team activity</NavLink>
                <Link to="overview">Team overview</Link>
                <p data-testid="state">{params.team}/{matches.at(-1)?.id}/{match()?.params.team ?? 'none'}/{query.get('tab')}</p>
                <Outlet />
            </>;
        }
        window.history.replaceState(null, '', '/native/teams/blue/overview?tab=one');
        const view = await render(<Router basename="/native" routes={[{
            id: 'layout', path: '/teams/:team', Component: Layout,
            children: [
                { id: 'start', path: 'overview', element: <p>Overview page</p> },
                { id: 'activity', path: 'activity', element: <p>Activity page</p> },
            ],
        }]} />);
        const state = screen.getByTestId('state');
        const activity = screen.getByText('Team activity') as HTMLAnchorElement;
        const overview = screen.getByText('Team overview') as HTMLAnchorElement;
        expect(state.textContent).toBe('blue/start/none/one');
        expect(activity.pathname).toBe('/native/teams/blue/activity');
        await fireEvent.click(screen.getByText('Switch teams'));
        expect(state.textContent).toBe('red/activity/red/two');
        expect(overview.pathname).toBe('/native/teams/red/overview');
        expect(activity.getAttribute('aria-current')).toBe('page');
        await traverse(-1, '/native/teams/blue/overview');
        await waitFor(() => expect(state.textContent).toBe('blue/start/none/one'));
        expect(screen.getByText('Team activity')).toBe(activity);
        expect(activity.getAttribute('aria-current')).toBeNull();
        expect(overview.pathname).toBe('/native/teams/blue/overview');
        await view.unmount();
    });
});
