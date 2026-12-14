import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent } from "@crab-dev/wake/test/dom";

import Segmented from '../segmented.js';
import type { SegmentedProps } from '../types.js';

const OPTIONS = [
    { label: '日', value: 'day' },
    { label: '周', value: 'week' },
    { label: '月', value: 'month' },
];
const renderSegmented = async (props: Partial<SegmentedProps> = {}) => {
    const { value, defaultValue, onValueChange = () => {}, ...restProps } = props;
    const stateProps = value === undefined ? { defaultValue, onValueChange } : { value, onValueChange };
    const renderResult = await render(<Segmented options={OPTIONS} {...restProps} {...stateProps}/>);
    const inputs = Array.from(renderResult.container.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    return { ...renderResult, inputs };
};
describe('Segmented', () => {
    it('renders one radio per option', async () => {
        const { inputs } = await renderSegmented();
        expect(inputs).toHaveLength(3);
    });
    it('exposes a radiogroup role', async () => {
        const { container } = await renderSegmented();
        expect(container.querySelector('[role="radiogroup"]')).toBeTruthy();
    });
    it('supports primitive option shorthand', async () => {
        const { container } = await render(<Segmented options={['a', 'b', 1]}/>);
        const inputs = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
        expect(inputs.map((input) => input.value)).toEqual(['a', 'b', '1']);
        expect(container.textContent).toContain('a');
        expect(inputs[0].checked).toBe(true);
    });
    it('selects the first enabled option by default', async () => {
        const { inputs } = await renderSegmented();
        expect(inputs[0].checked).toBe(true);
        expect(inputs[1].checked).toBe(false);
    });
    it('skips leading disabled options when picking the default', async () => {
        const { inputs } = await renderSegmented({
            options: [
                { label: '日', value: 'day', disabled: true },
                { label: '周', value: 'week' },
            ],
        });
        expect(inputs[0].checked).toBe(false);
        expect(inputs[1].checked).toBe(true);
    });
    it('honours defaultValue (uncontrolled)', async () => {
        const { inputs } = await renderSegmented({ defaultValue: 'month' });
        expect(inputs[2].checked).toBe(true);
    });
    it('reflects a controlled value', async () => {
        const { inputs } = await renderSegmented({ value: 'week', onValueChange: () => { } });
        expect(inputs[1].checked).toBe(true);
    });
    it('calls onValueChange with the option value on selection', async () => {
        const onValueChange = mock.fn();
        const { inputs } = await renderSegmented({ onValueChange });
        await fireEvent.click(inputs[2]);
        expect(onValueChange).toHaveBeenCalledWith('month', expect.objectContaining({ reason: expect.any(String) }));
    });
    it('updates selection in uncontrolled mode', async () => {
        const { inputs } = await renderSegmented();
        await fireEvent.click(inputs[1]);
        expect(inputs[1].checked).toBe(true);
        expect(inputs[0].checked).toBe(false);
    });
    it('does not switch a controlled value without a matching prop update', async () => {
        const onValueChange = mock.fn();
        const { inputs } = await renderSegmented({ value: 'day', onValueChange });
        await fireEvent.click(inputs[2]);
        expect(onValueChange).toHaveBeenCalledWith('month', expect.objectContaining({ reason: expect.any(String) }));
        expect(inputs[0].checked).toBe(true);
        expect(inputs[2].checked).toBe(false);
    });
    it('disables every radio when the control is disabled', async () => {
        const { inputs } = await renderSegmented({ disabled: true });
        inputs.forEach((input) => expect(input.disabled).toBe(true));
    });
    it('marks the root with data-disabled and aria-disabled when disabled', async () => {
        const { container } = await renderSegmented({ disabled: true });
        const root = container.querySelector('[role="radiogroup"]');
        expect(root?.hasAttribute('data-disabled')).toBe(true);
        expect(root?.getAttribute('aria-disabled')).toBe('true');
    });
    it('disables only the option flagged as disabled', async () => {
        const { inputs } = await renderSegmented({
            options: [
                { label: '日', value: 'day' },
                { label: '周', value: 'week', disabled: true },
            ],
        });
        expect(inputs[0].disabled).toBe(false);
        expect(inputs[1].disabled).toBe(true);
    });
    it('does not fire onValueChange when a disabled option is clicked', async () => {
        const onValueChange = mock.fn();
        const { inputs } = await renderSegmented({
            onValueChange,
            options: [
                { label: '日', value: 'day' },
                { label: '周', value: 'week', disabled: true },
            ],
        });
        await fireEvent.click(inputs[1]);
        expect(onValueChange).not.toHaveBeenCalled();
    });
    it('groups all radios under the same name', async () => {
        const { inputs } = await renderSegmented();
        const names = new Set(inputs.map((input) => input.name));
        expect(names.size).toBe(1);
        expect([...names][0].length).toBeGreaterThan(0);
    });
    it('honours a custom name prop', async () => {
        const { inputs } = await renderSegmented({ name: 'view' });
        inputs.forEach((input) => expect(input.name).toBe('view'));
    });
    it('renders every size variant', async () => {
        const sizes: NonNullable<SegmentedProps['size']>[] = ['large', 'medium', 'small'];
        for (const size of sizes) {
            const { container, unmount } = await renderSegmented({ size });
            expect(container.querySelector('[role="radiogroup"]')?.className.length)
                .toBeGreaterThan(0);
            await unmount();
        }
    });
    it('keeps selection feedback and the original icon available to each theme', async () => {
        const { container, inputs } = await renderSegmented({
            defaultValue: 'grid',
            options: [
                { label: '列表', value: 'list', icon: <svg data-testid="icon"/> },
                { label: '网格', value: 'grid' },
            ],
        });
        expect(container.querySelector('[data-testid="icon"]')).toBeTruthy();
        await fireEvent.click(inputs[0]);
        expect(inputs[0].checked).toBe(true);
        expect(inputs[0].closest('label')?.querySelector('[data-option-icon] [data-testid="icon"]')).toBeTruthy();
        expect(inputs[0].closest('label')?.querySelector('[data-selection-indicator] svg path')).toBeTruthy();
        expect(inputs[0].closest('label')?.querySelector('[data-option-icon]')?.getAttribute('aria-hidden')).toBe('true');
    });
    it('applies the aria-label of an icon-only option', async () => {
        const { container } = await renderSegmented({
            options: [{ label: '', value: 'grid', 'aria-label': '网格视图' }],
        });
        expect(container.querySelector('input[aria-label="网格视图"]')).toBeTruthy();
    });
    it('retains input, check and icon nodes when a selection reverses', async () => {
        const { container, inputs } = await renderSegmented({
            options: [{ value: 'day', label: '日', icon: <svg /> }, { value: 'week', label: '周' }],
        });
        const label = inputs[0].closest('label')!;
        const check = label.querySelector('[data-segment-graphic="check"]');
        const icon = label.querySelector('[data-segment-graphic="option"]');
        const copy = label.querySelector('[data-option-icon]');
        await fireEvent.click(inputs[1]);
        expect(check?.getAttribute('data-visible')).toBe('false');
        expect(icon?.getAttribute('data-visible')).toBe('true');
        await fireEvent.click(inputs[0]);
        expect(check?.getAttribute('data-visible')).toBe('true');
        expect(icon?.getAttribute('data-visible')).toBe('true');
        expect(label.querySelector('[data-segment-graphic="check"]')).toBe(check);
        expect(label.querySelector('[data-segment-graphic="option"]')).toBe(icon);
        expect(label.querySelector('[data-option-icon]')).toBe(copy);
        expect(container.querySelector('input')).toBe(inputs[0]);
    });
    it('updates selected, disabled and label without replacing a focused option', async () => {
        const view = await renderComponent(Segmented, { options: OPTIONS, value: 'day' });
        const input = view.container.querySelectorAll('input')[1];
        input.focus();
        const options = [{ ...OPTIONS[0], disabled: true }, { ...OPTIONS[1], label: 'Week' }];
        await view.updateProps({ options, value: 'week' });
        expect(view.container.querySelectorAll('input')[1]).toBe(input);
        expect(document.activeElement).toBe(input);
        expect(input.checked).toBe(true);
        expect(input.closest('label')?.textContent).toContain('Week');
        expect(view.container.querySelector('input')?.disabled).toBe(true);
    });
    it('forwards className to the root', async () => {
        const { container } = await renderSegmented({ className: 'custom-seg' });
        const root = container.querySelector('[role="radiogroup"]');
        expect(root?.className).toContain('custom-seg');
    });
    it('forwards a ref to the root element', async () => {
        const ref = ({ current: null as HTMLDivElement | null });
        await render(<Segmented options={OPTIONS} ref={ref}/>);
        expect(ref.current).toBeInstanceOf(HTMLElement);
        expect(ref.current?.getAttribute('role')).toBe('radiogroup');
    });
    it('selects an enabled segment with Enter without repeating the current selection', async () => {
        const onValueChange = mock.fn();
        const { inputs } = await renderSegmented({ onValueChange });
        await fireEvent.keyDown(inputs[1], { key: 'Enter' });
        expect(inputs[1].checked).toBe(true);
        expect(onValueChange).toHaveBeenCalledWith('week', expect.objectContaining({ reason: expect.any(String) }));
        await fireEvent.keyDown(inputs[1], { key: 'Enter' });
        expect(onValueChange).toHaveBeenCalledTimes(1);
    });
    it('keeps an icon-only option recognizable after selection', async () => {
        const { container } = await renderSegmented({
            options: [{ value: 'grid', label: '', icon: <svg data-testid="grid-icon" />, 'aria-label': '网格视图' }],
        });
        expect(container.querySelector('[data-testid="grid-icon"]')).toBeTruthy();
        expect(container.querySelector('label svg path')).toBeTruthy();
    });
    it('runs the ref cleanup on unmount', async () => {
        const cleanup = mock.fn();
        const ref = () => cleanup;
        const { unmount } = await render(<Segmented options={OPTIONS} ref={ref} />);
        expect(cleanup).not.toHaveBeenCalled();
        await unmount();
        expect(cleanup).toHaveBeenCalledTimes(1);
    });
});
