import { flushSync } from '@crab-dev/aot-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen, waitFor } from '@crab-dev/wake/test/dom';

import type { OKLCHValue } from '../types.js';
let ColorPicker: (typeof import('../colorPicker/colorPicker.js'))['default'];
beforeAll(async () => {
    const colorPickerModule = await mock.import<typeof import('../colorPicker/colorPicker.js')>('../colorPicker/colorPicker.js');
    ColorPicker = colorPickerModule.default;
});
/**
 * 本文件刻意不 mock @crab-dev/rc-dropdown-container / @crab-dev/rc-select —— 要验证的
 * 正是"RcSelect 用在 rc-color-picker 面板内"这一真实嵌套场景:两者各自的浮层因独立
 * FloatingPortal 而在 DOM 上是兄弟节点,曾导致点击 RcSelect 自身下拉选项时,外层
 * ColorPicker 的 outside-click 判定误以为"点击到了外部"而把整个弹层关闭。
 * 根因与修复见 @crab-dev/rc-dropdown-container(FloatingTree 化的 useDismiss)。
 * colorPicker.test.tsx 为隔离而 mock 掉了 rc-dropdown-container,无法覆盖这一场景。
 * 保留真实浮层的事件与 CSS 退场生命周期，
 * 下方"关闭"断言用 waitFor 等待浮层状态更新。
 */
// jsdom 未内置 ResizeObserver;真实 useFloating(autoUpdate)与 RcSelect 的宽度测量都依赖它。
(globalThis as typeof globalThis & {
    ResizeObserver?: unknown;
}).ResizeObserver ??= class {
    observe() { }
    unobserve() { }
    disconnect() { }
};
// matchMedia 是浮层依赖的浏览器能力。
(globalThis as typeof globalThis & {
    matchMedia?: (query: string) => MediaQueryList;
}).matchMedia ??=
    ((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener() { },
        removeListener() { },
        addEventListener() { },
        removeEventListener() { },
        dispatchEvent: () => false,
        // wake-lint-disable-next-line ts/no-explicit-any -- Existing test mock boundary.
    })) as any;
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
const defaultValue: OKLCHValue = { lightness: 0.5, chroma: 0.15, hue: 180 };
const pointerDownOn = async (el: HTMLElement) => {
    flushSync(() => {
        el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    });
};
const settleFloatingUpdates = async () => {
    await new Promise<void>((resolve) => globalThis.setTimeout(resolve, 20));
};
describe('ColorPicker + RcSelect nesting (real rc-dropdown-container / rc-select)', () => {
    it('owns initial visibility and emits the shared open change details', async () => {
        const changed = mock.fn();
        await render(<ColorPicker defaultOpen defaultValue={defaultValue} onOpenChange={changed} />);
        expect(screen.getByRole('dialog', { name: '颜色选择' })).toBeTruthy();
        await fireEvent.click(screen.getByRole('button', { name: '取消' }));
        expect(changed).toHaveBeenCalledWith(false, expect.objectContaining({ reason: 'trigger' }));
        await waitFor(() => { expect(screen.queryByRole('dialog', { name: '颜色选择' })).toBeNull(); });
        await settleFloatingUpdates();
    });

    it('keeps the picker open and applies the change when picking an option in the nested format select', async () => {
        const onValueChange = mock.fn<(v: OKLCHValue) => void>();
        await render(<ColorPicker value={defaultValue} onValueChange={onValueChange}/>);
        await fireEvent.click(screen.getByRole('button', { name: '选择颜色' }));
        expect(screen.getByRole('dialog', { name: '颜色选择' })).toBeTruthy();
        await fireEvent.click(screen.getByRole('combobox', { name: '颜色格式' }));
        const rgbOption = screen.getByRole('option', { name: 'RGB' });
        // 曾经的 bug:选项自身浮层的 pointerdown 会被外层 ColorPicker 误判为"点击外部"
        // 而立即关闭整个弹层,选项的 click(实际选中逻辑)根本来不及触发。
        await pointerDownOn(rgbOption);
        expect(screen.getByRole('dialog', { name: '颜色选择' })).toBeTruthy();
        await fireEvent.click(rgbOption);
        expect(screen.getByRole('dialog', { name: '颜色选择' })).toBeTruthy();
        const colorInput = screen.getByLabelText('颜色值') as HTMLInputElement;
        expect(colorInput.value.toLowerCase()).toMatch(/^rgb/);
        await settleFloatingUpdates();
    });
    it('still closes the picker on a genuine outside pointerdown', async () => {
        await render(<ColorPicker value={defaultValue}/>);
        await fireEvent.click(screen.getByRole('button', { name: '选择颜色' }));
        expect(screen.getByRole('dialog', { name: '颜色选择' })).toBeTruthy();
        await pointerDownOn(document.body);
        // 真实 CSS 退场生命周期：弹层需等过渡结束才从 DOM 移除。
        await waitFor(() => {
            expect(screen.queryByRole('dialog', { name: '颜色选择' })).toBeNull();
        });
        await settleFloatingUpdates();
    });
});

describe('picker sessions', () => {
    it('does not mount an editable dialog when initially disabled', async () => {
        await render(<ColorPicker disabled defaultOpen />);
        expect(screen.queryByRole('dialog')).toBeNull();
    });
    it('discards drafts replaced by external values and closes when disabled', async () => {
        const changed = mock.fn();
        const props = { value: defaultValue, defaultOpen: true, onValueChange: changed };
        const view = await renderComponent(ColorPicker, props);
        await fireEvent.keyDown(screen.getByRole('slider', { name: '亮度' }), { key: 'ArrowRight' });
        const next = { ...defaultValue, hue: 23 };
        await view.updateProps({ ...props, value: next });
        expect(screen.getByRole('slider', { name: '色相' }).getAttribute('aria-valuenow')).toBe('23');
        await fireEvent.click(screen.getByRole('button', { name: '确定' }));
        expect(changed).toHaveBeenCalledWith(next, expect.objectContaining({ reason: 'confirm' }));
        await fireEvent.click(screen.getByRole('button', { name: '选择颜色' }));
        await view.updateProps({ ...props, disabled: true });
        await waitFor(() => { expect(screen.queryByRole('dialog')).toBeNull(); });
    });
    it('previews without committing and discards the preview on cancel', async () => {
        const preview = mock.fn();
        const changed = mock.fn();
        await render(<ColorPicker defaultOpen defaultValue={defaultValue} onPreviewChange={preview} onValueChange={changed}/>);
        await fireEvent.keyDown(screen.getByRole('slider', { name: '亮度' }), { key: 'ArrowRight' });
        expect(preview.calls.calls[0][0].lightness).toBeCloseTo(0.51);
        await fireEvent.click(screen.getByRole('button', { name: '取消' }));
        expect(preview.calls.calls.at(-1)?.[0]).toEqual(defaultValue);
        expect(changed).not.toHaveBeenCalled();
    });
});

it('keeps a controlled format and commits clear separately from reset', async () => {
    const format = mock.fn();
    const changed = mock.fn();
    const empty = { lightness: 0, chroma: 0, hue: 0, alpha: 0 };
    await render(<ColorPicker defaultOpen format="hex" onFormatChange={format} defaultValue={defaultValue}
        clearValue={empty} allowReset onValueChange={changed} />);
    await fireEvent.click(screen.getByRole('combobox'));
    await fireEvent.click(screen.getByRole('option', { name: 'RGB' }));
    expect(format).toHaveBeenCalledWith('rgb');
    expect((screen.getByRole('textbox') as HTMLInputElement).value.startsWith('#')).toBe(true);
    await fireEvent.click(screen.getByRole('button', { name: '重置' }));
    expect(changed).not.toHaveBeenCalled();
    await fireEvent.click(screen.getByRole('button', { name: '清空' }));
    expect(changed).toHaveBeenCalledWith(empty, expect.objectContaining({ reason: 'clear' }));
});

it('remembers only confirmed colors, deduplicates entries and restores the original', async () => {
    const preset = { lightness: 0.8, chroma: 0.1, hue: 130, name: 'Lime' };
    await render(<ColorPicker defaultValue={defaultValue} presets={[preset]} triggerMode="dropdown" recentLimit={2}/>);
    const trigger = screen.getByRole('button', { name: '选择颜色' });
    const initial = trigger.textContent;
    await fireEvent.click(trigger);
    await fireEvent.click(screen.getByRole('button', { name: /Lime/ }));
    await fireEvent.click(screen.getByRole('button', { name: /恢复原色/ }));
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(initial);
    await fireEvent.click(screen.getByRole('button', { name: '取消' }));
    await fireEvent.click(trigger);
    expect(screen.queryByRole('group', { name: '最近使用' })).toBeNull();
    await fireEvent.click(screen.getByRole('button', { name: /Lime/ }));
    await fireEvent.click(screen.getByRole('button', { name: '确定' }));
    expect(trigger.textContent).not.toBe(initial);
    await fireEvent.click(trigger);
    await fireEvent.click(screen.getByRole('button', { name: '确定' }));
    await fireEvent.click(trigger);
    const recent = screen.getByRole('group', { name: '最近使用' });
    expect(recent.querySelectorAll('button')).toHaveLength(1);
    expect(recent.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');
});
