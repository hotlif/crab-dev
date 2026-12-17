import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent } from "@crab-dev/wake/test/dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
import Select from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';
import { flushSync } from "@crab-dev/aot-dom";

async function settle() {
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    for (const animation of document.getAnimations()) {
        if (animation.effect?.getComputedTiming().iterations !== Infinity) animation.finish();
    }
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

function geometry(container: HTMLElement) {
    const control = container.querySelector<HTMLElement>('[role="combobox"]');
    const listbox = document.querySelector<HTMLElement>('[role="listbox"]');
    const popup = listbox?.closest<HTMLElement>('[data-state="open"]');
    const field = control?.parentElement?.parentElement;
    if (!control || !popup || !field) throw new Error('Missing actual Select field or popup');
    return { control, field, popup };
}

describe('Select own field positioning and actual focus reference', () => {
    for (const designSystem of ['crab'] as const) {
        for (const colorMode of ['light', 'dark'] as const) {
            for (const direction of ['ltr', 'rtl'] as const) {
                it(`anchors to the control across help, errors and warnings (${designSystem}/${colorMode}/${direction})`, async () => {
                    const changed = mock.fn();
                    const Fixture = ({ supportingText, errorText, warningText }: { supportingText?: string; errorText?: string; warningText?: string }) => <ConfigProvider designSystem={designSystem} colorMode={colorMode} direction={direction}>
                        <style>{compiledCss}</style>
                        <div style={{ position: 'fixed', top: '32px', insetInlineStart: '32px', width: '240px' }}>
                            <Select label="Project" supportingText={supportingText} errorText={errorText} warningText={warningText} defaultOpen
                                onOpenChange={changed} options={[{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }]} />
                        </div>
                    </ConfigProvider>;
                    const view = await renderComponent(Fixture, {});
                    let previousHeight = 0;
                    const messages = [
                        {},
                        { supportingText: 'Choose a project' },
                        { supportingText: '说明文字会换行。Long supporting text must not shift the open popup. '.repeat(3) },
                        { errorText: 'Choose an available project before continuing.' },
                        { warningText: 'Double check' },
                        { warningText: 'A long warning that wraps. '.repeat(4) },
                        { supportingText: 'Help' },
                        { warningText: '建议选择交通便利的城市。' },
                    ];
                    for (const { supportingText, errorText, warningText } of messages) {
                        await view.updateProps({ supportingText, errorText, warningText });
                        await settle();
                        const { control, field, popup } = geometry(view.container);
                        const message = field.querySelector('[data-field-support]');
                        if (supportingText || errorText || warningText) {
                            expect(getComputedStyle(message!).opacity).toBe('0');
                            expect(message!.getBoundingClientRect().height).toBeGreaterThan(0);
                        }
                        const bounds = field.getBoundingClientRect();
                        const floating = popup.getBoundingClientRect();
                        const input = control.getBoundingClientRect();
                        expect(Math.abs(floating.top - input.bottom - 6)).toBeLessThanOrEqual(0.5);
                        expect(floating.width).toBeCloseTo(input.width, 1);
                        expect(direction === 'ltr' ? floating.left : floating.right).toBeCloseTo(direction === 'ltr' ? input.left : input.right, 1);
                        if ((supportingText ?? warningText ?? "").length > 100) expect(bounds.height).toBeGreaterThan(previousHeight);
                        previousHeight = bounds.height;
                    }
                    const { control, field } = geometry(view.container);
                    flushSync(() => { control.focus(); });
                    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
                    await fireEvent(control, escape);
                    await settle();
                    expect(document.activeElement).toBe(control);
                    const message = field.querySelector('[data-field-support]')!;
                    expect(getComputedStyle(message).opacity).toBe('1');
                    expect(message.textContent).toContain('建议选择交通便利的城市。');
                    expect(control.getAttribute('aria-expanded')).toBe('false');
                    expect(changed).toHaveBeenCalledTimes(1);
                    expect(changed.calls.calls[0][0]).toBe(false);
                    expect(changed.calls.calls[0][1].reason).toBe('escape');
                    expect(changed.calls.calls[0][1].event).toBe(escape);
                });
            }
            it(`flips above the control near the viewport bottom (${designSystem}/${colorMode})`, async () => {
                const view = await render(<ConfigProvider designSystem={designSystem} colorMode={colorMode}>
                    <style>{compiledCss}</style>
                    <div style={{ position: 'fixed', bottom: '16px', left: '32px', width: '240px' }}>
                        <Select label="Project" warningText="Check the project" defaultOpen options={[{ value: 'one', label: 'One' }]} />
                    </div>
                </ConfigProvider>);
                await settle();
                const { control, field, popup } = geometry(view.container);
                expect(getComputedStyle(field.querySelector('[data-field-support]')!).opacity).toBe('1');
                expect(Math.abs(control.getBoundingClientRect().top - popup.getBoundingClientRect().bottom - 6)).toBeLessThanOrEqual(0.5);
            });
        }
    }
});
