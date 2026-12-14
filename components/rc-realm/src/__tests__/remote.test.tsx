import { expect, it, mock } from '@crab-dev/wake/test';
import Button from '@crab-dev/rc-button';
import { useConfig } from '@crab-dev/rc-config-provider';
import { defineIsolatedComponent, useRealmScope } from '../remote.js';
import type { RealmConfig } from '../runtime.js';

function context(orderId: string) {
    const host = document.createElement('div');
    const shadowRoot = host.attachShadow({ mode: 'open' });
    const mountRoot = document.createElement('div');
    const portalRoot = document.createElement('div');
    shadowRoot.append(mountRoot, portalRoot);
    const config: RealmConfig = {
        designSystem: 'crab', colorMode: 'light', brandColor: null, size: 'medium',
        density: 'standard', locale: 'zh-CN', direction: 'ltr', nonce: null,
    };
    return {
        host, shadowRoot, mountRoot, portalRoot, config, signal: new AbortController().signal,
        props: { orderId }, slots: {}, emit: mock.fn(() => true),
    };
}

it('两个实例使用同一个共享回调时，移除 A 的全局监听不会移除 B 的监听', () => {
    const shared = mock.fn();
    const card = defineIsolatedComponent<{ orderId: string }>(function Listener() {
        useRealmScope().on(window, 'resize', shared);
        return null;
    });
    const a = card.mount(context('A'));
    const b = card.mount(context('B'));
    window.dispatchEvent(new Event('resize'));
    const both = shared.calls.calls.length;
    card.unmount(a);
    window.dispatchEvent(new Event('resize'));
    card.unmount(b);
    expect(both).toBe(2);
    expect(shared).toHaveBeenCalledTimes(3);
});

it('同一订单复用 Button 和配置模块，点击只更新各自的弹层并通知对应的宿主', () => {
    const card = defineIsolatedComponent<{ orderId: string }, { open: string }>(function Card({ emit }) {
        const { portalRoot } = useRealmScope();
        const config = useConfig();
        return <Button onClick={() => {
            portalRoot.textContent = config.colorMode;
            emit('open', config.colorMode);
        }}>打开</Button>;
    });
    const a = context('42');
    const b = context('42');
    const first = card.mount({ ...a, config: { ...a.config, colorMode: 'dark' } });
    const second = card.mount(b);
    a.mountRoot.querySelector('button')!.click();
    expect(a.portalRoot.textContent).toBe('dark');
    expect(a.emit).toHaveBeenCalledWith('open', 'dark');
    expect(b.portalRoot.textContent).toBe('');
    expect(b.emit).not.toHaveBeenCalled();
    card.unmount(first);
    b.mountRoot.querySelector('button')!.click();
    expect(b.portalRoot.textContent).toBe('light');
    expect(b.emit).toHaveBeenCalledWith('open', 'light');
    expect(a.emit).toHaveBeenCalledTimes(1);
    card.unmount(second);
});

it('两次挂载独立保留草稿，更新配置和输入会使用当前订单，卸载只释放自己的监听', () => {
    const heard: string[] = [];
    const disposed: string[] = [];
    const card = defineIsolatedComponent<{ orderId: string }, { open: string }>(
        function Card({ props, emit }) {
            const config = useConfig();
            const scope = useRealmScope();
            scope.on(window, 'resize', () => heard.push(props.orderId));
            scope.onDispose(() => disposed.push(props.orderId));
            return <>
                <input />
                <button onClick={() => emit('open', props.orderId)}>{props.orderId}/{config.colorMode}</button>
            </>;
        },
    );
    const a = context('A');
    const b = context('B');
    const first = card.mount(a);
    const second = card.mount(b);
    const draft = a.mountRoot.querySelector('input')!;
    draft.value = '甲';
    card.update(first, { ...a, props: { orderId: 'C' }, config: { ...a.config, colorMode: 'dark' } });
    expect(a.mountRoot.querySelector('input')).toBe(draft);
    expect(draft.value).toBe('甲');
    expect(b.mountRoot.querySelector('input')!.value).toBe('');
    expect(a.mountRoot.querySelector('button')!.textContent).toBe('C/dark');
    a.mountRoot.querySelector('button')!.click();
    expect(a.emit).toHaveBeenCalledWith('open', 'C');
    expect(b.emit).not.toHaveBeenCalled();
    card.unmount(first);
    window.dispatchEvent(new Event('resize'));
    expect(heard).toEqual(['B']);
    expect(disposed).toEqual(['C']);
    expect(a.mountRoot.childElementCount).toBe(0);
    card.unmount(second);
    expect(disposed).toEqual(['C', 'B']);
});
