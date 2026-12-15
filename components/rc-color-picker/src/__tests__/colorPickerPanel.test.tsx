import { flushSync } from '@crab-dev/aot-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen } from '@crab-dev/wake/test/dom';

import type { ColorPickerPanelLocale, OKLCHValue, ColorValueChangeDetails } from '../types.js';
let ColorPickerPanel: (typeof import('../panels/colorPickerPanel.js'))['default'];
beforeAll(async () => {
    const panelModule = await mock.import<typeof import('../panels/colorPickerPanel.js')>('../panels/colorPickerPanel.js');
    ColorPickerPanel = panelModule.default;
});
// jsdom 未内置 ResizeObserver;rc-masonry(预设色板布局)依赖它。
(globalThis as typeof globalThis & {
    ResizeObserver?: unknown;
}).ResizeObserver ??= class {
    observe() { }
    unobserve() { }
    disconnect() { }
};
const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
beforeEach(() => {
    // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
    Element.prototype.setPointerCapture = mock.fn() as any;
    // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
    Element.prototype.releasePointerCapture = mock.fn() as any;
    Element.prototype.getBoundingClientRect = (() => ({
        left: 0, width: '200px', top: 0, height: '20px', right: 200, bottom: 20, x: 0, y: 0, toJSON() { },
        // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
    })) as any;
});
afterEach(() => {
    Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
});
const defaultValue: OKLCHValue = { lightness: 0.5, chroma: 0.15, hue: 180, alpha: 1 };
const defaultLocale: ColorPickerPanelLocale = {
    labelLightness: '亮度',
    labelChroma: '色度',
    labelHue: '色相',
    labelAlpha: '透明度',
};
const inputValueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
const changeInputValue = async (input: HTMLInputElement, value: string) => {
    if (!inputValueSetter) {
        throw new Error('HTMLInputElement.value setter is unavailable');
    }
    inputValueSetter.call(input, value);
    await fireEvent.input(input);
};
const renderPanel = async (props: Partial<Omit<Parameters<typeof ColorPickerPanel>[0], 'value' | 'defaultValue'>> & { value?: OKLCHValue } = {}) => {
    const onValueChange = mock.fn<(v: OKLCHValue) => void>();
    const renderResult = await render(<ColorPickerPanel locale={defaultLocale} value={defaultValue} onValueChange={onValueChange} {...props}/>);
    return { ...renderResult, onValueChange };
};
const pointerDown = async (el: HTMLElement, clientX: number) => {
    flushSync(() => {
        el.dispatchEvent(new PointerEvent('pointerdown', { clientX, bubbles: true, cancelable: true }));
    });
};
const pointerMove = async (el: HTMLElement, clientX: number) => {
    flushSync(() => {
        el.dispatchEvent(new PointerEvent('pointermove', { clientX, bubbles: true, cancelable: true }));
    });
};
const pointerUp = async (el: HTMLElement, clientX: number) => {
    flushSync(() => {
        el.dispatchEvent(new PointerEvent('pointerup', { clientX, bubbles: true, cancelable: true }));
    });
};
describe('ColorPickerPanel', () => {
    it('retains an invalid draft with a description until a valid value is confirmed', async () => {
        const { onValueChange } = await renderPanel();
        const input = screen.getByRole('textbox', { name: '颜色值' }) as HTMLInputElement;
        await changeInputValue(input, 'not-a-color');
        await fireEvent.keyDown(input, { key: 'Enter' });
        expect(input.value).toBe('not-a-color');
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent)
            .toBe('请输入有效的 HEX 颜色值。');
        expect(onValueChange).not.toHaveBeenCalled();
        await changeInputValue(input, '#00448800');
        await fireEvent.keyDown(input, { key: 'Enter' });
        expect(input.getAttribute('aria-invalid')).toBeNull();
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange.calls.calls[0][0].alpha).toBe(0);
    });
    it('owns a default color once and reports semantic selection details', async () => {
        const changed = mock.fn<(next: OKLCHValue, details: ColorValueChangeDetails) => void>();
        const view = await renderComponent(ColorPickerPanel, { defaultValue, onValueChange: changed });
        await fireEvent.keyDown(screen.getByRole('slider', { name: '亮度' }), { key: 'ArrowRight' });
        expect(changed.calls.calls[0][1].reason).toBe('choose');
        expect(changed.calls.calls[0][1].event?.type).toBe('keydown');
        const selected = screen.getByRole('slider', { name: '亮度' }).getAttribute('aria-valuenow');
        expect(selected).toBe('0.51');
        await view.updateProps({ defaultValue: { ...defaultValue, lightness: 0.1 }, onValueChange: changed });
        expect(screen.getByRole('slider', { name: '亮度' }).getAttribute('aria-valuenow')).toBe(selected);
    });

    it('renders lightness / chroma / hue / alpha sliders by default', async () => {
        await renderPanel();
        expect(screen.getAllByRole('slider')).toHaveLength(4);
    });
    it('hides the alpha slider when showAlpha is false', async () => {
        await renderPanel({ showAlpha: false });
        expect(screen.getAllByRole('slider')).toHaveLength(3);
    });
    it('renders locale labels', async () => {
        await renderPanel();
        expect(screen.getByText('亮度')).toBeTruthy();
        expect(screen.getByText('色度')).toBeTruthy();
        expect(screen.getByText('色相')).toBeTruthy();
        expect(screen.getByText('透明度')).toBeTruthy();
    });
    it('places the current color preview between the color input and the presets', async () => {
        const { container } = await renderPanel({ presets: [{ lightness: 0.7, chroma: 0.2, hue: 120 }] });
        const order = container.querySelectorAll('input, [data-color-preview], button[aria-pressed]');
        expect(order[0].tagName).toBe('INPUT');
        expect(order[1].hasAttribute('data-color-preview')).toBe(true);
        expect(order[2].hasAttribute('aria-pressed')).toBe(true);
    });
    it('lightness slider exposes correct aria attributes', async () => {
        await renderPanel({ value: { lightness: 0.3, chroma: 0.1, hue: 90 } });
        const lightness = screen.getAllByRole('slider')[0];
        expect(lightness.getAttribute('aria-valuemin')).toBe('0');
        expect(lightness.getAttribute('aria-valuemax')).toBe('1');
        expect(lightness.getAttribute('aria-valuenow')).toBe('0.3');
    });
    it('calls onValueChange when the lightness slider is dragged', async () => {
        const { onValueChange } = await renderPanel({ value: { lightness: 0.5, chroma: 0.15, hue: 180 } });
        const lightness = screen.getAllByRole('slider')[0];
        await pointerDown(lightness, 0);
        await pointerMove(lightness, 100);
        await pointerUp(lightness, 100);
        expect(onValueChange).toHaveBeenCalled();
        const call = onValueChange.calls.calls[onValueChange.calls.calls.length - 1][0];
        expect(call.chroma).toBe(0.15);
        expect(call.hue).toBe(180);
    });
    it('calls onValueChange when the alpha slider is dragged', async () => {
        const { onValueChange } = await renderPanel();
        const alpha = screen.getAllByRole('slider')[3];
        await pointerDown(alpha, 0);
        await pointerMove(alpha, 100);
        await pointerUp(alpha, 100);
        expect(onValueChange).toHaveBeenCalled();
        const call = onValueChange.calls.calls[onValueChange.calls.calls.length - 1][0];
        expect(typeof call.alpha).toBe('number');
    });
    it('renders the color text input and format switcher', async () => {
        await renderPanel();
        expect(screen.getByLabelText('颜色值')).toBeTruthy();
        expect(screen.getByLabelText('颜色格式')).toBeTruthy();
    });
    it('commits a typed hex value on Enter', async () => {
        const { onValueChange } = await renderPanel();
        const input = screen.getByLabelText('颜色值');
        await changeInputValue(input as HTMLInputElement, '#ff0000');
        await fireEvent.keyDown(input, { key: 'Enter' });
        expect(onValueChange).toHaveBeenCalledTimes(1);
        const arg = onValueChange.calls.calls[0][0];
        // #ff0000 的 OKLCH 色相约 29°
        expect(arg.hue).toBeGreaterThan(20);
        expect(arg.hue).toBeLessThan(40);
    });
    it('keeps the current alpha when typing a 6-digit hex', async () => {
        const { onValueChange } = await renderPanel({
            value: { lightness: 0.5, chroma: 0.15, hue: 180, alpha: 0.5 },
        });
        const input = screen.getByLabelText('颜色值');
        await changeInputValue(input as HTMLInputElement, '#ff0000');
        await fireEvent.keyDown(input, { key: 'Enter' });
        expect(onValueChange).toHaveBeenCalledTimes(1);
        // 6 位 hex 未指定 alpha,应保留当前透明度而不是重置为 1
        expect(onValueChange.calls.calls[0][0].alpha).toBe(0.5);
    });
    it('renders preset swatches when presets are provided', async () => {
        const presets: OKLCHValue[] = [
            { lightness: 0.5, chroma: 0.2, hue: 0 },
            { lightness: 0.7, chroma: 0.15, hue: 200 },
        ];
        const { container } = await renderPanel({ presets });
        const swatches = container.querySelectorAll("button[aria-label^='#']");
        expect(swatches.length).toBe(2);
    });
    it('passes through additional HTML attributes', async () => {
        const { container } = await renderPanel({ 'data-testid': 'custom-panel' });
        expect(container.querySelector('[data-testid="custom-panel"]')).toBeTruthy();
    });
});

describe('panel editing', () => {
    it('leaves wheel gestures to the scroll container', async () => {
        const { onValueChange } = await renderPanel();
        const wheel = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true });
        flushSync(() => screen.getAllByRole('slider')[0].dispatchEvent(wheel));
        expect(wheel.defaultPrevented).toBe(false);
        expect(onValueChange).not.toHaveBeenCalled();
    });
    it('rejects transparency when restricted, including text entry', async () => {
        const { onValueChange } = await renderPanel({ allowAlpha: false });
        expect(screen.queryByRole('slider', { name: '透明度' })).toBeNull();
        const input = screen.getByRole('textbox') as HTMLInputElement;
        await changeInputValue(input, '#00448800');
        await fireEvent.keyDown(input, { key: 'Enter' });
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(onValueChange).not.toHaveBeenCalled();
    });
    it('shows the active preset by name and preserves selection events', async () => {
        const { onValueChange } = await renderPanel({ presets: [{ ...defaultValue, name: 'Ocean', description: 'Primary' }] });
        const button = screen.getByRole('button', { name: /Ocean/ });
        expect(button.getAttribute('aria-pressed')).toBe('true');
        await fireEvent.click(button);
        expect(onValueChange.calls.calls[0][0]).toEqual(defaultValue);
    });
});

it('copies the displayed color without notifying a change', async () => {
    const original = Object.getOwnPropertyDescriptor(window.navigator, 'clipboard');
    const writeText = mock.fn<(text: string) => Promise<void>>().resolve(undefined);
    Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { writeText } });
    try {
        const { onValueChange } = await renderPanel();
        const input = screen.getByRole('textbox') as HTMLInputElement;
        await fireEvent.click(screen.getByRole('button', { name: '复制色值' }));
        expect(writeText).toHaveBeenCalledWith(input.value);
        expect(onValueChange).not.toHaveBeenCalled();
    } finally {
        if (original) Object.defineProperty(window.navigator, 'clipboard', original);
        else Reflect.deleteProperty(window.navigator, 'clipboard');
    }
});
