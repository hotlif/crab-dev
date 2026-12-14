import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, userEvent } from "@crab-dev/wake/test/dom";
import Checkbox from '../checkbox.js';
import CheckboxGroup from '../checkbox-group.js';
import type { CheckboxProps } from '../types.js';
import { renderComponent } from "@crab-dev/wake/test/dom";

const renderCheckbox = async (props: Partial<CheckboxProps> = {}) => {
    const { checked, defaultChecked, onCheckedChange = () => {}, ...restProps } = props;
    const stateProps = checked === undefined ? { defaultChecked, onCheckedChange } : { checked, onCheckedChange };
    const renderResult = await renderComponent(Checkbox, { ...restProps, ...stateProps, children: 'Checkbox Text' });
    const input = renderResult.container.querySelector('input[type="checkbox"]') as HTMLInputElement;
    return {
        ...renderResult,
        input,
    };
};
const clickCheckbox = async (input: HTMLInputElement) => {
    await fireEvent.click(input);
};
describe('Checkbox', () => {
    it('retains the native mixed state when the owner declines a toggle', async () => {
        const { input } = await renderCheckbox({ checked: false, indeterminate: true });
        await clickCheckbox(input);
        expect(input.indeterminate).toBe(true);
        expect(input.checked).toBe(false);
    });
    it('separates native events from checked details and does not notify on external updates', async () => {
        const onCheckedChange = mock.fn();
        const nativeValues: boolean[] = [];
        const view = await renderComponent(Checkbox, { checked: false, onCheckedChange, onChange: event => nativeValues.push(event.currentTarget.checked), children: "Choice" });
        const input = view.container.querySelector('input')!;
        await fireEvent.click(input);
        expect(nativeValues).toEqual([true]);
        expect(onCheckedChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: 'toggle', event: expect.anything() }));
        expect(input.checked).toBe(false);
        onCheckedChange.clear();
        await view.updateProps({ checked: true, onCheckedChange, children: "Choice" });
        expect(input.checked).toBe(true);
        expect(onCheckedChange).not.toHaveBeenCalled();
    });
    it('renders correctly', async () => {
        const { container } = await render(<Checkbox>Test</Checkbox>);
        expect(container.querySelector('label')).toBeTruthy();
        expect(container.querySelector('input[type="checkbox"]')).toBeTruthy();
        expect(container.textContent).toContain('Test');
    });
    it('renders with only aria-label and no children', async () => {
        const { container } = await render(<Checkbox aria-label="checkbox only"/>);
        const input = container.querySelector('input[type="checkbox"]');
        expect(input).toBeTruthy();
    });
    it('handles controlled checked state', async () => {
        const { input, updateProps } = await renderCheckbox({ checked: false });
        expect(input.checked).toBe(false);
        await updateProps({ checked: true, children: 'Checkbox Text' });
        expect(input.checked).toBe(true);
    });
    it('handles uncontrolled defaultChecked', async () => {
        const { input } = await renderCheckbox({ defaultChecked: true });
        expect(input.checked).toBe(true);
    });
    it('calls onCheckedChange when clicked', async () => {
        const onCheckedChange = mock.fn();
        const { input } = await renderCheckbox({ onCheckedChange });
        await clickCheckbox(input);
        expect(onCheckedChange).toHaveBeenCalledTimes(1);
        expect(onCheckedChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: 'toggle' }));
    });
    it('sets disabled attribute on the input', async () => {
        const { input } = await renderCheckbox({ disabled: true });
        expect(input.disabled).toBe(true);
    });
    it('sets data-disabled on the label when disabled', async () => {
        const { container } = await render(<Checkbox disabled>Disabled</Checkbox>);
        const label = container.querySelector('label');
        expect(label?.hasAttribute('data-disabled')).toBe(true);
    });
    it('does not toggle a disabled control when its label is clicked', async () => {
        const onCheckedChange = mock.fn();
        const { container, input } = await renderCheckbox({ disabled: true, defaultChecked: true, onCheckedChange });
        const user = userEvent.setup();
        await user.click(container.querySelector('label') as HTMLLabelElement);
        expect(input.checked).toBe(true);
        expect(onCheckedChange).not.toHaveBeenCalled();
    });
    it('forwards className to the wrapper label', async () => {
        const { container } = await render(<Checkbox className="extra-class">Test</Checkbox>);
        const label = container.querySelector('label');
        expect(label?.className).toContain('extra-class');
    });
    it('sets indeterminate state on the input element', async () => {
        const { input } = await renderCheckbox({ indeterminate: true });
        expect(input.indeterminate).toBe(true);
    });
    it('keeps selected decoration out of the accessibility tree', async () => {
        const { container } = await render(<Checkbox checked={true}>Checked</Checkbox>);
        expect(container.querySelector('input')?.getAttribute('aria-checked')).toBe('true');
        expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
        expect(container.querySelector('svg')?.getAttribute('focusable')).toBe('false');
    });
    it('gives mixed state precedence and clears it when the controlled state changes', async () => {
        const { container, input, updateProps } = await renderCheckbox({ checked: true, indeterminate: true });
        expect(input.indeterminate).toBe(true);
        expect(input.getAttribute('aria-checked')).toBe('mixed');
        expect(container.querySelector('label')?.getAttribute('data-state')).toBe('indeterminate');
        await updateProps({ checked: true, indeterminate: false, children: 'Checkbox Text' });
        expect(input.indeterminate).toBe(false);
        expect(input.getAttribute('aria-checked')).toBe('true');
        expect(container.querySelector('label')?.getAttribute('data-state')).toBe('checked');
        await updateProps({ checked: false, children: 'Checkbox Text' });
        expect(input.getAttribute('aria-checked')).toBe('false');
        expect(container.querySelector('label')?.getAttribute('data-state')).toBe('unchecked');
    });
    it('forwards the invalid state and its associated explanation to the native input', async () => {
        const { input } = await renderCheckbox({ 'aria-invalid': true, 'aria-describedby': 'consent-error' });
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(input.getAttribute('aria-describedby')).toBe('consent-error');
    });
});
describe('CheckboxGroup', () => {
    it('keeps explicitly enabled options disabled while the group is unavailable', async () => {
        const { container } = await render(<CheckboxGroup disabled><Checkbox value="item" disabled={false}>Option</Checkbox></CheckboxGroup>);
        expect(container.querySelector('input')!.disabled).toBe(true);
    });
    it('keeps a controlled group selection until the owner accepts a toggle', async () => {
        const child = <Checkbox value="a">A</Checkbox>;
        const view = await renderComponent(CheckboxGroup, { value: [], children: child });
        const input = view.container.querySelector('input')!;
        await fireEvent.click(input);
        expect(input.checked).toBe(false);
        await view.updateProps({ value: ['a'], children: child });
        expect(view.container.querySelector('input')).toBe(input);
        expect(input.checked).toBe(true);
    });
    it('renders children', async () => {
        const { container } = await render(<CheckboxGroup>
            <Checkbox value="a">A</Checkbox>
            <Checkbox value="b">B</Checkbox>
        </CheckboxGroup>);
        expect(container.querySelectorAll('input[type="checkbox"]').length).toBe(2);
    });
    it('controls checked state via value prop', async () => {
        const { container } = await render(<CheckboxGroup value={['a']}>
            <Checkbox value="a">A</Checkbox>
            <Checkbox value="b">B</Checkbox>
        </CheckboxGroup>);
        const inputs = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
        expect(inputs[0].checked).toBe(true);
        expect(inputs[1].checked).toBe(false);
    });
    it('calls onCheckedChange when a checkbox is toggled', async () => {
        const onCheckedChange = mock.fn();
        const { container } = await render(<CheckboxGroup value={['a']} onValueChange={onCheckedChange}>
            <Checkbox value="a">A</Checkbox>
            <Checkbox value="b">B</Checkbox>
        </CheckboxGroup>);
        const inputs = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
        await fireEvent.click(inputs[1]);
        expect(onCheckedChange).toHaveBeenCalledWith(['a', 'b'], expect.objectContaining({ reason: expect.any(String) }));
    });
    it('removes value from selection when unchecking', async () => {
        const onCheckedChange = mock.fn();
        const { container } = await render(<CheckboxGroup value={['a', 'b']} onValueChange={onCheckedChange}>
            <Checkbox value="a">A</Checkbox>
            <Checkbox value="b">B</Checkbox>
        </CheckboxGroup>);
        const inputs = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
        await fireEvent.click(inputs[0]);
        expect(onCheckedChange).toHaveBeenCalledWith(['b'], expect.objectContaining({ reason: expect.any(String) }));
    });
    it('disables all checkboxes when group is disabled', async () => {
        const { container } = await render(<CheckboxGroup disabled>
            <Checkbox value="a">A</Checkbox>
            <Checkbox value="b">B</Checkbox>
        </CheckboxGroup>);
        const inputs = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
        expect(inputs[0].disabled).toBe(true);
        expect(inputs[1].disabled).toBe(true);
    });
    it('supports defaultValue for uncontrolled mode', async () => {
        const { container } = await render(<CheckboxGroup defaultValue={['b']}>
            <Checkbox value="a">A</Checkbox>
            <Checkbox value="b">B</Checkbox>
        </CheckboxGroup>);
        const inputs = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
        expect(inputs[0].checked).toBe(false);
        expect(inputs[1].checked).toBe(true);
    });
    it('forwards className to the group wrapper', async () => {
        const { container } = await render(<CheckboxGroup className="group-class">
            <Checkbox value="a">A</Checkbox>
        </CheckboxGroup>);
        const div = container.querySelector('[role="group"]');
        expect(div?.className).toContain('group-class');
    });
    it('has role="group" on the container', async () => {
        const { container } = await render(<CheckboxGroup>
            <Checkbox value="a">A</Checkbox>
        </CheckboxGroup>);
        expect(container.querySelector('[role="group"]')).toBeTruthy();
    });
});
