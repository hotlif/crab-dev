import type { Key } from "@crab-dev/aot-dom";
import type { TabItem } from "./types.js";
import { useAppMainLayoutContext } from "./context.js";

export interface OpenTabOptions {
    /** 打开后是否切换为激活标签，默认 true */
    activate?: boolean
    /** 若标签已存在，是否触发 reload，默认 false */
    reloadIfExists?: boolean
}

export interface UseAppMainLayoutTabsResult {
    tabs: TabItem[]
    activeTabKey: Key | undefined
    reloadVersions: ReadonlyMap<Key, number>
    openTab: (tab: TabItem, options?: OpenTabOptions) => void
    closeTab: (key: Key) => void
    /** 关闭除指定 key 以外的所有可关闭标签；不可关闭（closable=false）的标签会被保留 */
    closeOtherTabs: (key: Key) => void
    /** 关闭指定 key 右侧的所有可关闭标签；不可关闭（closable=false）的标签会被保留 */
    closeRightTabs: (key: Key) => void
    /** 关闭所有可关闭标签；不可关闭（closable=false）的标签会被保留 */
    closeAllTabs: () => void
    activateTab: (key: Key) => void
    reorderTabs: (keys: Key[]) => void
    reloadTab: (key?: Key) => void
    getReloadVersion: (key: Key) => number
}

/** 语义化的 tabs 操作 hook。必须在 `<AppMainLayoutProvider>` 中使用。 */
export default function useAppMainLayoutTabs(): UseAppMainLayoutTabsResult {
    const { state, dispatch } = useAppMainLayoutContext();

    const openTab = (tab: TabItem, options?: OpenTabOptions) => {
        dispatch({
            type: "open",
            tab,
            activate: options?.activate,
            reloadIfExists: options?.reloadIfExists,
        });
    };

    const closeTab = (key: Key) => {
        dispatch({ type: "close", key });
    };

    const closeOtherTabs = (key: Key) => {
        dispatch({ type: "closeOthers", key });
    };

    const closeRightTabs = (key: Key) => {
        dispatch({ type: "closeRight", key });
    };

    const closeAllTabs = () => {
        dispatch({ type: "closeAll" });
    };

    const activateTab = (key: Key) => {
        dispatch({ type: "activate", key });
    };

    const reorderTabs = (keys: Key[]) => {
        dispatch({ type: "reorder", keys });
    };

    const reloadTab = (key?: Key) => {
        dispatch({ type: "reload", key });
    };

    const getReloadVersion = (key: Key) => state.reloadVersions.get(key) ?? 0;

    return {
        get tabs() { return state.tabs; },
        get activeTabKey() { return state.activeKey; },
        get reloadVersions() { return state.reloadVersions; },
        openTab,
        closeTab,
        closeOtherTabs,
        closeRightTabs,
        closeAllTabs,
        activateTab,
        reorderTabs,
        reloadTab,
        getReloadVersion,
    };
}
