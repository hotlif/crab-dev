import type { Component, HTMLAttributes, Key, Child } from "@crab-dev/aot-dom";
import { bind, useEffect, useId, useLayoutEffect, useRef, useState } from "@crab-dev/aot-dom";
import { cx, css } from "@crab-dev/css";
import Drawer from "@crab-dev/rc-drawer";
import token from "./token.js";
import Header from "./header.js";
import Sidebar, { SidebarBody, type SidebarProps } from "./sidebar.js";
import Content from "./content.js";
import { useAppMainLayoutContext } from "./context.js";
import type { ContentLandmark, HeaderUserEntity } from "./types.js";

interface LayoutProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** 内容区地标。默认 main；嵌入文档时用 region 并提供 aria-label。 */
    contentLandmark?: ContentLandmark;
    /** 侧边栏顶部 Logo */
    sidebarLogo?: Child;
    /** 侧边栏顶部标题 */
    sidebarTitle?: Child;
    /** 点击 Logo */
    onLogoClick?: () => void;
    /** 侧边栏菜单加载函数 */
    sidebarLoadMenus?: SidebarProps["loadMenus"];
    /** 侧栏受控选中键；省略时精确使用当前标签 key。业务路由键与菜单键不同可显式映射，[] 表示无选中。 */
    sidebarSelectedKeys?: Key[];
    /** 点击侧边栏菜单项 */
    onSidebarMenuItemClick?: SidebarProps["onMenuItemClick"];
    /** 远程加载顶部用户实体 */
    headerLoadUser?: () => Promise<HeaderUserEntity>;
    /** 点击铃铛 */
    onBell?: () => void;
    /** 是否有未读通知 */
    hasNotification?: boolean;
    /** 点击用户区域 */
    onUserClick?: () => void;
    /** 点击切换角色 */
    onSwitchRole?: () => void;
    /** 点击退出登录 */
    onLogout?: () => void;
    /** 是否显示全屏按钮，默认 true */
    fullscreenable?: boolean;
    /** 全屏状态变化回调 */
    onFullscreenChange?: (fullscreen: boolean) => void;
}

const layoutStyle = css`
    display: flex;
    flex-direction: row;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    overflow: hidden;
    background-color: ${token.root["background-color"]};
`;

const mainColStyle = css`
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    min-height: 0;
`;

const paneStyle = css`
    &[hidden] {
        display: none;
    }
`;

const mobileNavDrawerStyle = css`
    --drawer-body-padding: 0;
    --drawer-size-small-width: min(86vw, ${token.sidebar.width});
`;

/**
 * 管理后台主布局。
 *
 * 必须在 `<AppMainLayoutProvider>` 中使用；tabs 状态由 Provider 提供的 reducer 管理。
 */
const Layout: Component<LayoutProps> = ({
    className,
    contentLandmark,
    sidebarLogo,
    sidebarTitle,
    onLogoClick,
    sidebarLoadMenus,
    sidebarSelectedKeys,
    onSidebarMenuItemClick,
    headerLoadUser,
    onBell,
    hasNotification,
    onUserClick,
    onSwitchRole,
    onLogout,
    fullscreenable = true,
    onFullscreenChange,
    ...restProps
}: LayoutProps) => {
    const { state, dispatch } = useAppMainLayoutContext();
    const tabIdPrefix = useId();
    const resolvedActiveKey = () => state.activeKey ?? state.tabs[0]?.key;
    const activeTab = () => state.tabs.find(tab => tab.key === resolvedActiveKey());
    // Menu keys may differ from route keys. An explicit empty mapping wins.
    const selection = bind(() => {
        const key = resolvedActiveKey();
        return sidebarSelectedKeys ?? (key === undefined ? [] : [key]);
    }, () => [sidebarSelectedKeys, resolvedActiveKey()]);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(
        () => typeof window !== "undefined"
            && typeof window.matchMedia === "function"
            && window.matchMedia("(max-width: 767px)").matches,
    );
    const [isMobile, setIsMobile] = useState(
        () => typeof window !== "undefined"
            && typeof window.matchMedia === "function"
            && window.matchMedia("(max-width: 767px)").matches,
    );
    const [isFullscreen, setIsFullscreen] = useState(false);
    const layoutRef = useRef<HTMLDivElement>(null);

    const fullscreenSupported = typeof document !== "undefined"
        && typeof document.exitFullscreen === "function"
        && typeof Element !== "undefined"
        && typeof Element.prototype.requestFullscreen === "function";

    const syncFullscreenState = () => {
        if (!fullscreenable || !fullscreenSupported) {
            setIsFullscreen(false);
            return;
        }
        const next = document.fullscreenElement === layoutRef.current;
        setIsFullscreen((prev) => {
            if (prev !== next) {
                onFullscreenChange?.(next);
            }
            return next;
        });
    };

    useLayoutEffect(() => {
        if (!fullscreenable || !fullscreenSupported) {
            return;
        }
        syncFullscreenState();
        document.addEventListener("fullscreenchange", syncFullscreenState);
        return () => {
            document.removeEventListener("fullscreenchange", syncFullscreenState);
        };
    }, () => [fullscreenSupported, fullscreenable, syncFullscreenState]);

    const handleFullscreenToggle = () => {
        if (!fullscreenable || !fullscreenSupported) {
            return;
        }
        const element = layoutRef.current;
        if (!element) {
            return;
        }
        if (document.fullscreenElement === element) {
            void document.exitFullscreen();
            return;
        }
        void element.requestFullscreen();
    };

    const handleSidebarMenuItemClick: NonNullable<SidebarProps["onMenuItemClick"]> = (param) => {
        onSidebarMenuItemClick?.(param);
        if (isMobile && !param.item.children?.length) setSidebarCollapsed(true);
    };

    // The header and both navigation surfaces share exactly one request per loader.
    const userLoader = bind(() => {
        const load = headerLoadUser;
        let pending: Promise<HeaderUserEntity> | undefined;
        return load ? () => pending ??= load().then(user => user ?? {}) : undefined;
    }, () => [headerLoadUser]);
    const menuLoader = bind(() => {
        const load = sidebarLoadMenus;
        const user = userLoader();
        return load ? async () => load((await user?.()) ?? {}) : undefined;
    }, () => [sidebarLoadMenus, userLoader()]);
    const userProps = { get loadUser() { return userLoader(); } };
    const menuProps = { get loadMenus() { return menuLoader(); } };

    useEffect(() => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
        const mq = window.matchMedia("(max-width: 767px)");
        const handler = (e: MediaQueryListEvent) => {
            setIsMobile(e.matches);
            setSidebarCollapsed(e.matches);
        };
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    const mobile = (
        <Drawer
            className={mobileNavDrawerStyle}
            placement="left"
            size="small"
            open={!sidebarCollapsed}
            onOpenChange={(open) => setSidebarCollapsed(!open)}
            closable={false}
            shouldResetContent={false}
        >
            <SidebarBody
                logo={sidebarLogo}
                title={sidebarTitle}
                onLogoClick={onLogoClick}
                {...menuProps}
                onMenuItemClick={handleSidebarMenuItemClick}
                selectedKeys={selection}
            />
        </Drawer>
    );
    const desktop = (
        <Sidebar
            logo={sidebarLogo}
            title={sidebarTitle}
            onLogoClick={onLogoClick}
            {...menuProps}
            onMenuItemClick={handleSidebarMenuItemClick}
            selectedKeys={selection}
            collapsed={sidebarCollapsed}
        />
    );

    return (
        <div ref={layoutRef} className={cx.call(undefined, layoutStyle, className)} {...restProps}>
            {() => isMobile ? mobile : desktop}
            <div className={mainColStyle}>
                <Header
                    {...userProps}
                    onMenuToggle={() => setSidebarCollapsed((v) => !v)}
                    menuToggled={sidebarCollapsed}
                    onBell={onBell}
                    hasNotification={hasNotification}
                    onUserClick={onUserClick}
                    onSwitchRole={onSwitchRole}
                    onLogout={onLogout}
                    tabs={bind(() => state.tabs)}
                    tabIdPrefix={tabIdPrefix}
                    activeTabKey={bind(resolvedActiveKey)}
                    onTabChange={(key: Key) => dispatch({ type: "activate", key })}
                    onTabClose={(key: Key) => dispatch({ type: "close", key })}
                    onTabCloseOthers={(key: Key) => dispatch({ type: "closeOthers", key })}
                    onTabCloseRight={(key: Key) => dispatch({ type: "closeRight", key })}
                    onTabCloseAll={() => dispatch({ type: "closeAll" })}
                    onTabReload={(key: Key) => dispatch({ type: "reload", key })}
                    onTabReorder={(keys: Key[]) => dispatch({ type: "reorder", keys })}
                    breadcrumbs={bind(() => activeTab()?.breadcrumbs)}
                    fullscreenActive={isFullscreen}
                    onFullscreenToggle={fullscreenable ? handleFullscreenToggle : undefined}
                />
                <Content landmark={contentLandmark}>
                    {() => state.tabs.map((tab, index) => {
                        const isActive = tab.key === resolvedActiveKey();
                        const version = state.reloadVersions.get(tab.key) ?? 0;
                        return (
                            <div
                                key={`${typeof tab.key}:${String(tab.key)}::${version}`}
                                className={paneStyle}
                                role="tabpanel"
                                id={`${tabIdPrefix}-panel-${index}`}
                                aria-labelledby={`${tabIdPrefix}-tab-${index}`}
                                tabIndex={0}
                                aria-hidden={!isActive}
                                hidden={!isActive}
                            >
                                {tab.children}
                            </div>
                        );
                    })}
                </Content>
            </div>
        </div>
    );
};

export default Layout;
