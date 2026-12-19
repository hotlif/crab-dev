import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { renderComponent } from "@crab-dev/wake/test/dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
import Pagination from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';
import { flushSync } from "@crab-dev/aot-dom";

async function settleLayout() {
    await (async () => {
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        for (const animation of document.getAnimations()) {
            if (animation.effect?.getComputedTiming().iterations !== Infinity) animation.finish();
        }
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    })(); flushSync();
}

describe('Pagination disabled current location with published CSS', () => {
    it('does not commit a pending jump when disabling the focused field', async () => {
        const onValueChange = mock.fn();
        const Fixture = ({ disabled }: { disabled: boolean }) => (
            <Pagination total={80} showQuickJumper disabled={disabled} onValueChange={onValueChange} />
        );
        const view = await renderComponent(Fixture, { disabled: false });
        const input = view.container.querySelector('input')!;
        input.focus();
        input.value = '5';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        flushSync();
        expect(document.activeElement).toBe(input);
        await view.updateProps({ disabled: true });
        await settleLayout();
        expect(input.disabled).toBe(true);
        expect(onValueChange).not.toHaveBeenCalled();
        expect(view.container.querySelector('[aria-current="page"]')?.textContent).toBe('1');
        await view.updateProps({ disabled: false });
        expect(input.value).toBe('');
    });

    for (const designSystem of ['crab'] as const) {
        for (const colorMode of ['light', 'dark'] as const) {
            it(`keeps a neutral visible marker without enabling navigation (${designSystem}/${colorMode})`, async () => {
                const onValueChange = mock.fn();
                const Fixture = ({ disabled }: { disabled: boolean }) => <>
                    <style>{compiledCss}</style>
                    <ConfigProvider designSystem={designSystem} colorMode={colorMode}>
                        <div style={{ padding: '32px' }}>
                            <Pagination defaultValue={3} total={80} disabled={disabled} onValueChange={onValueChange} />
                            <span data-disabled-surface style={{ background: 'var(--token-semantic-color-background-disabled)' }}>Surface reference</span>
                        </div>
                    </ConfigProvider>
                </>;
                const view = await renderComponent(Fixture, { disabled: false });
                await settleLayout();
                const current = view.container.querySelector<HTMLButtonElement>('[aria-current="page"]')!;
                expect(current.textContent).toBe('3');
                await view.updateProps({ disabled: true });
                await settleLayout();
                expect(view.container.querySelector('[aria-current="page"]')).toBe(current);
                expect(view.container.querySelectorAll('[aria-current="page"]').length).toBe(1);
                const other = view.container.querySelector<HTMLButtonElement>('button[aria-label="页码 2"]')!;
                const reference = view.container.querySelector<HTMLElement>('[data-disabled-surface]')!;
                const currentStyle = getComputedStyle(current);
                const otherStyle = getComputedStyle(other);
                expect(currentStyle.backgroundColor).toBe(getComputedStyle(reference).backgroundColor);
                expect(currentStyle.backgroundColor).not.toBe(otherStyle.backgroundColor);
                expect(currentStyle.borderColor).not.toBe(otherStyle.borderColor);
                expect(currentStyle.borderStyle).toBe('solid');
                expect(Number.parseFloat(currentStyle.borderWidth)).toBeGreaterThan(0);
                expect(currentStyle.color).toBe(otherStyle.color);
                for (const button of view.container.querySelectorAll('button')) {
                    expect(button.disabled).toBe(true);
                    expect(button.getAttribute('aria-disabled')).toBe('true');
                    await (() => button.click())(); flushSync();
                }
                expect(onValueChange).not.toHaveBeenCalled();
                expect(current.getAttribute('aria-current')).toBe('page');
                await view.updateProps({ disabled: false });
                await settleLayout();
                expect(current.disabled).toBe(false);
                expect(current.getAttribute('aria-current')).toBe('page');
                expect(onValueChange).not.toHaveBeenCalled();
            });
        }
    }
});

for (const direction of ['ltr', 'rtl'] as const) {
    it(`keeps both arrows and the current page in one row during narrow navigation (${direction})`, async () => {
        const Fixture = ({ width }: { width: number }) => <>
            <style>{compiledCss}</style>
            <ConfigProvider direction={direction}>
                <div data-host="" style={{ width: width + 'px' }}>
                    <Pagination total={960} defaultValue={8} />
                </div>
            </ConfigProvider>
        </>;
        const view = await renderComponent(Fixture, { width: 228 });
        await settleLayout();
        const host = view.container.querySelector<HTMLElement>('[data-host]')!;
        const previous = host.querySelector<HTMLButtonElement>('[aria-label="上一页"]')!;
        const next = host.querySelector<HTMLButtonElement>('[aria-label="下一页"]')!;
        const checkRow = (page: string) => {
            const current = host.querySelector<HTMLElement>('[aria-current="page"]')!;
            expect(current.textContent).toBe(page);
            const before = previous.getBoundingClientRect();
            const after = next.getBoundingClientRect();
            const active = current.getBoundingClientRect();
            expect(after.top).toBeCloseTo(before.top, 1);
            expect(active.top).toBeCloseTo(before.top, 1);
            expect(active.left).toBeGreaterThanOrEqual(Math.min(before.right, after.right));
            expect(active.right).toBeLessThanOrEqual(Math.max(before.left, after.left));
            expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
        };
        checkRow('8');
        next.focus();
        next.click();
        await settleLayout();
        checkRow('9');
        expect(document.activeElement).toBe(next);
        await view.updateProps({ width: 640 });
        await settleLayout();
        checkRow('9');
        const pages = host.querySelector('ul')!;
        expect(pages.scrollWidth).toBeLessThanOrEqual(pages.clientWidth);
    });
}
