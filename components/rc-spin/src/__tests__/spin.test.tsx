import { afterEach, beforeEach, describe, expect, it, clock } from "@crab-dev/wake/test";
import { render, renderComponent } from "@crab-dev/wake/test/dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
import { bind, flushSync, useCell } from '@crab-dev/aot-dom';
import Spin from '../spin.js';

async function delayed(initial = true) {
    let set!: (next: boolean) => void;
    function Request() {
        const [active, update] = useCell(initial);
        set = update;
        return <Spin delay={300} spinning={bind(active)} />;
    }
    const { container } = await render(<Request />);
    return { container, change(next: boolean) { flushSync(() => set(next)); } };
}

describe('Spin', () => {
    it('keeps the wrapped draft and node while toggling the overlay', async () => {
        let update!: (value: boolean) => void;
        function Draft() {
            const [pending, setPending] = useCell(false);
            update = setPending;
            return <Spin spinning={bind(pending)}><input aria-label="Draft" /></Spin>;
        }
        const { container } = await render(<Draft />);
        const input = container.querySelector('input')!;
        input.value = 'unsaved';
        flushSync(() => update(true));
        expect(input.closest('[inert]')).not.toBeNull();
        flushSync(() => update(false));
        expect(container.querySelector('input')).toBe(input);
        expect(input.value).toBe('unsaved');
        expect(input.closest('[inert]')).toBeNull();
    });

    describe('standalone', () => {
        it('renders a live status region while spinning', async () => {
            const { container } = await render(<Spin />);
            const status = container.querySelector('[role="status"]');
            expect(status).toBeTruthy();
            expect(status?.getAttribute('aria-live')).toBe('polite');
        });
        it('names the indicator so screen readers announce more than a bare spinner', async () => {
            const { container } = await render(<Spin />);
            expect(container.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('加载中');
        });
        it('accepts a custom accessible name', async () => {
            const { container } = await render(<Spin label="正在同步"/>);
            expect(container.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('正在同步');
        });
        it('names each status with its own visible tip, including rich text and wrapped content', async () => {
            const { container } = await render(<>
                <Spin tip="正在加载数据" label="备用名称" />
                <Spin tip={<strong>同步草稿</strong>}><input /></Spin>
            </>);
            const statuses = container.querySelectorAll('[role="status"]');
            expect(statuses.length).toBe(2);
            for (const [index, text] of ['正在加载数据', '同步草稿'].entries()) {
                const status = statuses[index]!;
                const tip = document.getElementById(status.getAttribute('aria-labelledby') ?? '');
                expect(status.contains(tip)).toBe(true);
                expect(tip?.textContent).toBe(text);
                expect(status.hasAttribute('aria-label')).toBe(false);
            }
        });
        it('updates the name as a tip appears and falls back to the label for empty tips', async () => {
            const view = await renderComponent(Spin, { tip: 0, label: '同步中' });
            const status = view.container.querySelector('[role="status"]')!;
            const tipId = status.getAttribute('aria-labelledby');
            expect(document.getElementById(tipId ?? '')?.textContent).toBe('0');
            for (const tip of [null, false, '', '   ']) {
                await view.updateProps({ tip, label: '同步中' });
                expect(status.hasAttribute('aria-labelledby')).toBe(false);
                expect(status.getAttribute('aria-label')).toBe('同步中');
                expect(document.getElementById(tipId!)).toBeNull();
            }
            await view.updateProps({ tip: '上传中', label: '同步中' });
            expect(status.hasAttribute('aria-label')).toBe(false);
            expect(document.getElementById(status.getAttribute('aria-labelledby') ?? '')?.textContent).toBe('上传中');
        });
        it('uses the provider loading message when no tip or label is available', async () => {
            const { container } = await render(<ConfigProvider locale="en-US"><Spin tip={null} /></ConfigProvider>);
            expect(container.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('Loading');
        });
        it('keeps a localized status name when a translation is empty or blank', async () => {
            function Request({ locale, label }: { locale: 'en-US' | 'zh-CN'; label: string }) {
                return <ConfigProvider locale={locale}><Spin tip=" " label={label} /></ConfigProvider>;
            }
            const { container, updateProps } = await renderComponent(Request, { locale: 'en-US', label: '' });
            const status = container.querySelector('[role="status"]')!;
            expect(status.getAttribute('aria-label')).toBe('Loading');
            await updateProps({ locale: 'zh-CN', label: '   ' });
            expect(status.getAttribute('aria-label')).toBe('加载中');
            await updateProps({ locale: 'zh-CN', label: '正在同步订单' });
            expect(status.getAttribute('aria-label')).toBe('正在同步订单');
        });
        it('renders nothing when not spinning', async () => {
            const { container } = await render(<Spin spinning={false}/>);
            expect(container.querySelector('[role="status"]')).toBeNull();
            expect(container.childElementCount).toBe(0);
            expect(container.textContent).toBe('');
        });
        it('renders a custom indicator in place of the default ring', async () => {
            const { container } = await render(<Spin indicator={<i data-testid="custom"/>}/>);
            expect(container.querySelector('[data-testid="custom"]')).toBeTruthy();
            expect(container.querySelector('svg')).toBeNull();
        });
        it('hides the default ring from assistive tech', async () => {
            const { container } = await render(<Spin />);
            expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
        });
        it('offers an M3 expressive shape-morphing indicator', async () => {
            const { container } = await render(<Spin variant="expressive" />);
            const indicator = container.querySelector('[data-indicator="expressive"]');
            expect(indicator?.getAttribute('aria-hidden')).toBe('true');
            expect(container.querySelector('svg')).toBeNull();
        });
        it('lets a custom indicator override the selected variant', async () => {
            const { container } = await render(
                <Spin variant="expressive" indicator={<i data-testid="custom" />} />,
            );
            expect(container.querySelector('[data-testid="custom"]')).toBeTruthy();
            expect(container.querySelector('[data-indicator="expressive"]')).toBeNull();
        });
        it('forwards ref and native props', async () => {
            const ref = { current: null as HTMLDivElement | null };
            const { container } = await render(<Spin ref={ref} className="custom" data-testid="spin"/>);
            expect(ref.current).toBeInstanceOf(HTMLDivElement);
            expect(container.querySelector('[data-testid="spin"]')?.classList.contains('custom')).toBe(true);
        });
    });
    describe('delay', () => {
        beforeEach(async () => {
            await clock.fake();
        });
        afterEach(async () => {
            await clock.restore();
        });
        it('stays hidden until the delay elapses', async () => {
            const { container } = await render(<Spin delay={300}/>);
            expect(container.querySelector('[role="status"]')).toBeNull();
            await clock.advanceBy(299);
            flushSync();
            expect(container.querySelector('[role="status"]')).toBeNull();
            await clock.advanceBy(1);
            flushSync();
            expect(container.querySelector('[role="status"]')).toBeTruthy();
        });
        it('never shows a spinner for work that finishes inside the delay window', async () => {
            const { container, change } = await delayed();
            await clock.advanceBy(200);
            flushSync();
            change(false);
            await clock.advanceBy(500);
            flushSync();
            expect(container.querySelector('[role="status"]')).toBeNull();
        });
        it('hides immediately once spinning stops, without waiting out the delay', async () => {
            const { container, change } = await delayed();
            await clock.advanceBy(300);
            flushSync();
            expect(container.querySelector('[role="status"]')).toBeTruthy();
            change(false);
            expect(container.querySelector('[role="status"]')).toBeNull();
        });
        it('restarts the delay when spinning resumes', async () => {
            const { container, change } = await delayed(false);
            change(true);
            expect(container.querySelector('[role="status"]')).toBeNull();
            await clock.advanceBy(300);
            flushSync();
            expect(container.querySelector('[role="status"]')).toBeTruthy();
        });
    });
    describe('wrapper mode', () => {
        it('keeps children mounted and marks the region busy', async () => {
            const { container } = await render(<Spin>
                <button type="button">保存</button>
            </Spin>);
            expect(container.textContent).toContain('保存');
            expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
            expect(container.querySelector('[role="status"]')).toBeTruthy();
        });
        it('blocks pointer and keyboard access to the masked content via inert', async () => {
            const { container } = await render(<Spin>
                <button type="button">保存</button>
            </Spin>);
            const inertRegion = container.querySelector('[inert]');
            expect(inertRegion).toBeTruthy();
            expect(inertRegion?.contains(container.querySelector('button'))).toBe(true);
        });
        it('restores interactivity when spinning stops', async () => {
            const { container } = await render(<Spin spinning={false}>
                <button type="button">保存</button>
            </Spin>);
            expect(container.querySelector('[inert]')).toBeNull();
            expect(container.querySelector('[role="status"]')).toBeNull();
            expect(container.querySelector('[aria-busy="false"]')).toBeTruthy();
            expect(container.textContent).toContain('保存');
        });
        it('shows the tip above the masked content', async () => {
            const { container } = await render(<Spin tip="正在保存">
                <button type="button">保存</button>
            </Spin>);
            expect(container.textContent).toContain('正在保存');
            expect(container.textContent).toContain('保存');
        });
    });
});
