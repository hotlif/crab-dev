import { bind, flushSync } from "@crab-dev/aot-dom";
import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from '@crab-dev/wake/test/dom';
import Checkbox, { CheckboxGroup } from '@crab-dev/rc-checkbox';
import useForm from '../hooks/useForm.js';
import { FormValidationError, type FormInstance } from '../types.js';

import Form from '../form.js';
import Item from '../item.js';

describe('Form required value collections', () => {
    it('rejects an empty CheckboxGroup, accepts a checked option, then rejects its reset empty value', async () => {
        type Values = { skills: Array<string | number> };
        let api: FormInstance<Values> | undefined;
        const changed = mock.fn();
        function Example() {
            const [form] = useForm<Values>();
            api = form;
            return <Form form={form} defaultValue={{ skills: [] }}>
                <Item name="skills" label="技能" labelPlacement="external" labelTarget="group" required>
                    <CheckboxGroup onValueChange={changed}><Checkbox value="dom">DOM</Checkbox></CheckboxGroup>
                </Item>
            </Form>;
        }
        await render(<Example />);
        // Wake's role-name query includes text in aria-hidden descendants.
        const group = screen.getByRole('group');
        const captionId = group.getAttribute('aria-labelledby');
        if (!captionId) throw new Error('Missing group caption relationship');
        const caption = document.getElementById(captionId);
        expect(caption?.querySelector('span:not([aria-hidden])')?.textContent).toBe('技能');
        expect(caption?.querySelector('[aria-hidden="true"]')?.textContent).toBe('*');
        const checkbox = screen.getByRole('checkbox', { name: 'DOM' }) as HTMLInputElement;
        let initialError: unknown;
        try { await api?.validateFields(); }
        catch (error) { initialError = error; }
        flushSync();
        expect(initialError).toBeInstanceOf(FormValidationError);
        if (!(initialError instanceof FormValidationError)) throw new Error('Required [] must reject');
        expect(initialError.fields.find(field => field.name === 'skills')?.errors).toEqual(['请输入技能']);
        expect(group.getAttribute('aria-invalid')).toBe('true');
        await fireEvent.click(checkbox);
        flushSync();
        expect(checkbox.checked).toBe(true);
        expect(api?.getFieldValue('skills')).toEqual(['dom']);
        let selectedValues: unknown;
        selectedValues = await api?.validateFields();
        flushSync();
        expect(selectedValues).toEqual({ skills: ['dom'] });
        expect(group.getAttribute('aria-invalid')).toBeNull();
        expect(changed).toHaveBeenCalledTimes(1);
        await api?.resetFields();
        flushSync();
        expect(checkbox.checked).toBe(false);
        expect(api?.getFieldValue('skills')).toEqual([]);
        expect(changed).toHaveBeenCalledTimes(1);
        let resetError: unknown;
        try { await api?.validateFields(); }
        catch (error) { resetError = error; }
        flushSync();
        expect(resetError).toBeInstanceOf(FormValidationError);
        if (!(resetError instanceof FormValidationError)) throw new Error('Reset required [] must reject');
        expect(resetError.fields.find(field => field.name === 'skills')?.errors).toEqual(['请输入技能']);
        expect(group.getAttribute('aria-invalid')).toBe('true');
    });

    it('keeps zero, false, whitespace, objects and nonempty tuple shapes outside missing-value inference', async () => {
        const defaults = { zero: 0, flag: false, whitespace: ' ', object: {}, partialDate: [null, '2026-10-27'], emptySlots: [null, null] };
        let api: FormInstance<typeof defaults> | undefined;
        function Example() {
            const [form] = useForm<typeof defaults>();
            api = form;
            return <Form form={form} defaultValue={defaults}>
                {Object.keys(defaults).map(name => <Item key={name} name={name} label={name} required>
                    {field => <output id={field.id}>{bind(() => String(field.value))}</output>}
                </Item>)}
            </Form>;
        }
        await render(<Example />);
        let values: unknown;
        values = await api?.validateFields();
        flushSync();
        expect(values).toEqual(defaults);
        expect(screen.queryByRole('alert')).toBeNull();
    });
});
