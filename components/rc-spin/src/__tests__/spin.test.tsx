import { afterEach, beforeEach, describe, expect, it, clock } from "@crab-dev/wake/test";
import { render } from "@crab-dev/wake/test/dom";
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
        it('lets a visible tip serve as the accessible name instead of aria-label', async () => {
            const { container } = await render(<Spin tip="正在加载数据"/>);
            const status = container.querySelector('[role="status"]');
            expect(container.textContent).toContain('正在加载数据');
            expect(status?.getAttribute('aria-label')).toBeNull();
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
