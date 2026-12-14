import { afterEach, describe, expect, it, mock, render, renderComponent } from '@crab-dev/wake/test/dom';
import { flushSync } from '@crab-dev/aot-dom';
import { clock } from '@crab-dev/wake/test';
import { FederationError, FEDERATION_ERROR_CODES } from '@crab-dev/wake/federation';
import ConfigProvider from '@crab-dev/rc-config-provider';
import PublicRealm from '../index.js';
import Realm from '../realm.js';
import type { RealmProps } from '../types.js';

const key = Symbol.for('wake.federation.components.v2');
const src = 'https://ui.example.com/orders/v1/OrderCard';
const original = Object.getOwnPropertyDescriptor(globalThis, key);

afterEach(() => {
    if (original) Object.defineProperty(globalThis, key, original);
    else Reflect.deleteProperty(globalThis, key);
});

async function settle() {
    for (let count = 0; count < 8; count++) await Promise.resolve();
    flushSync();
}

describe('Realm URL', () => {
    for (const code of [
        FEDERATION_ERROR_CODES.SHARE_UNSATISFIABLE,
        FEDERATION_ERROR_CODES.SHARE_SINGLETON_CONFLICT,
        FEDERATION_ERROR_CODES.COHERENCE_CONFLICT,
    ]) {
        it(`共享依赖协商失败保留 Wake 诊断，撤销挂载并释放桥 ${code}`, async () => {
            const cause = new FederationError(code, 'Incompatible component provider', {
                phase: 'component-share',
                details: { key: '@crab-dev/aot-dom', scope: 'orders-ui', group: 'renderer', requiredVersion: '^1', actual: '2.0.0' },
            });
            const failed = mock.fn();
            const ready = mock.fn();
            const release = mock.fn(async () => {});
            Reflect.set(globalThis, key, {
                createBridge: () => ({
                    async mount() { throw cause; },
                    unmount: release,
                }),
            });
            const { container } = await render(<Realm src={String(src)} onReady={ready} onError={failed} />);
            await settle();
            expect(failed).toHaveBeenCalledTimes(1);
            const error = failed.calls.calls[0][0];
            expect(error.code).toBe('share');
            expect(error.phase).toBe('mount');
            expect(error.scope).toBe('orders-ui');
            expect(error.cause).toBe(cause);
            expect(error.message).toBe(cause.message);
            expect(container.textContent).toContain('共享依赖');
            expect(container.textContent).not.toContain(cause.message);
            expect(ready).not.toHaveBeenCalled();
            expect(release).toHaveBeenCalledTimes(1);
            expect(container.querySelector('[data-realm-host]')).toBeNull();
        });
    }

    it('缺少运行时时给出诊断，不访问旧容器，预热只让 Wake 处理地址', async () => {
        Reflect.deleteProperty(globalThis, key);
        const failure = mock.fn();
        await render(<Realm src={String(src)} onError={failure} />);
        await settle();
        expect(failure.calls.calls[0][0]).toMatchObject({ code: 'runtime', phase: 'resolve' });
        const preload = mock.fn(async () => {});
        const createBridge = mock.fn();
        Reflect.set(globalThis, key, { preload, createBridge });
        await PublicRealm.preload(src);
        expect(preload).toHaveBeenCalledWith(src);
        expect(createBridge).not.toHaveBeenCalled();
    });

    it('首次就绪超时会撤销提交资格并清理，晚到的 mount 不再触发回调', async () => {
        await clock.fake();
        try {
            const start = Promise.withResolvers<void>();
            const released = mock.fn(async () => {});
            const ready = mock.fn();
            const failure = mock.fn();
            Reflect.set(globalThis, key, {
                createBridge: () => ({
                    async mount(host: HTMLElement) {
                        host.attachShadow({ mode: 'open' });
                        await start.promise;
                    },
                    unmount: released,
                }),
            });
            const { container } = await render(<Realm src={String(src)} timeout={20} onReady={ready} onError={failure} />);
            await settle();
            await clock.advanceBy(20);
            await settle();
            expect(failure.calls.calls[0][0]).toMatchObject({ code: 'timeout', phase: 'mount' });
            expect(container.querySelector('[data-realm-host]')).toBeNull();
            start.resolve();
            await settle();
            expect(released).toHaveBeenCalledTimes(1);
            expect(ready).not.toHaveBeenCalled();
        } finally {
            await clock.restore();
        }
    });

    it('最近的配置与业务输入分开传递，换主题保留挂载，开发通知只重挂一次', async () => {
        const seen: string[] = [];
        const props = { id: '42' };
        let remount!: () => void;
        function capture(input: unknown, options: { config: { colorMode: string; nonce: string | null } }) {
            expect(input).toEqual(props);
            seen.push(options.config.colorMode);
            expect(options.config.nonce).toBe('local');
        }
        const createBridge = mock.fn((_url: string, options: { onRemount: () => void }) => {
            remount = options.onRemount;
            return {
                async mount(host: HTMLElement, ...args: Parameters<typeof capture>) {
                    host.attachShadow({ mode: 'open' });
                    capture(...args);
                },
                async update(...args: Parameters<typeof capture>) { capture(...args); },
                async unmount() {},
            };
        });
        Reflect.set(globalThis, key, { createBridge });
        function Page({ dark }: { dark: boolean }) {
            return <ConfigProvider colorMode={dark ? 'dark' : 'light'} nonce="local">
                <Realm src={String(src)} remoteProps={props} />
            </ConfigProvider>;
        }
        const { updateProps } = await renderComponent(Page, { dark: false });
        await settle();
        await updateProps({ dark: true });
        await settle();
        expect(seen).toEqual(['light', 'dark']);
        expect(createBridge).toHaveBeenCalledTimes(1);
        remount();
        flushSync();
        await settle();
        expect(seen).toEqual(['light', 'dark', 'dark']);
        expect(createBridge).toHaveBeenCalledTimes(2);
    });

    it('禁用时无请求，重新启用和换 key 会重挂，旧事件和迟到控制器不能覆盖新挂载', async () => {
        const late = Promise.withResolvers<{ unmount(): Promise<void> }>();
        const released = mock.fn(async () => {});
        const signals: AbortSignal[] = [];
        const ready = mock.fn();
        const createBridge = mock.fn((_url: string, { signal }: { signal: AbortSignal }) => {
            signals.push(signal);
            if (signals.length === 1) return late.promise;
            return {
                async mount(host: HTMLElement) { host.attachShadow({ mode: 'open' }); },
                async unmount() {},
            };
        });
        Reflect.set(globalThis, key, { createBridge });
        const { updateProps } = await renderComponent<RealmProps<string>>(Realm, { src, enabled: false });
        expect(createBridge).not.toHaveBeenCalled();
        await updateProps({ src, instanceKey: 1, onReady: ready });
        await updateProps({ src, instanceKey: 2, onReady: ready });
        await settle();
        expect(ready).toHaveBeenCalledTimes(1);
        expect(signals[0].aborted).toBe(true);
        late.resolve({ unmount: released });
        await settle();
        expect(released).toHaveBeenCalledTimes(1);
        expect(ready).toHaveBeenCalledTimes(1);
        await updateProps({ src, enabled: false });
        expect(signals[1].aborted).toBe(true);
    });

    it('拒绝没有创建开放根的桥，明确报错，重试创建新的桥', async () => {
        const failure = mock.fn();
        const ready = mock.fn();
        let valid = false;
        Reflect.set(globalThis, key, {
            createBridge: () => ({
                async mount(host: HTMLElement) {
                    if (valid) host.attachShadow({ mode: 'open' });
                },
                async unmount() {},
            }),
        });
        const { container } = await render(<Realm src={String(src)} onError={failure} onReady={ready} />);
        await settle();
        expect(ready).not.toHaveBeenCalled();
        expect(failure.calls.calls[0][0].code).toBe('protocol');
        valid = true;
        container.querySelector('button')!.click();
        await settle();
        expect(ready).toHaveBeenCalledTimes(1);
    });
    it('挂载期间追平最后一份输入再通知就绪，后续改属性和事件保留当前根', async () => {
        const mounting = Promise.withResolvers<void>();
        const order: string[] = [];
        let emit!: (type: string, detail: unknown) => boolean;
        const createBridge = mock.fn((_url: string, options: { emit: typeof emit }) => {
            emit = options.emit;
            return {
                async mount(host: HTMLElement) {
                    host.attachShadow({ mode: 'open' });
                    await mounting.promise;
                },
                async update(props: { id: string }) { order.push(props.id); },
                async unmount() {},
            };
        });
        Reflect.set(globalThis, key, { createBridge });
        const open = mock.fn();
        const common = { src: String(src), onReady: () => { order.push('ready'); } };
        const { updateProps, unmount } = await renderComponent<RealmProps<string>>(Realm, { ...common, remoteProps: { id: 'a' } });
        await settle();
        await updateProps({ ...common, remoteProps: { id: 'b' } });
        await updateProps({ ...common, remoteProps: { id: 'c' } });
        expect(order).toEqual([]);
        mounting.resolve();
        await settle();
        expect(order).toEqual(['c', 'ready']);
        await updateProps({ ...common, remoteProps: { id: 'd' }, events: { open } });
        await settle();
        expect(order).toEqual(['c', 'ready', 'd']);
        expect(createBridge).toHaveBeenCalledTimes(1);
        expect(emit('open', 42)).toBe(true);
        expect(emit('toString', null)).toBe(false);
        expect(open).toHaveBeenCalledWith(42);
        await unmount();
        expect(emit('open', 52)).toBe(false);
        expect(open).toHaveBeenCalledTimes(1);
    });
    it('同一 URL 和 instanceKey 分别挂载到独立的开放根，卸载时逐个释放', async () => {
        const release = mock.fn();
        const createBridge = mock.fn(() => ({
            async mount(host: HTMLElement, props: { orderId: string }) {
                host.attachShadow({ mode: 'open' }).textContent = props.orderId;
            },
            async unmount() { release(); },
        }));
        Reflect.set(globalThis, key, { createBridge });
        const ready = mock.fn();
        const { container, unmount } = await render(<div>
            <Realm src={src} instanceKey="same" remoteProps={{ orderId: '42' }} onReady={ready} />
            <Realm src={src} instanceKey="same" remoteProps={{ orderId: '42' }} onReady={ready} />
        </div>);
        await settle();
        expect(createBridge).toHaveBeenCalledTimes(2);
        const hosts = container.querySelectorAll('[data-realm-host]');
        expect(hosts.length).toBe(2);
        expect(hosts[0].shadowRoot?.textContent).toBe('42');
        expect(hosts[1].shadowRoot?.textContent).toBe('42');
        expect(ready).toHaveBeenCalledTimes(2);
        await unmount();
        await settle();
        expect(release).toHaveBeenCalledTimes(2);
    });
});
