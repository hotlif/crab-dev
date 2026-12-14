import { beforeAll, describe, expect, fireEvent, it, mock, render, screen } from "@crab-dev/wake/test/dom";
import { type MockFunction } from "@crab-dev/wake/test";
import ConfigProvider from '@crab-dev/rc-config-provider';

import { RealmError } from '../types.js';
import type { MountLifecycle, RealmError as RealmErrorType, RealmRemoteProps } from '../types.js';
import { flushSync } from "@crab-dev/aot-dom";
import { renderComponent } from "@crab-dev/wake/test/dom";

type LoaderModule = typeof import('../loader.js');

const loadMock = mock.fn<LoaderModule['loadRemoteModule']>();

// legacyRealm.tsx 使用此入口加载 Webpack 容器。
mock.module('./loader.js', () => ({
    loadRemoteModule: loadMock,
    preloadRemote: mock.fn(),
    clearRemoteCache: mock.fn(),
    canUseDom: () => true,
}));

let Realm: (typeof import('../legacyRealm.js'))['default'];

beforeAll(async () => {
    const realmModule = await mock.import<typeof import('../legacyRealm.js')>('../legacyRealm.js');
    Realm = realmModule.default;
});

interface Deferred {
    resolve: (value: unknown) => void;
    reject: (cause: unknown) => void;
}

/** 让 loadRemoteModule 返回可手动结算的 Promise */
const deferLoad = (): Deferred[] => {
    const handles: Deferred[] = [];
    loadMock.implement(
        () =>
            new Promise((resolve, reject) => {
                handles.push({ resolve: resolve as Deferred['resolve'], reject });
            }),
    );
    return handles;
};

const flush = async () => {
    await (async () => {
        await Promise.resolve();
        await Promise.resolve();
    })(); flushSync();
};

const BASE = { entry: 'https://cdn.example.com/remoteEntry.js', scope: 'demo', module: './Widget' };

const RemoteHello = ({ message }: { message?: unknown }) => (
    <div>远程内容: {String(message ?? 'hello')}</div>
);

describe('LegacyRealm', () => {
    it('loading：容器 aria-busy=true, delay=0 时 Spin 指示器可见', async () => {
        deferLoad();
        const { container } = await render(<Realm {...BASE} delay={0} data-testid="realm" />);
        await flush();
        expect(screen.getByTestId('realm').getAttribute('aria-busy')).toBe('true');
        expect(container.querySelector('[role="status"]')).not.toBeNull();
    });

    it('loading：自定义 fallback 占位生效', async () => {
        deferLoad();
        await render(
            <Realm {...BASE} delay={0} fallback={<div data-testid="skeleton">占位</div>} />,
        );
        await flush();
        expect(screen.getByTestId('skeleton')).toBeDefined();
    });

    it('成功：远程组件渲染、remoteProps 透传、onReady 恰一次、aria-busy 撤下', async () => {
        const handles = deferLoad();
        const onReady = mock.fn();
        await render(
            <Realm
                {...BASE}
                delay={0}
                remoteProps={{ message: 'from-host' }}
                onReady={onReady}
                data-testid="realm"
            />,
        );
        await flush();
        handles[0].resolve({ default: RemoteHello });
        await flush();
        expect(screen.getByText('远程内容: from-host')).toBeDefined();
        expect(onReady).toHaveBeenCalledTimes(1);
        expect(screen.getByTestId('realm').getAttribute('aria-busy')).toBe('false');
    });

    it('exportName：从具名导出取远程组件', async () => {
        const handles = deferLoad();
        await render(<Realm {...BASE} delay={0} exportName="Widget" />);
        await flush();
        handles[0].resolve({ Widget: RemoteHello });
        await flush();
        expect(screen.getByText('远程内容: hello')).toBeDefined();
    });

    it('带静态字段的函数组件通过协议校验', async () => {
        const handles = deferLoad();
        await render(<Realm {...BASE} delay={0} />);
        await flush();
        handles[0].resolve({ default: Object.assign(RemoteHello, { displayName: 'RemoteHello' }) });
        await flush();
        expect(screen.getByText('远程内容: hello')).toBeDefined();
    });

    it('导出不是组件：protocol 错误且文案指向 mount 协议', async () => {
        const handles = deferLoad();
        const onError = mock.fn<(error: RealmErrorType) => void>();
        await render(<Realm {...BASE} delay={0} onError={onError} />);
        await flush();
        handles[0].resolve({ default: 42 });
        await flush();
        expect(onError).toHaveBeenCalledTimes(1);
        const error = onError.calls.calls[0][0];
        expect(error.code).toBe('protocol');
        expect(error.message).toContain('protocol="mount"');
    });

    it('失败：默认渲染 rc-alert 错误态, 点击重试重新加载后恢复', async () => {
        const handles = deferLoad();
        const onError = mock.fn<(error: RealmErrorType) => void>();
        await render(<Realm {...BASE} delay={0} onError={onError} />);
        await flush();
        handles[0].reject(new RealmError('script', BASE.entry, BASE.scope, '脚本加载失败'));
        await flush();
        expect(screen.getByText('远程模块加载失败')).toBeDefined();
        expect(screen.getByText('脚本加载失败')).toBeDefined();
        expect(onError.calls.calls[0][0].code).toBe('script');

        await fireEvent.click(screen.getByRole('button', { name: '重试' }));
        await flush();
        expect(loadMock).toHaveBeenCalledTimes(2);
        handles[1].resolve({ default: RemoteHello });
        await flush();
        expect(screen.getByText('远程内容: hello')).toBeDefined();
    });

    it('自定义 errorFallback 收到错误与 retry', async () => {
        const handles = deferLoad();
        await render(
            <Realm
                {...BASE}
                delay={0}
                errorFallback={(error, retry) => (
                    <div>
                        <span>{`code=${error.code}`}</span>
                        <button onClick={retry}>再来一次</button>
                    </div>
                )}
            />,
        );
        await flush();
        handles[0].reject(new RealmError('timeout', BASE.entry, BASE.scope, '超时'));
        await flush();
        expect(screen.getByText('code=timeout')).toBeDefined();
        await fireEvent.click(screen.getByRole('button', { name: '再来一次' }));
        await flush();
        expect(loadMock).toHaveBeenCalledTimes(2);
    });

    it('updates a built-in error when locale changes without loading again, then retries once', async () => {
        const handles = deferLoad();
        const onError = mock.fn<(error: RealmErrorType) => void>();
        const Fixture = ({ locale }: { locale: 'zh-CN' | 'en-US' }) => <ConfigProvider locale={locale}>
            <Realm {...BASE} delay={0} onError={onError} data-testid="localized-realm" />
        </ConfigProvider>;
        const view = await renderComponent(Fixture, { locale: 'zh-CN' });
        await flush();
        handles[0].resolve({ default: 42 });
        await flush();
        const host = screen.getByTestId('localized-realm');
        const retry = screen.getByRole('button', { name: '重试' });
        const original = onError.calls.calls[0][0];
        expect(screen.getByText(original.message)).toBeDefined();

        await view.updateProps({ locale: 'en-US' });
        await flush();
        expect(screen.getByText('Unable to load remote module')).toBeDefined();
        expect(screen.getByText('Remote export \'default\' is not an AOT DOM component. If it exports mount/unmount lifecycles, use protocol="mount".')).toBeDefined();
        expect(screen.getByTestId('localized-realm')).toBe(host);
        expect(screen.getByRole('button', { name: 'Retry' })).toBe(retry);
        expect(loadMock).toHaveBeenCalledTimes(1);
        expect(onError).toHaveBeenCalledTimes(1);
        expect(original.message).toContain('不是 AOT DOM 组件');

        await fireEvent.click(retry);
        await flush();
        expect(loadMock).toHaveBeenCalledTimes(2);
        handles[1].resolve({ default: RemoteHello });
        await flush();
        const remote = screen.getByText('远程内容: hello');
        await view.updateProps({ locale: 'zh-CN' });
        await flush();
        expect(screen.getByText('远程内容: hello')).toBe(remote);
        expect(screen.getByTestId('localized-realm')).toBe(host);
        expect(loadMock).toHaveBeenCalledTimes(2);
        expect(onError).toHaveBeenCalledTimes(1);
    });

    for (const error of [
        new RealmError('init', BASE.entry, BASE.scope, '远程容器 init(shareScope) 抛出异常'),
        new Error('远端提供的业务说明'),
    ]) {
        it(`preserves caller-owned ${error.name} details across locale changes`, async () => {
            const handles = deferLoad();
            const onError = mock.fn<(error: RealmErrorType) => void>();
            const Fixture = ({ locale }: { locale: 'zh-CN' | 'en-US' }) => <ConfigProvider locale={locale}>
                <Realm {...BASE} delay={0} onError={onError} />
            </ConfigProvider>;
            const view = await renderComponent(Fixture, { locale: 'en-US' });
            await flush();
            handles[0].reject(error);
            await flush();
            const description = screen.getByText(error.message);
            const delivered = onError.calls.calls[0][0];
            if (error instanceof RealmError) expect(delivered).toBe(error);
            else expect(delivered.cause).toBe(error);
            await view.updateProps({ locale: 'zh-CN' });
            await flush();
            expect(screen.getByText(error.message)).toBe(description);
            expect(loadMock).toHaveBeenCalledTimes(1);
            expect(onError).toHaveBeenCalledTimes(1);
        });
    }

    it('passes the unchanged built-in diagnostic to an explicit errorFallback', async () => {
        const handles = deferLoad();
        const onError = mock.fn<(error: RealmErrorType) => void>();
        const Fixture = ({ locale }: { locale: 'zh-CN' | 'en-US' }) => <ConfigProvider locale={locale}>
            <Realm {...BASE} delay={0} onError={onError}
                errorFallback={error => <div data-testid="own-error">{error.message}</div>} />
        </ConfigProvider>;
        const view = await renderComponent(Fixture, { locale: 'en-US' });
        await flush();
        handles[0].resolve({ default: 42 });
        await flush();
        const original = onError.calls.calls[0][0];
        const custom = screen.getByTestId('own-error');
        expect(custom.textContent).toBe(original.message);
        expect(original.message).toContain('不是 AOT DOM 组件');
        await view.updateProps({ locale: 'zh-CN' });
        await flush();
        expect(screen.getByTestId('own-error')).toBe(custom);
        expect(custom.textContent).toBe(original.message);
        expect(loadMock).toHaveBeenCalledTimes(1);
    });

    it('卸载竞态：pending 中卸载后 resolve, onReady 不触发也无 act 警告', async () => {
        const handles = deferLoad();
        const onReady = mock.fn();
        const errorSpy = mock.spyOn(console, 'error').implement(() => undefined);
        const { unmount } = await render(<Realm {...BASE} delay={0} onReady={onReady} />);
        await flush();
        await unmount();
        handles[0].resolve({ default: RemoteHello });
        await flush();
        expect(onReady).not.toHaveBeenCalled();
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.restore();
    });

    it('卸载再挂载时忽略旧模块，onReady 仍恰一次', async () => {
        const handles = deferLoad();
        const onReady = mock.fn();
        const first = await render(<Realm {...BASE} delay={0} onReady={onReady} />);
        await first.unmount();
        await render(<Realm {...BASE} delay={0} onReady={onReady} />);
        await flush();
        handles.forEach((handle) => handle.resolve({ default: RemoteHello }));
        await flush();
        expect(screen.getByText('远程内容: hello')).toBeDefined();
        expect(onReady).toHaveBeenCalledTimes(1);
    });

    it('remoteProps 变化：component 协议不触发重新加载', async () => {
        const handles = deferLoad();
        const { updateProps } = await renderComponent(Realm<RealmRemoteProps>, { ...(BASE), delay: 0, remoteProps: { message: 'a' } });
        await flush();
        handles[0].resolve({ default: RemoteHello });
        await flush();
        expect(screen.getByText('远程内容: a')).toBeDefined();

        await updateProps({ ...(BASE), delay: 0, remoteProps: { message: 'b' } });
        await flush();
        expect(screen.getByText('远程内容: b')).toBeDefined();
        expect(loadMock).toHaveBeenCalledTimes(1);
    });

    it('entry 变化：作废旧加载并重新加载新目标', async () => {
        const handles = deferLoad();
        const onError = mock.fn();
        const { updateProps: updateProps2 } = await renderComponent(Realm<RealmRemoteProps>, { ...(BASE), delay: 0, onError: onError });
        await flush();
        await updateProps2(
            { ...(BASE), entry: "https://cdn.example.com/v2/remoteEntry.js", delay: 0, onError: onError },
        );
        await flush();
        expect(loadMock).toHaveBeenCalledTimes(2);
        // 旧加载迟到的失败不得触碰状态
        handles[0].reject(new RealmError('script', BASE.entry, BASE.scope, '旧目标失败'));
        handles[1].resolve({ default: RemoteHello });
        await flush();
        expect(screen.getByText('远程内容: hello')).toBeDefined();
        expect(onError).not.toHaveBeenCalled();
    });

    describe('渲染期错误', () => {
        beforeAll(() => {

            mock.spyOn(console, 'error').implement(() => undefined);
        });

        it('ErrorBoundary 捕获 → code=render 错误态, 重试借 key 重建恢复', async () => {
            const handles = deferLoad();
            const onError = mock.fn<(error: RealmErrorType) => void>();
            let shouldThrow = true;
            const Exploding = () => {
                if (shouldThrow) {
                    throw new Error('render boom');
                }
                return <div>恢复正常</div>;
            };
            await render(<Realm {...BASE} delay={0} onError={onError} />);
            await flush();
            handles[0].resolve({ default: Exploding });
            await flush();
            expect(onError.calls.calls[0][0].code).toBe('render');
            expect(screen.getByText('远程模块加载失败')).toBeDefined();

            shouldThrow = false;
            await fireEvent.click(screen.getByRole('button', { name: '重试' }));
            await flush();
            handles[1].resolve({ default: Exploding });
            await flush();
            expect(screen.getByText('恢复正常')).toBeDefined();
        });
    });

    describe('mount 协议', () => {
        it('mount 收到容器与 props；update 走增量；卸载时 cleanup 与 unmount 依次调用且容器清空', async () => {
            const handles = deferLoad();
            const cleanupFn = mock.fn();
            const lifecycle: MountLifecycle & {
                mount: MockFunction<MountLifecycle['mount']>;
                update: MockFunction<(props: RealmRemoteProps) => void>;
                unmount: MockFunction<(container: HTMLElement) => void>;
            } = {
                mount: mock.fn<MountLifecycle['mount']>((container, props) => {
                    const el = document.createElement('p');
                    el.textContent = `mounted:${String(props.label)}`;
                    container.append(el);
                    return cleanupFn;
                }),
                update: mock.fn<(props: RealmRemoteProps) => void>(),
                unmount: mock.fn<(container: HTMLElement) => void>(),
            };
            const { container, updateProps: updateProps3, unmount } = await renderComponent(
                Realm<RealmRemoteProps>, { ...(BASE), protocol: "mount", delay: 0, remoteProps: { label: 'a' } },
            );
            await flush();
            handles[0].resolve({ default: lifecycle });
            await flush();

            expect(lifecycle.mount).toHaveBeenCalledTimes(1);
            const host = container.querySelector('[data-realm-host]') as HTMLElement;
            expect(host).not.toBeNull();
            expect(host.textContent).toBe('mounted:a');

            const nextProps = { label: 'b' };
            await updateProps3({ ...(BASE), protocol: "mount", delay: 0, remoteProps: nextProps });
            await flush();
            expect(lifecycle.update).toHaveBeenCalledWith(nextProps);
            expect(lifecycle.mount).toHaveBeenCalledTimes(1);

            await unmount();
            expect(cleanupFn).toHaveBeenCalledTimes(1);
            expect(lifecycle.unmount).toHaveBeenCalledTimes(1);
            const mountedContainer = lifecycle.mount.calls.calls[0][0];
            expect(mountedContainer.childElementCount).toBe(0);
        });

        it('无 update 的远程：remoteProps 变化触发 unmount → mount 全量重挂', async () => {
            const handles = deferLoad();
            const lifecycle = {
                mount: mock.fn<MountLifecycle['mount']>((container, props) => {
                    container.textContent = `full:${String(props.label)}`;
                }),
            };
            const { container, updateProps: updateProps4 } = await renderComponent(
                Realm<RealmRemoteProps>, { ...(BASE), protocol: "mount", delay: 0, remoteProps: { label: 'a' } },
            );
            await flush();
            handles[0].resolve({ default: lifecycle });
            await flush();
            expect(lifecycle.mount).toHaveBeenCalledTimes(1);

            await updateProps4({ ...(BASE), protocol: "mount", delay: 0, remoteProps: { label: 'b' } });
            await flush();
            expect(lifecycle.mount).toHaveBeenCalledTimes(2);
            expect(container.querySelector('[data-realm-host]')?.textContent).toBe('full:b');
        });

        it('mount() 抛错：code=render 错误态', async () => {
            const handles = deferLoad();
            const onError = mock.fn<(error: RealmErrorType) => void>();
            const lifecycle = {
                mount: mock.fn(() => {
                    throw new Error('mount boom');
                }),
            };
            await render(<Realm {...BASE} protocol="mount" delay={0} onError={onError} />);
            await flush();
            handles[0].resolve({ default: lifecycle });
            await flush();
            expect(onError.calls.calls[0][0].code).toBe('render');
        });

        it('远程导出缺 mount()：protocol 错误且文案指向 component 协议', async () => {
            const handles = deferLoad();
            const onError = mock.fn<(error: RealmErrorType) => void>();
            await render(<Realm {...BASE} protocol="mount" delay={0} onError={onError} />);
            await flush();
            handles[0].resolve({ default: RemoteHello });
            await flush();
            const error = onError.calls.calls[0][0];
            expect(error.code).toBe('protocol');
            expect(error.message).toContain('protocol="component"');
        });
    });

    describe('sandbox（Shadow DOM 样式隔离）', () => {
        it('远程内容进入 shadow root, 宿主查询不可见, 样式经 <style> 回退注入', async () => {
            const handles = deferLoad();
            const lifecycle = {
                mount: mock.fn<MountLifecycle['mount']>((container) => {
                    const el = document.createElement('div');
                    el.className = 'remote-title';
                    el.textContent = '沙箱内的远程内容';
                    container.append(el);
                }),
            };
            const { container } = await render(
                <Realm
                    {...BASE}
                    protocol="mount"
                    sandbox
                    styleSheets={['.remote-title { color: red; }']}
                    delay={0}
                />,
            );
            await flush();
            handles[0].resolve({ default: lifecycle });
            await flush();

            const host = container.querySelector('[data-realm-host]') as HTMLElement;
            expect(host.shadowRoot).not.toBeNull();
            // 隔离生效：light DOM 查询不到远程内容, shadow root 内可查到
            expect(screen.queryByText('沙箱内的远程内容')).toBeNull();
            expect(host.shadowRoot?.textContent).toContain('沙箱内的远程内容');
            // Wake DOM 支持 adoptedStyleSheets；旧环境则回退为 <style>，两条样式均应存在。
            const adoptedCount = host.shadowRoot?.adoptedStyleSheets.length ?? 0;
            const fallbackCount = host.shadowRoot?.querySelectorAll('style[data-realm-style]').length ?? 0;
            expect(adoptedCount + fallbackCount).toBe(2);
        });
    });

    it('ref 指向 Realm 容器 div', async () => {
        deferLoad();
        let node: HTMLDivElement | null = null;
        await render(
            <Realm
                {...BASE}
                delay={0}
                ref={(el: HTMLDivElement | null) => {
                    node = el;
                }}
            />,
        );
        await flush();
        expect(node).toBeInstanceOf(HTMLDivElement);
    });
});

/* ── 静态类型用例：协议 × 沙箱的可辨识联合在编译期挡住非法组合 ── */
const typeOnlyAssertions = (): void => {
    // @ts-expect-error component 协议禁用 sandbox
    void (<Realm {...BASE} sandbox />);
    // @ts-expect-error component 协议禁用 styleSheets
    void (<Realm {...BASE} styleSheets={['.a {}']} />);
    // @ts-expect-error mount 协议 sandbox:false 时禁用 styleSheets
    void (<Realm {...BASE} protocol="mount" sandbox={false} styleSheets={['.a {}']} />);
};
void typeOnlyAssertions;
