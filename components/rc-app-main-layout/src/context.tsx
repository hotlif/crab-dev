import { createContext, useContext, useCell } from "@crab-dev/aot-dom";
import type { Dispatch, Key, Child } from "@crab-dev/aot-dom";
import type { TabItem } from "./types.js";
import { initialTabsState, tabsReducer } from "./reducer.js";
import type { TabsAction, TabsState } from "./reducer.js";

export interface AppMainLayoutContextValue {
    state: TabsState
    dispatch: Dispatch<TabsAction>
}

const AppMainLayoutContext = createContext<AppMainLayoutContextValue | null>(null);

export function useAppMainLayoutContext(): AppMainLayoutContextValue {
    const ctx = useContext(AppMainLayoutContext);
    if (!ctx) {
        throw new Error("useAppMainLayoutContext must be used within <AppMainLayoutProvider>");
    }
    return ctx;
}

export function useAppMainLayoutState(): TabsState {
    return useAppMainLayoutContext().state;
}

export function useAppMainLayoutDispatch(): Dispatch<TabsAction> {
    return useAppMainLayoutContext().dispatch;
}

export interface AppMainLayoutProviderProps {
    /** 初始标签列表 */
    initialTabs?: TabItem[]
    /** 初始激活标签 key；未传时取 initialTabs[0]?.key */
    initialActiveTabKey?: Key
    children?: Child
}

function initState(args: { initialTabs: TabItem[], initialActiveTabKey?: Key }): TabsState {
    return {
        ...initialTabsState,
        tabs: args.initialTabs,
        activeKey: args.initialActiveTabKey ?? args.initialTabs[0]?.key,
    };
}

export default function AppMainLayoutProvider({
    initialTabs,
    initialActiveTabKey,
    children,
}: AppMainLayoutProviderProps) {
    const [read, set] = useCell(() => initState({ initialTabs: initialTabs ?? [], initialActiveTabKey }));
    const state: TabsState = {
        get tabs() { return read().tabs; },
        get activeKey() { return read().activeKey; },
        get reloadVersions() { return read().reloadVersions; },
    };
    const value: AppMainLayoutContextValue = {
        state,
        dispatch: action => set(previous => tabsReducer(previous, action)),
    };

    return (
        <AppMainLayoutContext.Provider value={value}>
            {children}
        </AppMainLayoutContext.Provider>
    );
}
