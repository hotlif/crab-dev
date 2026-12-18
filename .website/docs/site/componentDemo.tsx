import { css } from "@crab-dev/css";
import Button from "@crab-dev/rc-button";
import { EmptyFeedback, ErrorFeedback } from "./ui/feedback.js";
import { Loading, block, reveal } from "./ui/loading.js";
import { useConfig } from "@crab-dev/rc-config-provider";
import token from "@crab-dev/rc-token-semantic";
import type { IsolatedBridgeController } from "@crab-dev/wake/federation/dom";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type Child } from "@crab-dev/aot-dom";
import type { DemoProps as RemoteProps } from "./demoLifecycle.js";
import type { ComponentDemoRecord } from "./componentDemos.js";
import { useSiteHref } from "./siteContext.js";
import { demoGroup, isStandaloneDemo, scheduleDemoAssets } from "./demoDelivery.mjs";

import { loadDemo, preloadDistance } from "./demoPreload.js";

export type ComponentDemoCodeTheme = "light" | "dark";
export type ComponentDemoDescriptor = Pick<ComponentDemoRecord, "id" | "title" | "previewPath" | "density">
    & Partial<Pick<ComponentDemoRecord, "workbenchPath">>;

export type ComponentDemoPresentation = "interactive" | "artwork";

interface ComponentDemoProps {
    readonly demo: ComponentDemoDescriptor;
    readonly presentation?: ComponentDemoPresentation;
    readonly onThemeChange?: (theme: ComponentDemoCodeTheme) => void;
}

type DemoBridge = IsolatedBridgeController<RemoteProps>;

const loadingStyle = css`
    display: grid;
    width: 100%;
    place-items: center;
    padding: 16px;
    box-sizing: border-box;
    background-color: ${token.color.background.elevated};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
    text-align: center;
    min-height: 220px;
    &[data-density="compact"] { min-height: 120px; }
    &[data-density="spacious"] { min-height: 300px; }
`;

const avatars = css`display: flex; gap: 8px;`;

type VisibilityCallback = () => void;

interface DemoVisibility {
    readonly callbacks: Map<Element, VisibilityCallback>;
    observer?: IntersectionObserver;
    stop?: () => void;
}

const inViewport: DemoVisibility = { callbacks: new Map() };
const nearViewport: DemoVisibility = { callbacks: new Map() };
const DemoPreloadContext = createContext<{
    readonly allowPreload: boolean;
    readonly setHeroSettled: (settled: true) => void;
} | null>(null);

export function ComponentDemoScope({ hasHero, children }: {
    readonly hasHero: boolean;
    readonly children: Child;
}) {
    const [heroSettled, setHeroSettled] = useState(false);
    return <DemoPreloadContext.Provider value={{ allowPreload: !hasHero || heroSettled, setHeroSettled }}>
        {children}
    </DemoPreloadContext.Provider>;
}

function releaseVisibilityObserver(visibility: DemoVisibility) {
    if (visibility.callbacks.size > 0) return;
    visibility.observer?.disconnect();
    delete visibility.observer;
    visibility.stop?.();
    delete visibility.stop;
}

function resetObserver(visibility: DemoVisibility, margin: number) {
    const { callbacks } = visibility;
    visibility.observer?.disconnect();
    visibility.observer = new IntersectionObserver((entries, observer) => {
        if (visibility.observer !== observer) return;
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const nextCallback = callbacks.get(entry.target);
            if (!nextCallback) continue;
            callbacks.delete(entry.target);
            observer.unobserve(entry.target);
            nextCallback();
        }
        releaseVisibilityObserver(visibility);
    }, { rootMargin: margin + "px" });
    for (const target of callbacks.keys()) visibility.observer.observe(target);
}

// One passive listener for the whole group, no layout reads or component
// updates. Expand the lookahead only for a burst of fast scrolling.
function watchScrollSpeed(visibility: DemoVisibility) {
    let y = window.scrollY;
    let time = performance.now();
    let timer: number | undefined;
    const scroll = () => {
        const now = performance.now();
        const delta = Math.abs(window.scrollY - y);
        const fast = delta > 1.2 * Math.max(8, now - time);
        time = now;
        y = window.scrollY;
        if (!fast) return;
        if (timer === undefined) resetObserver(visibility, preloadDistance(true));
        clearTimeout(timer);
        timer = window.setTimeout(() => {
            timer = undefined;
            resetObserver(visibility, preloadDistance());
        }, 220);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
        clearTimeout(timer);
        window.removeEventListener("scroll", scroll);
    };
}

function observeVisibility(element: Element, callback: VisibilityCallback, allowPreload: boolean): () => void {
    if (typeof IntersectionObserver === "undefined") {
        callback();
        return () => {};
    }

    const visibility = allowPreload ? nearViewport : inViewport;
    const { callbacks } = visibility;
    if (!visibility.observer) {
        resetObserver(visibility, allowPreload ? preloadDistance() : 0);
        if (allowPreload && preloadDistance()) visibility.stop = watchScrollSpeed(visibility);
    }
    callbacks.set(element, callback);
    visibility.observer?.observe(element);

    return () => {
        if (callbacks.get(element) !== callback) return;
        callbacks.delete(element);
        visibility.observer?.unobserve(element);
        releaseVisibilityObserver(visibility);
    };
}


type ThemeCallback = (theme: ComponentDemoCodeTheme) => void;

const themeCallbacks = new Set<ThemeCallback>();
let themeObserver: MutationObserver | null = null;
let themeMediaQuery: MediaQueryList | null = null;

function readCodeTheme(): ComponentDemoCodeTheme {
    if (typeof document === "undefined") return "light";
    const theme = document.documentElement?.dataset.theme;
    if (theme === "dark") return "dark";
    if (theme === "light") return "light";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function notifyThemeChange() {
    const theme = readCodeTheme();
    for (const callback of themeCallbacks) callback(theme);
}

function startThemeMonitoring() {
    const root = document.documentElement;
    if (root && typeof MutationObserver !== "undefined") {
        try {
            themeObserver = new MutationObserver(notifyThemeChange);
            themeObserver.observe(root, {
                attributes: true,
                attributeFilter: ["data-theme"],
            });
        } catch {
            themeObserver?.disconnect();
            themeObserver = null;
        }
    }

    themeMediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)") ?? null;
    themeMediaQuery?.addEventListener?.("change", notifyThemeChange);
}

function stopThemeMonitoring() {
    themeObserver?.disconnect();
    themeObserver = null;
    themeMediaQuery?.removeEventListener?.("change", notifyThemeChange);
    themeMediaQuery = null;
}

export function subscribeTheme(callback: ThemeCallback): () => void {
    themeCallbacks.add(callback);
    if (themeCallbacks.size === 1) startThemeMonitoring();
    callback(readCodeTheme());
    return () => {
        themeCallbacks.delete(callback);
        if (themeCallbacks.size === 0) stopThemeMonitoring();
    };
}


export function EmptyComponentDemos() {
    return (
        <EmptyFeedback title="暂无可用的组件演示" description="可继续阅读组件用法、API 与源码。" />
    );
}


export default function ComponentDemo({ demo, presentation = "interactive", onThemeChange }: ComponentDemoProps) {
    const href = useSiteHref();
    const config = useConfig();
    const policy = useContext(DemoPreloadContext);
    const allowPreload = policy?.allowPreload ?? true;
    const setHeroSettled = policy?.setHeroSettled;
    const artwork = presentation === "artwork";
    const component = demo.previewPath.match(/^\/components\/([^/]+)\//)?.[1] ?? "";
    const id = component + "/" + demo.id;
    const standalone = isStandaloneDemo(id);
    const workbench = href(demo.workbenchPath ?? demo.previewPath);
    const lockHref = href("/federated-demos/" + demoGroup(id) + "/lock.json");
    const container = useRef<HTMLDivElement>(null);
    const host = useRef<HTMLDivElement>(null);
    const currentBridge = useRef<DemoBridge | null>(null);
    const remoteProps = useRef<RemoteProps>({ ...config, id, nonce: config.nonce ?? null });
    const [visible, setVisible] = useState(artwork);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState<string>();
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (onThemeChange) return subscribeTheme(onThemeChange);
    });

    useEffect(() => {
        const element = container.current;
        if (visible || standalone || !element) return;
        return observeVisibility(element, () => setVisible(true), allowPreload);
    });

    useEffect(() => {
        if (artwork && (ready || error)) setHeroSettled?.(true);
    });

    useLayoutEffect(() => {
        const props = { ...config, id, nonce: config.nonce ?? null };
        remoteProps.current = props;
        const bridge = currentBridge.current;
        void bridge?.update(props).catch((cause: unknown) => {
            if (currentBridge.current !== bridge) return;
            setError(cause instanceof Error ? cause.message : String(cause));
        });
    }, () => [id, config.designSystem, config.colorMode, config.size, config.density,
        config.locale, config.direction, config.brandColor, config.nonce]);

    useLayoutEffect(() => {
        const element = host.current;
        if (!visible || standalone || !element) return;
        let cancelled = false;
        let bridge: DemoBridge | undefined;
        let stopWarmup: (() => void) | undefined;
        const reportError = (event: Event) => {
            const message = (event as CustomEvent<{ message: string }>).detail?.message;
            if (typeof message === "string") setError(message);
        };
        element.addEventListener("crab:demo-error", reportError);
        const mount = async () => {
            const { runtime, createFederatedIsolatedBridge, remoteName, warmExamples } = await loadDemo(lockHref);
            if (cancelled) return;
            bridge = await createFederatedIsolatedBridge<RemoteProps>(runtime, remoteName + "/demo", { dev: false });
            if (cancelled) return;
            const initial = remoteProps.current;
            await bridge.mount(element, initial);
            if (cancelled) return;
            currentBridge.current = bridge;
            if (remoteProps.current !== initial) await bridge.update(remoteProps.current);
            if (cancelled) return;
            setReady(true);
            if (artwork) {
                const controller = new AbortController();
                const cancel = scheduleDemoAssets(window, () => warmExamples(component, controller.signal));
                stopWarmup = () => { cancel(); controller.abort(); };
            }
            if (document.activeElement === container.current) element.focus({ preventScroll: true });
        };
        void mount().catch((cause: unknown) => {
            if (!cancelled) setError(cause instanceof Error ? cause.message : String(cause));
        });
        return () => {
            cancelled = true;
            stopWarmup?.();
            element.removeEventListener("crab:demo-error", reportError);
            currentBridge.current = null;
            if (bridge) void bridge.unmount().catch(console.error);
        };
    }, () => [attempt, id, lockHref, standalone, visible]);

    function retry() {
        container.current?.focus({ preventScroll: true });
        setError(undefined);
        setReady(false);
        setAttempt(value => value + 1);
    }

    if (standalone && artwork) return null;

    return (
        <div ref={container} data-presentation={presentation} data-demo-id={demo.id} data-wake-demo
            role="group" tabIndex={-1}
            aria-label={demo.title + (artwork ? " 快速预览" : " 交互演示")}>
            {standalone ? (
                <Button appearance="outlined" href={workbench} target="_blank" rel="noreferrer">
                    在工作台中打开（新窗口）
                </Button>
            ) : (
                <>
                    <div key={attempt} ref={host} className={ready ? reveal : undefined} data-federated-demo tabIndex={-1} aria-busy={!ready} hidden={!!error} />
                    {error && (artwork ? (
                        <div className={loadingStyle} data-density={demo.density}>预览暂时无法显示。</div>
                    ) : (
                        <ErrorFeedback title="演示加载失败" detail={error} actions={
                            <>
                                <Button appearance="primary" onClick={retry}>重新加载演示</Button>
                                <Button appearance="outlined" href={workbench} target="_blank" rel="noreferrer">
                                    在工作台中打开（新窗口）
                                </Button>
                            </>
                        }>可以重新加载，或在独立工作台中继续查看。</ErrorFeedback>
                    ))}
                    {!ready && !error && (
                        <div className={loadingStyle} data-density={demo.density}>
                            {visible ? <Loading kind="demo" label={artwork ? "正在加载快速预览" : "正在加载交互演示"}>
                                {component === "rc-avatar" ? (
                                    <div className={avatars}>{[0, 1, 2].map(i => <div key={i}>{block("40px", "40px", "avatar")}</div>)}</div>
                                ) : <>
                                    {block("36%", "1rem")}
                                    {block(component === "rc-button" ? "40%" : "100%", demo.density === "spacious" ? "10rem" : "2.5rem",
                                        component === "rc-button" ? "button" : "rect")}
                                </>}
                                {demo.density !== "compact" && block("70%")}
                            </Loading> : <div data-loading="idle" aria-hidden="true" />}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
