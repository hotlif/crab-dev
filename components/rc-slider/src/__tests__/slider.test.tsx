import { afterEach, beforeEach, describe, expect, it, mock, renderComponent, screen, fireEvent } from "@crab-dev/wake/test/dom";
import Slider from '../slider.js';
import type { SliderProps } from '../slider.js';
import { flushSync } from "@crab-dev/aot-dom";

const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
// Fast DOM has no layout engine or pointer capture.
beforeEach(() => {
    // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
    Element.prototype.setPointerCapture = mock.fn() as any;
    // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
    Element.prototype.releasePointerCapture = mock.fn() as any;
    Element.prototype.getBoundingClientRect = (() => ({
        left: 0, width: 200, top: 0, height: 20, right: 200, bottom: 20, x: 0, y: 0, toJSON() { },
        // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
    })) as any;
});
afterEach(() => {
    Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
});
const pointerDown = async (el: HTMLElement, clientX: number, button = 0) => {
    flushSync(() => el.dispatchEvent(new PointerEvent('pointerdown', { clientX, button, bubbles: true, cancelable: true })));
};
const pointerMove = async (el: HTMLElement, clientX: number) => {
    flushSync(() => el.dispatchEvent(new PointerEvent('pointermove', { clientX, bubbles: true, cancelable: true })));
};
const pointerUp = async (el: HTMLElement, clientX: number) => {
    flushSync(() => el.dispatchEvent(new PointerEvent('pointerup', { clientX, bubbles: true, cancelable: true })));
};
const pointerCancel = async (el: HTMLElement) => {
    flushSync(() => el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, cancelable: true })));
};
const dispatchPointer = (el: HTMLElement, type: string, pointerId: number, clientX: number) => {
    const event = new PointerEvent(type, { pointerId, clientX, button: 0, bubbles: true });
    flushSync(() => el.dispatchEvent(event));
};
const renderSlider = async (props: Partial<SliderProps> = {}) => {
    const { value = 50, defaultValue: _defaultValue, onValueChange = () => {}, ...restProps } = props;
    const renderResult = await renderComponent(Slider, { ...restProps, value, onValueChange });
    const slider = screen.getByRole('slider') as HTMLDivElement;
    return {
        ...renderResult,
        slider,
    };
};
describe('Slider', () => {
    it('ends the active drag when capture is lost and allows a new gesture', async () => {
        const onValueChange = mock.fn();
        const onLostPointerCapture = mock.fn();
        const { slider } = await renderSlider({ value: 50, onValueChange, onLostPointerCapture });
        dispatchPointer(slider, 'pointerdown', 1, 100);
        dispatchPointer(slider, 'lostpointercapture', 1, 100);
        dispatchPointer(slider, 'pointermove', 1, 160);
        expect(onValueChange).not.toHaveBeenCalled();
        expect(onLostPointerCapture).toHaveBeenCalledTimes(1);
        dispatchPointer(slider, 'pointerdown', 2, 40);
        expect(onValueChange).toHaveBeenCalledWith(20, expect.objectContaining({ reason: 'pointer' }));
    });
    it('keeps drag ownership when another finger presses, moves and releases', async () => {
        const onValueChange = mock.fn();
        const { slider } = await renderSlider({ value: 50, onValueChange });
        dispatchPointer(slider, 'pointerdown', 1, 100);
        dispatchPointer(slider, 'pointerdown', 2, 180);
        dispatchPointer(slider, 'pointermove', 2, 140);
        dispatchPointer(slider, 'pointerup', 2, 140);
        expect(onValueChange).not.toHaveBeenCalled();
        dispatchPointer(slider, 'pointermove', 1, 120);
        expect(onValueChange).toHaveBeenCalledWith(60, expect.objectContaining({ reason: 'pointer' }));
    });
    it('does not change the value or begin dragging for secondary mouse buttons', async () => {
        const onValueChange = mock.fn();
        const { slider } = await renderSlider({ value: 50, onValueChange });
        for (const button of [1, 2]) {
            await pointerDown(slider, 180, button);
            await pointerMove(slider, 150);
        }
        expect(onValueChange).not.toHaveBeenCalled();
        expect(slider.querySelector('[data-slot="slider-handle"]')?.getAttribute('data-is-dragging')).toBe('false');
    });
    it('keeps scientific-notation steps finite and consistent across pointer, keyboard and wheel', async () => {
        const onValueChange = mock.fn();
        const { slider } = await renderSlider({ min: 1e-7, max: 9e-7, step: 1e-7, value: 5e-7, onValueChange });
        await pointerDown(slider, 150);
        expect(onValueChange).toHaveBeenLastCalledWith(7e-7, expect.objectContaining({ reason: 'pointer' }));
        await pointerUp(slider, 150);
        await fireEvent.keyDown(slider, { key: 'ArrowRight' });
        expect(onValueChange).toHaveBeenLastCalledWith(6e-7, expect.objectContaining({ reason: 'keyboard' }));
        flushSync(() => slider.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, bubbles: true })));
        expect(onValueChange).toHaveBeenLastCalledWith(4e-7, expect.objectContaining({ reason: 'wheel' }));
    });
    it('leaves horizontal scrolling and browser zoom wheel gestures untouched', async () => {
        const onValueChange = mock.fn();
        const { slider } = await renderSlider({ value: 50, onValueChange });
        for (const init of [{ deltaX: 80, deltaY: 0 }, { deltaY: -80, ctrlKey: true }, { deltaY: -80, metaKey: true }]) {
            const event = new WheelEvent('wheel', { ...init, bubbles: true, cancelable: true });
            // The DOM test runtime omits WheelEvent modifier-key properties.
            Object.defineProperties(event, { ctrlKey: { value: Boolean(init.ctrlKey) }, metaKey: { value: Boolean(init.metaKey) } });
            expect(event.deltaY).toBe(init.deltaY);
            flushSync(() => slider.dispatchEvent(event));
            expect(event.defaultPrevented).toBe(false);
        }
        expect(onValueChange).not.toHaveBeenCalled();
    });
    it('keeps uncontrolled keyboard changes and only uses defaultValue for initialization', async () => {
        const onValueChange = mock.fn();
        const view = await renderComponent(Slider, { defaultValue: 10, step: 2, onValueChange });
        const slider = screen.getByRole('slider');
        await fireEvent.keyDown(slider, { key: 'ArrowRight' });
        expect(slider.getAttribute('aria-valuenow')).toBe('12');
        expect(onValueChange).toHaveBeenCalledWith(12, expect.objectContaining({ reason: 'keyboard' }));
        onValueChange.clear();
        await view.updateProps({ defaultValue: 50, step: 2, onValueChange });
        expect(slider.getAttribute('aria-valuenow')).toBe('12');
        expect(onValueChange).not.toHaveBeenCalled();
    });
    it('mirrors pointer and horizontal arrow input in right-to-left layouts', async () => {
        const onValueChange = mock.fn();
        const { slider } = await renderSlider({ value: 50, step: 5, dir: 'rtl', onValueChange });
        // Supply the computed direction missing from this DOM environment's UA stylesheet.
        slider.style.direction = 'rtl';
        await pointerDown(slider, 40);
        expect(onValueChange).toHaveBeenLastCalledWith(80, expect.objectContaining({ reason: expect.any(String) }));
        await pointerUp(slider, 40);
        flushSync(() => slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })));
        expect(onValueChange).toHaveBeenLastCalledWith(45, expect.objectContaining({ reason: expect.any(String) }));
        flushSync(() => slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })));
        expect(onValueChange).toHaveBeenLastCalledWith(55, expect.objectContaining({ reason: expect.any(String) }));
        flushSync(() => slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })));
        expect(onValueChange).toHaveBeenLastCalledWith(55, expect.objectContaining({ reason: expect.any(String) }));
    });
    it('keeps the endpoint marker separate from the current value across size changes', async () => {
        const { container, slider, updateProps } = await renderSlider({ value: 40 });
        expect(container.querySelector('[data-slot="slider-stop"]')).toBeTruthy();
        for (const size of ['xs', 's', 'm', 'l', 'xl'] as const) {
            await updateProps({ size, value: 40 });
            expect(slider.getAttribute('aria-valuenow')).toBe('40');
        }
        await updateProps({ size: "xl", value: 100 });
        expect(container.querySelector('[data-slot="slider-stop"]')).toBeNull();
        expect(slider.getAttribute('aria-valuenow')).toBe('100');
    });
    it('supports keyboard steps and endpoints without exceeding the range', async () => {
        const onValueChange = mock.fn();
        const { slider } = await renderSlider({ min: 0.1, max: 1.1, step: 0.2, value: 0.5, onValueChange });
        expect(slider.tabIndex).toBe(0);
        for (const [key, expected] of [['ArrowRight', 0.7], ['ArrowDown', 0.3], ['Home', 0.1], ['End', 1.1]] as const) {
            flushSync(() => slider.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })));
            expect(onValueChange).toHaveBeenLastCalledWith(expected, expect.objectContaining({ reason: expect.any(String) }));
        }
    });
    it('blocks pointer, wheel and keyboard changes when disabled or the range is empty', async () => {
        const onValueChange = mock.fn();
        const { slider, updateProps } = await renderSlider({ value: 50, disabled: true, onValueChange });
        expect(slider.tabIndex).toBe(-1);
        expect(slider.getAttribute('aria-disabled')).toBe('true');
        await pointerDown(slider, 180);
        flushSync(() => slider.dispatchEvent(new WheelEvent('wheel', { deltaY: -1, bubbles: true })));
        flushSync(() => slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })));
        expect(onValueChange).not.toHaveBeenCalled();
        await updateProps({ min: 5, max: 5, value: 5, onValueChange });
        expect(slider.style.getPropertyValue('--slider-position')).toBe('0.0000%');
        await pointerDown(slider, 180);
        expect(onValueChange).not.toHaveBeenCalled();
    });
    it('reads the latest range, step and handler without losing the thumb or focus', async () => {
        const first = mock.fn();
        const next = mock.fn();
        const { slider, updateProps } = await renderSlider({ value: 50, onValueChange: first });
        const thumb = slider.querySelector('[data-slot="slider-handle"]');
        slider.focus();
        await updateProps({ value: 5, min: 0, max: 20, step: 0.5, onValueChange: next });
        expect(document.activeElement).toBe(slider);
        expect(slider.querySelector('[data-slot="slider-handle"]')).toBe(thumb);
        expect(slider.style.getPropertyValue('--slider-position')).toBe('25.0000%');
        await fireEvent.keyDown(slider, { key: 'ArrowUp' });
        expect(next).toHaveBeenCalledWith(5.5, expect.objectContaining({ reason: 'keyboard' }));
        expect(first).not.toHaveBeenCalled();
    });
    it('renders without runtime error', async () => {
        const { slider, unmount } = await renderSlider();
        expect(slider).toBeTruthy();
        await unmount();
    });
    it('renders correct aria attributes with default min/max', async () => {
        const { slider, unmount } = await renderSlider({ value: 30 });
        expect(slider.getAttribute('aria-valuemin')).toBe('0');
        expect(slider.getAttribute('aria-valuemax')).toBe('100');
        expect(slider.getAttribute('aria-valuenow')).toBe('30');
        await unmount();
    });
    it('renders correct aria attributes with custom min/max', async () => {
        const { slider, unmount } = await renderSlider({ value: 5, min: 0, max: 10 });
        expect(slider.getAttribute('aria-valuemin')).toBe('0');
        expect(slider.getAttribute('aria-valuemax')).toBe('10');
        expect(slider.getAttribute('aria-valuenow')).toBe('5');
        await unmount();
    });
    it('renders all data-slot elements', async () => {
        const { slider, unmount } = await renderSlider();
        expect(slider.getAttribute('data-slot')).toBe('slider-root');
        expect(slider.querySelector('[data-slot="slider-rail"]')).toBeTruthy();
        expect(slider.querySelector('[data-slot="slider-track"]')).toBeTruthy();
        expect(slider.querySelector('[data-slot="slider-handle-container"]')).toBeTruthy();
        expect(slider.querySelector('[data-slot="slider-handle"]')).toBeTruthy();
        expect(slider.querySelector('[data-slot="slider-halo"]')).toBeTruthy();
        await unmount();
    });
    it('forwards className and data-* attributes', async () => {
        const { slider, unmount } = await renderSlider({
            className: 'custom-slider',
            'data-test-id': 'my-slider',
            // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
        } as any);
        expect(slider.className).toContain('custom-slider');
        expect(slider.getAttribute('data-test-id')).toBe('my-slider');
        await unmount();
    });
    it('computes track width based on value percent', async () => {
        const { slider, unmount } = await renderSlider({ value: 25, min: 0, max: 100 });
        expect(parseFloat(slider.style.getPropertyValue('--slider-position'))).toBeCloseTo(25, 2);
        await unmount();
    });
    it('clamps track width to 0% when value is below min', async () => {
        const { slider, unmount } = await renderSlider({ value: -10, min: 0, max: 100 });
        expect(parseFloat(slider.style.getPropertyValue('--slider-position'))).toBeCloseTo(0, 2);
        await unmount();
    });
    it('clamps track width to 100% when value exceeds max', async () => {
        const { slider, unmount } = await renderSlider({ value: 200, min: 0, max: 100 });
        expect(parseFloat(slider.style.getPropertyValue('--slider-position'))).toBeCloseTo(100, 2);
        await unmount();
    });
    it('positions handle at correct percent', async () => {
        const { slider, unmount } = await renderSlider({ value: 75, min: 0, max: 100 });
        expect(parseFloat(slider.style.getPropertyValue('--slider-position'))).toBeCloseTo(75, 2);
        await unmount();
    });
    it('calls onValueChange on pointerdown', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 50, onValueChange });
        await pointerDown(slider, 150);
        expect(onValueChange).toHaveBeenCalledWith(75, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('calls onValueChange during pointer drag', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 0, onValueChange });
        await pointerDown(slider, 50);
        await pointerMove(slider, 100);
        expect(onValueChange).toHaveBeenCalledWith(50, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('stops dragging on pointerup', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 0, onValueChange });
        await pointerDown(slider, 50);
        await pointerUp(slider, 50);
        onValueChange.clear();
        await pointerMove(slider, 150);
        expect(onValueChange).not.toHaveBeenCalled();
        await unmount();
    });
    it('snaps value to step', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 0, min: 0, max: 100, step: 10, onValueChange });
        // clientX=47 on 200px => 23.5% => raw value 23.5, snapped to step 10 => 20
        await pointerDown(slider, 47);
        expect(onValueChange).toHaveBeenCalledWith(20, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('handles decimal step precision correctly', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 0, min: 0, max: 1, step: 0.1, onValueChange });
        // clientX=60 on 200px => 30% => raw 0.3, step 0.1 => snapped 0.3
        await pointerDown(slider, 60);
        expect(onValueChange).toHaveBeenCalledWith(0.3, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('clamps value to min on pointer at left edge', async () => {
        const onValueChange = mock.fn();
        Element.prototype.getBoundingClientRect = (() => ({
            left: 100, width: 200, top: 0, height: 20, right: 300, bottom: 20, x: 100, y: 0, toJSON() { },
            // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
        })) as any;
        const { slider, unmount } = await renderSlider({ value: 50, min: 0, max: 100, onValueChange });
        await pointerDown(slider, 0);
        expect(onValueChange).toHaveBeenCalledWith(0, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('clamps value to max on pointer past right edge', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 50, min: 0, max: 100, onValueChange });
        await pointerDown(slider, 500);
        expect(onValueChange).toHaveBeenCalledWith(100, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('does not call onValueChange when value does not change', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 50, min: 0, max: 100, onValueChange });
        // clientX=100 on 200px => 50%, same as current value
        await pointerDown(slider, 100);
        expect(onValueChange).not.toHaveBeenCalled();
        await unmount();
    });
    it('sets data-is-dragging on handle during drag', async () => {
        const { slider, unmount } = await renderSlider({ value: 50 });
        const handle = slider.querySelector('[data-slot="slider-handle"]') as HTMLDivElement;
        expect(handle.getAttribute('data-is-dragging')).toBe('false');
        await pointerDown(slider, 100);
        expect(handle.getAttribute('data-is-dragging')).toBe('true');
        await pointerUp(slider, 100);
        expect(handle.getAttribute('data-is-dragging')).toBe('false');
        await unmount();
    });
    it('stops dragging on pointercancel', async () => {
        const { slider, unmount } = await renderSlider({ value: 50 });
        const handle = slider.querySelector('[data-slot="slider-handle"]') as HTMLDivElement;
        await pointerDown(slider, 100);
        expect(handle.getAttribute('data-is-dragging')).toBe('true');
        await pointerCancel(slider);
        expect(handle.getAttribute('data-is-dragging')).toBe('false');
        await unmount();
    });
    it('handles wheel event to increment value', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 50, min: 0, max: 100, step: 1, onValueChange });
        flushSync(() => slider.dispatchEvent(new WheelEvent('wheel', { deltaY: -1, bubbles: true })));
        expect(onValueChange).toHaveBeenCalledWith(51, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('handles wheel event to decrement value', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 50, min: 0, max: 100, step: 1, onValueChange });
        flushSync(() => slider.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, bubbles: true })));
        expect(onValueChange).toHaveBeenCalledWith(49, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('clamps wheel increment at max boundary', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 100, min: 0, max: 100, step: 1, onValueChange });
        flushSync(() => slider.dispatchEvent(new WheelEvent('wheel', { deltaY: -1, bubbles: true })));
        expect(onValueChange).not.toHaveBeenCalled();
        await unmount();
    });
    it('clamps wheel decrement at min boundary', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 0, min: 0, max: 100, step: 1, onValueChange });
        flushSync(() => slider.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, bubbles: true })));
        expect(onValueChange).not.toHaveBeenCalled();
        await unmount();
    });
    it('handles wheel with decimal step', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 0.5, min: 0, max: 1, step: 0.1, onValueChange });
        flushSync(() => slider.dispatchEvent(new WheelEvent('wheel', { deltaY: -1, bubbles: true })));
        expect(onValueChange).toHaveBeenCalledWith(0.6, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
    it('works with negative min', async () => {
        const onValueChange = mock.fn();
        const { slider, unmount } = await renderSlider({ value: 0, min: -50, max: 50, onValueChange });
        // clientX=0 => 0% => -50
        await pointerDown(slider, 0);
        expect(onValueChange).toHaveBeenCalledWith(-50, expect.objectContaining({ reason: expect.any(String) }));
        await unmount();
    });
});
