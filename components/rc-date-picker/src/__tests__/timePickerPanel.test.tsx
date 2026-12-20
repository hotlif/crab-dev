import { flushSync } from '@crab-dev/aot-dom';
import { beforeAll, describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen } from '@crab-dev/wake/test/dom';
import { useState } from '@crab-dev/aot-dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import TimePickerPanel, { type TimePickerPanelProps, type TimePickerValue } from '../panels/timePickerPanel.js';
import { enterTime, setupTimePickerDOM } from './timePicker-test-helpers.js';

beforeAll(setupTimePickerDOM);
function Example(props: Omit<TimePickerPanelProps, 'value'>) {
    const [value, setValue] = useState<TimePickerValue | null>({ hour: 0, minute: 30, second: 5 });
    return <TimePickerPanel {...props} value={value} onValueChange={next => { setValue(next); props.onValueChange?.(next); }} />;
}
describe('Crab UI TimePickerPanel', () => {
    it('keeps labels before time inputs and reports the valid range in the field feedback row', async () => {
        await render(<Example defaultMode="input" showSeconds />);
        const hours = screen.getByRole('textbox', { name: '小时' }) as HTMLInputElement;
        expect(hours.labels![0].compareDocumentPosition(hours) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        await enterTime(hours, '33');
        const message = document.getElementById(hours.getAttribute('aria-describedby')!)!;
        expect(message.textContent).toContain('0–23');
        expect(message.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
        await enterTime(hours, '12');
        expect(hours.hasAttribute('aria-invalid')).toBe(false);
        expect(hours.hasAttribute('aria-describedby')).toBe(false);
    });

    it('preserves a digital input draft across color mode changes', async () => {
        const panel = <TimePickerPanel defaultMode="input" value={{ hour: 9, minute: 30, second: 0 }} />;
        const view = await renderComponent(ConfigProvider, { colorMode: "dark", children: panel });
        const hour = screen.getByRole('textbox', { name: '小时' }) as HTMLInputElement;
        expect(screen.queryByRole('group', { name: '小时表盘' })).toBeNull();
        expect(screen.getByRole('button', { name: '切换到表盘选择' })).toBeTruthy();
        flushSync(() => hour.focus());
        await enterTime(hour, '');
        await view.updateProps({ colorMode: "light", children: panel });
        expect(screen.getByRole('textbox', { name: '小时' })).toBe(hour);
        expect(hour.value).toBe('');
        expect(document.activeElement).toBe(hour);
        await view.updateProps({ colorMode: "dark", children: panel });
        expect(screen.getByRole('textbox', { name: '小时' })).toBe(hour);
        expect(hour.value).toBe('');
    });

    it('retains an explicitly requested dial in Crab UI', async () => {
        await render(<ConfigProvider designSystem="crab"><TimePickerPanel defaultMode="dial" value={{ hour: 9, minute: 30, second: 0 }} /></ConfigProvider>);
        expect(screen.getByRole('group', { name: '小时表盘' })).toBeTruthy();
    });
    it('uses labeled hours/minutes, and exposes seconds only when requested', async () => {
        const view = await renderComponent(TimePickerPanel, { defaultMode: "input", value: { hour: 9, minute: 30, second: 5 } });
        expect((screen.getByRole('textbox', { name: '小时' }) as HTMLInputElement).value).toBe('09');
        expect(screen.getByRole('textbox', { name: '分钟' }).getAttribute('inputmode')).toBe('numeric');
        expect(screen.queryByRole('textbox', { name: '秒' })).toBeNull();
        await view.updateProps({ defaultMode: "input", value: { hour: 9, minute: 30, second: 5 }, showSeconds: true });
        expect((screen.getByRole('textbox', { name: '秒' }) as HTMLInputElement).value).toBe('05');
    });
    it('keeps both typed digits and preserves seconds when changing minutes', async () => {
        const onValueChange = mock.fn();
        await render(<Example defaultMode="input" onValueChange={onValueChange} />);
        const minute = screen.getByRole('textbox', { name: '分钟' }) as HTMLInputElement;
        await enterTime(minute, '4');
        expect(minute.value).toBe('4');
        await enterTime(minute, '45');
        expect(minute.value).toBe('45');
        await fireEvent.keyDown(minute, { key: 'ArrowUp' });
        expect(onValueChange).toHaveBeenCalledWith({ hour: 0, minute: 46, second: 5 });
    });
    it('maps 12 AM/PM and 1 PM to canonical 24-hour values', async () => {
        const onValueChange = mock.fn();
        await render(<Example defaultMode="input" hourCycle={12} onValueChange={onValueChange} />);
        expect((screen.getByRole('textbox', { name: '小时' }) as HTMLInputElement).value).toBe('12');
        expect(screen.getByRole('radio', { name: '上午' }).getAttribute('aria-checked')).toBe('true');
        await fireEvent.click(screen.getByRole('radio', { name: '下午' }));
        expect(onValueChange).toHaveBeenCalledWith({ hour: 12, minute: 30, second: 5 });
        await enterTime(screen.getByRole('textbox', { name: '小时' }), '1');
        expect(onValueChange).toHaveBeenCalledWith({ hour: 13, minute: 30, second: 5 });
        await fireEvent.keyDown(screen.getByRole('radio', { name: '下午' }), { key: 'ArrowLeft' });
        expect(onValueChange).toHaveBeenCalledWith({ hour: 1, minute: 30, second: 5 });
        expect(document.activeElement).toBe(screen.getByRole('radio', { name: '上午' }));
    });
    it('selects both dial rings, advances to minutes and retains the draft across modes', async () => {
        const onValueChange = mock.fn();
        await render(<Example onValueChange={onValueChange} />);
        expect(screen.getByRole('button', { name: '0 小时' }).getAttribute('aria-pressed')).toBe('true');
        expect(screen.getByRole('button', { name: '12 小时' })).toBeTruthy();
        await fireEvent.click(screen.getByRole('button', { name: '23 小时' }));
        expect(onValueChange).toHaveBeenCalledWith({ hour: 23, minute: 30, second: 5 });
        expect(screen.getByRole('group', { name: '分钟表盘' })).toBeTruthy();
        expect(document.activeElement?.getAttribute('aria-label')).toBe('选择分钟，当前 30');
        await fireEvent.click(screen.getByRole('button', { name: '55 分钟' }));
        await fireEvent.click(screen.getByRole('button', { name: '切换到键盘输入' }));
        expect(document.activeElement).toBe(screen.getByRole('textbox', { name: '分钟' }));
        expect((screen.getByRole('textbox', { name: '小时' }) as HTMLInputElement).value).toBe('23');
        expect((screen.getByRole('textbox', { name: '分钟' }) as HTMLInputElement).value).toBe('55');
    });
    it('supports dial arrow keys including 59 to 00 wraparound', async () => {
        const onValueChange = mock.fn();
        await render(<TimePickerPanel defaultMode="dial" value={{ hour: 12, minute: 59, second: 0 }} onValueChange={onValueChange} />);
        await fireEvent.click(screen.getByRole('button', { name: '选择分钟，当前 59' }));
        await fireEvent.keyDown(screen.getByRole('button', { name: '55 分钟' }), { key: 'ArrowRight' });
        expect(onValueChange).toHaveBeenCalledWith({ hour: 12, minute: 0, second: 0 });
        expect(document.activeElement).toBe(screen.getByRole('button', { name: '0 分钟' }));
    });
    it('keeps glyph activation on the labeled hour button and advances once', async () => {
        const onValueChange = mock.fn();
        await render(<Example onValueChange={onValueChange} />);
        const button = screen.getByRole('button', { name: '18 小时' });
        const label = button.querySelector('[data-clock-label]');
        if (!label) throw new Error('Missing hour glyph');
        await fireEvent.click(label, { detail: 0 });
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith({ hour: 18, minute: 30, second: 5 });
        expect(screen.getByRole('group', { name: '分钟表盘' })).toBeTruthy();
        expect(document.activeElement?.getAttribute('aria-label')).toBe('选择分钟，当前 30');
    });
    it('keeps keyboard focus on the selected dial number so activation cannot undo arrow changes', async () => {
        const onValueChange = mock.fn();
        await render(<Example onValueChange={onValueChange} />);
        const zero = screen.getByRole('button', { name: '0 小时' });
        flushSync(() => zero.focus());
        await fireEvent.keyDown(zero, { key: 'ArrowLeft' });
        const selected = screen.getByRole('button', { name: '23 小时' });
        expect(document.activeElement).toBe(selected);
        await fireEvent.click(selected);
        expect(screen.getByRole('button', { name: '选择小时，当前 23' })).toBeTruthy();
        expect(screen.getByRole('group', { name: '分钟表盘' })).toBeTruthy();
    });
    it('clears stale errors when the owner replaces the value or removes the seconds field', async () => {
        const validity: boolean[] = [];
        const onValidityChange = mock.fn((valid: boolean) => { validity.push(valid); });
        const view = await renderComponent(TimePickerPanel, { defaultMode: "input", value: { hour: 9, minute: 30, second: 5 }, onValidityChange, showSeconds: true });
        await enterTime(screen.getByRole('textbox', { name: '小时' }), '24');
        await view.updateProps({ defaultMode: "input", value: { hour: 10, minute: 30, second: 5 }, onValidityChange, showSeconds: true });
        expect(validity.at(-1)).toBe(true);
        await enterTime(screen.getByRole('textbox', { name: '秒' }), '99');
        expect(validity.at(-1)).toBe(false);
        await view.updateProps({ defaultMode: "input", value: { hour: 10, minute: 30, second: 5 }, onValidityChange });
        expect(validity.at(-1)).toBe(true);
        expect(screen.getByRole('button', { name: '切换到表盘选择' }).hasAttribute('disabled')).toBe(false);
        await view.updateProps({ defaultMode: "input", value: { hour: 10, minute: 30, second: 5 }, onValidityChange, showSeconds: true });
        expect(validity.at(-1)).toBe(true);
        expect(screen.getByRole('textbox', { name: '秒' }).getAttribute('aria-invalid')).toBeNull();
    });
    it('restores focus on viewport fallback and retains unfinished input when the viewport grows', async () => {
        const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
        let listener: (() => void) | undefined;
        const media = { matches: false, addEventListener(_name: string, callback: () => void) { listener = callback; }, removeEventListener() {} };
        Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => media });
        try {
            await render(<Example />);
            flushSync(() => screen.getByRole('button', { name: '选择小时，当前 00' }).focus());
            flushSync(() => { media.matches = true; listener?.(); });
            const hour = screen.getByRole('textbox', { name: '小时' });
            expect(document.activeElement).toBe(hour);
            await enterTime(hour, '');
            flushSync(() => { media.matches = false; listener?.(); });
            expect(screen.getByRole('textbox', { name: '小时' })).toBe(hour);
            expect(hour.getAttribute('aria-invalid')).toBe('true');
            await enterTime(hour, '10');
            await fireEvent.click(screen.getByRole('button', { name: '切换到表盘选择' }));
            expect(document.activeElement).toBe(screen.getByRole('button', { name: '选择小时，当前 10' }));
        } finally {
            if (original) Object.defineProperty(window, 'matchMedia', original);
            else Reflect.deleteProperty(window, 'matchMedia');
        }
    });
    it('rejects invalid text without silently confirming the previous number', async () => {
        const onValueChange = mock.fn();
        const validity: boolean[] = [];
        const onValidityChange = mock.fn((valid: boolean) => { validity.push(valid); });
        await render(<Example defaultMode="input" onValueChange={onValueChange} onValidityChange={onValidityChange} />);
        await enterTime(screen.getByRole('textbox', { name: '小时' }), '-1');
        expect(onValueChange).not.toHaveBeenCalled();
        expect(onValidityChange).toHaveBeenCalledWith(false);
        expect(screen.getByRole('textbox', { name: '小时' }).getAttribute('aria-invalid')).toBe('true');
        await enterTime(screen.getByRole('textbox', { name: '小时' }), '23');
        expect(onValidityChange).toHaveBeenCalledWith(true);
    });
    it('falls back to input in a short viewport without shrinking the dial', async () => {
        const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
        Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) });
        try {
            await render(<Example defaultMode="dial" />);
            expect(screen.queryByRole('group', { name: '小时表盘' })).toBeNull();
            expect(screen.getByRole('textbox', { name: '小时' })).toBeTruthy();
            expect(screen.queryByRole('button', { name: '切换到表盘选择' })).toBeNull();
        } finally {
            if (original) Object.defineProperty(window, 'matchMedia', original);
            else Reflect.deleteProperty(window, 'matchMedia');
        }
    });
    const renderHourDial = async () => {
        const onValueChange = mock.fn();
        await render(<Example defaultMode="dial" onValueChange={onValueChange} />);
        const dial = screen.getByRole('group', { name: '小时表盘' });
        Object.defineProperty(dial, 'getBoundingClientRect', { value: () => ({ left: 0, top: 0, width: 256, height: 256 }) });
        Object.defineProperty(dial, 'setPointerCapture', { value: () => {} });
        Object.defineProperty(dial, 'releasePointerCapture', { value: () => {} });
        const pointer = (type: string, pointerId: number, clientX: number, clientY = 128) => {
            const event = new PointerEvent(type, { bubbles: true, clientX, clientY, button: 0, pointerId });
            flushSync(() => dial.dispatchEvent(event));
        };
        return { pointer, onValueChange };
    };
    for (const interruption of ['pointercancel', 'lostpointercapture']) {
        it(`keeps the hour gesture when a second pointer sends ${interruption}`, async () => {
            const { pointer, onValueChange } = await renderHourDial();
            pointer('pointerdown', 1, 24);
            pointer('pointerdown', 2, 128);
            pointer(interruption, 2, 128);
            pointer('pointerup', 1, 196);
            expect(onValueChange).toHaveBeenLastCalledWith({ hour: 15, minute: 30, second: 5 });
            expect(screen.getByRole('group', { name: '分钟表盘' })).toBeTruthy();
        });
    }
    it('maps pointer positions to the inner 24-hour ring after losing capture', async () => {
        const { pointer, onValueChange } = await renderHourDial();
        pointer('pointerdown', 2, 128, 24);
        pointer('lostpointercapture', 2, 128, 24);
        pointer('pointerdown', 1, 196);
        pointer('pointerup', 1, 196);
        expect(onValueChange).toHaveBeenCalledWith({ hour: 15, minute: 30, second: 5 });
        expect(screen.getByRole('group', { name: '分钟表盘' })).toBeTruthy();
    });
});
