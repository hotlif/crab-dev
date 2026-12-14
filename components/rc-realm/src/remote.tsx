import {
    createContext, flushSync, mount, useCell, useContext, useLayoutEffect,
    type Cleanup, type ComponentType,
} from '@crab-dev/aot-dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import type { RealmConfig, Slots } from './runtime.js';
import type { RealmData, RealmValue } from './types.js';

interface Roots {
    readonly shadowRoot: ShadowRoot;
    readonly mountRoot: HTMLElement;
    readonly portalRoot: HTMLElement;
    readonly signal: AbortSignal;
}

export interface RealmScope extends Roots {
    onDispose(cleanup: Cleanup): Cleanup;
    on(target: EventTarget, name: string, listener: EventListener, options?: AddEventListenerOptions): Cleanup;
    interval(callback: () => void, ms: number): Cleanup;
    timeout(callback: () => void, ms: number): Cleanup;
    fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

const ScopeContext = createContext<Roots | null>(null);

/** 绑定到当前子组件和所属 Realm，任一结束时释放资源。 */
export function useRealmScope(): RealmScope {
    const parent = useContext(ScopeContext);
    if (!parent) throw new Error('useRealmScope requires a Realm remote component.');
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const pending = new Set<Cleanup>();
    function onDispose(cleanup: Cleanup) {
        const remove = () => {
            if (pending.delete(remove)) cleanup();
        };
        if (signal.aborted) cleanup();
        else pending.add(remove);
        return remove;
    }
    function dispose() {
        if (signal.aborted) return;
        parent?.signal.removeEventListener('abort', dispose);
        lifetime.abort();
        for (const cleanup of Array.from(pending).reverse()) {
            try { cleanup(); } catch (error) { console.error(error); }
        }
    }
    if (parent.signal.aborted) dispose();
    else parent.signal.addEventListener('abort', dispose, { once: true });
    useLayoutEffect(() => dispose, []);
    return {
        ...parent, signal, onDispose,
        on(target, name, listener, options) {
            // The DOM deduplicates listeners by function identity, including shared imports.
            const scoped = (event: Event) => listener.call(target, event);
            const capture = options?.capture;
            target.addEventListener(name, scoped, options);
            return onDispose(() => target.removeEventListener(name, scoped, capture));
        },
        interval(callback, ms) {
            const timer = setInterval(callback, ms);
            return onDispose(() => clearInterval(timer));
        },
        timeout(callback, ms) {
            const timer = setTimeout(() => {
                cancel();
                callback();
            }, ms);
            const cancel = onDispose(() => clearTimeout(timer));
            return cancel;
        },
        fetch(input, init) {
            const request = init?.signal ?? (input instanceof Request ? input.signal : undefined);
            return fetch(input, { ...init, signal: request ? AbortSignal.any([signal, request]) : signal });
        },
    };
}

export interface RealmRemoteContext<P, E> {
    readonly props: P;
    readonly slots: Slots;
    emit<Name extends keyof E & string>(type: Name, detail: E[Name]): boolean;
}

interface LifecycleContext<P> extends Roots {
    readonly props: P;
    readonly config: RealmConfig;
    readonly slots: Slots;
    emit(name: string, detail: RealmValue): boolean;
}

interface Mounted<P> {
    update(input: LifecycleContext<P>): void;
    dispose(): void;
}

export interface RealmLifecycle<P> {
    mount(input: LifecycleContext<P>): Mounted<P>;
    update(instance: Mounted<P>, input: LifecycleContext<P>): void;
    unmount(instance: Mounted<P>): void;
}

/** 将普通 AOT DOM 视图暴露为 Wake 隔离生命周期。每次挂载只创建一棵树。 */
export function defineIsolatedComponent<P extends RealmData, E extends RealmData = Record<never, never>>(
    View: ComponentType<RealmRemoteContext<P, E>>,
): RealmLifecycle<P> {
    return {
        mount(initial) {
            const lifetime = new AbortController();
            const close = () => lifetime.abort();
            const { shadowRoot, mountRoot, portalRoot, signal } = initial;
            const roots = { shadowRoot, mountRoot, portalRoot, signal: lifetime.signal };
            let update!: Mounted<P>['update'];
            function Root() {
                const [current, setCurrent] = useCell(initial);
                update = setCurrent;
                return <ScopeContext.Provider value={roots}>
                    <ConfigProvider
                        designSystem={current().config.designSystem} colorMode={current().config.colorMode}
                        brandColor={current().config.brandColor} size={current().config.size}
                        locale={current().config.locale} direction={current().config.direction}
                        density={current().config.density} nonce={current().config.nonce ?? undefined}
                    >
                        <View props={current().props} slots={current().slots}
                            emit={(name, detail) => !lifetime.signal.aborted && current().emit(name, detail)} />
                    </ConfigProvider>
                </ScopeContext.Provider>;
            }
            if (signal.aborted) throw signal.reason;
            signal.addEventListener('abort', close, { once: true });
            let unmount: Cleanup;
            try {
                unmount = mount(mountRoot, <Root />);
            } catch (error) {
                signal.removeEventListener('abort', close);
                close();
                throw error;
            }
            return {
                update,
                dispose() {
                    signal.removeEventListener('abort', close);
                    try { unmount(); } finally { close(); }
                },
            };
        },
        update(instance, input) { flushSync(() => instance.update(input)); },
        unmount(instance) { instance.dispose(); },
    };
}
