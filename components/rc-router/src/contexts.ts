import { createContext } from '@crab-dev/aot-dom';
import type { Context, Child } from '@crab-dev/aot-dom';
import type { BrowserHistory } from './history.js';
import type { RouteMatch } from './matcher.js';
import type { Location, NavigationType } from './types.js';

export interface NavigationContextValue {
    basename: string;
    history: BrowserHistory;
}

export interface LocationContextValue {
    location: Location;
    navigationType: NavigationType;
}

export interface RouteContextValue {
    matches: readonly RouteMatch[];
    outlet: Child | null;
}

export const NavigationContext: Context<NavigationContextValue | null> = createContext<NavigationContextValue | null>(null);
export const LocationContext: Context<LocationContextValue | null> = createContext<LocationContextValue | null>(null);
export const RouteContext: Context<RouteContextValue | null> = createContext<RouteContextValue | null>(null);
export const OutletContext: Context<unknown> = createContext<unknown>(undefined);
// Full matches are separate from the ancestor chain used for relative navigation.
export const MatchesContext: Context<() => readonly RouteMatch[]> = createContext<() => readonly RouteMatch[]>(() => []);
