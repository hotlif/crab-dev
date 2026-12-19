import { describe, expect, it } from '@crab-dev/wake/test';
import { render, renderComponent } from '@crab-dev/wake/test/dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import Progress from '../progress.js';

describe('Progress', () => {
    it('keeps the accessible value in the caller’s units while displaying the percentage', async () => {
        const { container } = await render(<Progress label="发布进度" value={3} max={8} />);
        const bar = container.querySelector('[role="progressbar"]')!;
        expect(bar.getAttribute('aria-label')).toBe('发布进度');
        expect(bar.getAttribute('aria-valuemin')).toBe('0');
        expect(bar.getAttribute('aria-valuemax')).toBe('8');
        expect(bar.getAttribute('aria-valuenow')).toBe('3');
        expect(bar.textContent).toBe('38%');
    });

    it('does not report completion before reaching the total or leak invalid numbers', async () => {
        const view = await renderComponent(Progress, { label: '已下载', value: 99.9, max: 100 });
        const bar = view.container.querySelector('[role="progressbar"]')!;
        expect(bar.textContent).toBe('99%');
        for (const max of [0, -12, Infinity, NaN]) {
            await view.updateProps({ label: '已下载', value: 400, max });
            expect(bar.getAttribute('aria-valuemax')).toBe('100');
            expect(bar.getAttribute('aria-valuenow')).toBe('100');
            expect(bar.textContent).toBe('100%');
        }
        await view.updateProps({ label: '已下载', value: -5, max: 50 });
        expect(bar.getAttribute('aria-valuenow')).toBe('0');
        expect(bar.textContent).toBe('0%');
    });

    it('treats missing and non-finite values as indeterminate, clearing stale text', async () => {
        const view = await renderComponent(Progress, { label: '上传附件', value: 15 });
        const bar = view.container.querySelector('[role="progressbar"]')!;
        for (const value of [undefined, NaN, Infinity]) {
            await view.updateProps({ label: '上传附件', value });
            expect(bar.hasAttribute('aria-valuenow')).toBe(false);
            expect(bar.hasAttribute('aria-valuetext')).toBe(false);
            expect(bar.textContent).toBe('');
        }
        await view.updateProps({ label: '上传附件', value: 0 });
        expect(bar.getAttribute('aria-valuenow')).toBe('0');
        expect(bar.textContent).toBe('0%');
    });

    it('exposes custom unit text even when hidden and keeps the line through changes', async () => {
        const format = (value: number | undefined, max: number) => value === undefined ? '准备中' : `${value}/${max} 页`;
        const props = { label: '导出', format, max: 40 };
        const view = await renderComponent(Progress, props);
        const bar = view.container.querySelector('[role="progressbar"]')!;
        const line = bar.firstElementChild;
        expect(bar.textContent).toBe('准备中');
        await view.updateProps({ ...props, value: 18 });
        expect(bar.textContent).toBe('18/40 页');
        await view.updateProps({ ...props, value: 39, showText: false });
        expect(bar.textContent).toBe('');
        expect(bar.getAttribute('aria-valuetext')).toBe('39/40 页');
        expect(bar.firstElementChild).toBe(line);
    });

    it('draws only the completed arc, updating its length in place', async () => {
        const view = await renderComponent(Progress, { variant: 'circle', label: '校对', value: 0 });
        const bar = view.container.querySelector('[role="progressbar"]')!;
        const arc = bar.querySelector('svg circle:last-child')!;
        const svg = bar.querySelector('svg')!;
        expect(svg.getAttribute('fill')).toBe('none');
        expect(svg.getAttribute('width')).toBe('96');
        expect(svg.getAttribute('height')).toBe('96');
        expect(svg.getAttribute('stroke')).toBe('currentColor');
        expect(bar.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
        expect(arc.getAttribute('stroke-dashoffset')).toBe('100');
        await view.updateProps({ variant: 'circle', label: '校对', value: 4, max: 5 });
        expect(arc.getAttribute('stroke-dashoffset')).toBe('20');
        await view.updateProps({ variant: 'line', label: '校对', value: 5, max: 5 });
        expect(bar.querySelector('svg')).toBeNull();
        expect(bar.textContent).toBe('100%');
    });

    it('handles changing segments without creating a node for each unit or replacing the track', async () => {
        const view = await renderComponent(Progress, { label: '同步', value: 45, steps: 4 });
        const bar = view.container.querySelector('[role="progressbar"]')!;
        const rail = bar.firstElementChild;
        const count = bar.querySelectorAll('*').length;
        for (const steps of [8, 10000, 0, 2.5, NaN, Infinity]) {
            await view.updateProps({ label: '同步', value: 45, steps });
            expect(bar.firstElementChild).toBe(rail);
            expect(bar.querySelectorAll('*').length).toBe(count);
            expect(bar.textContent).toBe('45%');
            expect(bar.getAttribute('aria-valuenow')).toBe('45');
        }
    });

    it('handles an unknown total in a ring without presenting a numeric value', async () => {
        const { container } = await render(<Progress variant="circle" label="读取" />);
        const bar = container.querySelector('[role="progressbar"]')!;
        expect(bar.hasAttribute('aria-valuenow')).toBe(false);
        expect(bar.textContent).toBe('');
        expect(bar.querySelector('svg')).toBeTruthy();
    });

    it('respects external labelling and forwards native attributes and ref', async () => {
        const ref = { current: null as HTMLDivElement | null };
        const { container } = await render(<>
            <span id="title">导入</span>
            <Progress aria-labelledby="title" data-job="import" ref={ref} className="custom" value={12} />
        </>);
        const bar = container.querySelector('[role="progressbar"]')!;
        expect(ref.current).toBe(bar);
        expect(bar.getAttribute('aria-labelledby')).toBe('title');
        expect(bar.hasAttribute('aria-label')).toBe(false);
        expect(bar.getAttribute('data-job')).toBe('import');
        expect(bar.classList.contains('custom')).toBe(true);
    });

    it('localizes a blank label and keeps the supplied name when available', async () => {
        const { container } = await render(<ConfigProvider locale="en-US">
            <Progress label=" " />
            <Progress aria-label="Upload" />
        </ConfigProvider>);
        const bars = container.querySelectorAll('[role="progressbar"]');
        expect(bars[0]?.getAttribute('aria-label')).toBe('Loading');
        expect(bars[1]?.getAttribute('aria-label')).toBe('Upload');
    });
});
