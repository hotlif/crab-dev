import { afterEach, beforeEach, clock, describe, expect, it } from '@crab-dev/wake/test';
import { render, renderComponent } from '@crab-dev/wake/test/dom';
import { flushSync } from '@crab-dev/aot-dom';
import Spin from '../spin.js';

async function advance(ms: number) {
    await clock.advanceBy(ms);
    flushSync();
}

describe('Spin request lifecycle', () => {
    beforeEach(async () => { await clock.fake(); });
    afterEach(async () => { await clock.restore(); });

    it('waits a full delay again after both interrupted and completed requests', async () => {
        const view = await renderComponent(Spin, { delay: 300, spinning: true });
        const status = () => view.container.querySelector('[role="status"]');
        const change = (spinning: boolean) => view.updateProps({ spinning, delay: 300 });

        await advance(250);
        await change(false);
        await change(true);
        await advance(299);
        expect(status()).toBeNull();
        await advance(1);
        expect(status()).not.toBeNull();

        await change(false);
        expect(status()).toBeNull();
        await change(true);
        await advance(299);
        expect(status()).toBeNull();
        await advance(1);
        expect(status()).not.toBeNull();
    });

    it('honors a new delay without letting the cancelled timer expose an old status', async () => {
        const view = await renderComponent(Spin, { delay: 100, label: '保存' });
        await advance(50);
        await view.updateProps({ delay: 300, label: '同步' });
        await advance(249);
        expect(view.container.querySelector('[role="status"]')).toBeNull();
        await advance(51);
        expect(view.container.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('同步');
    });

    it('cancels the pending timeout when unmounted before the deadline', async () => {
        const view = await render(<Spin delay={300} />);
        await advance(299);
        await view.unmount();
        expect(await clock.runNext()).toBe(false);
    });

    it('shows the mask immediately if the configured delay is not a finite duration', async () => {
        const { container, updateProps } = await renderComponent(Spin, {
            spinning: true, delay: 300, children: '订单详情',
        });
        await advance(50);
        expect(container.querySelector('[inert]')).toBeNull();
        for (const delay of [Number.NaN, Infinity, -1, 0]) {
            await updateProps({ spinning: true, delay, children: '订单详情' });
            expect(container.querySelector('[aria-busy="true"] [role="status"]')).not.toBeNull();
            expect(container.querySelector('[inert]')?.textContent).toBe('订单详情');
        }
        await advance(0);
        expect(await clock.runNext()).toBe(false);
    });

    it('keeps simultaneous loading regions independent and exposes status outside inert content', async () => {
        function Regions({ saving }: { saving: boolean }) {
            return <>
                <Spin spinning={saving} delay={100} label="保存草稿"><input /></Spin>
                <Spin delay={200} label="刷新列表"><button>刷新</button></Spin>
            </>;
        }
        const { container, updateProps } = await renderComponent(Regions, { saving: true });
        const input = container.querySelector('input')!;
        const button = container.querySelector('button')!;
        const saveStatus = () => container.querySelector('[role="status"][aria-label="保存草稿"]');
        const refreshStatus = () => container.querySelector('[role="status"][aria-label="刷新列表"]');
        await advance(100);
        const saveRegion = input.closest('[aria-busy="true"]');
        expect(saveRegion?.contains(saveStatus())).toBe(true);
        expect(saveStatus()?.closest('[inert]')).toBeNull();
        expect(input.closest('[inert]')).not.toBeNull();
        expect(refreshStatus()).toBeNull();

        await advance(100);
        expect(button.closest('[aria-busy="true"]')?.contains(refreshStatus())).toBe(true);
        await updateProps({ saving: false });
        expect(saveStatus()).toBeNull();
        expect(input.closest('[inert]')).toBeNull();
        expect(button.closest('[inert]')).not.toBeNull();
        expect(refreshStatus()).not.toBeNull();
    });
});
