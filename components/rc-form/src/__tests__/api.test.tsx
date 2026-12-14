import { flushSync } from "@crab-dev/aot-dom";
import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen } from '@crab-dev/wake/test/dom';
import useForm from '../hooks/useForm.js';
import { FormValidationError, RuleType, type FormInstance } from '../types.js';
import type { FieldAdapter } from '../field-adapters.js';

import Form from '../form.js';
import Item from '../item.js';

function inputByLabel(text: string): HTMLInputElement {
    const label = [...document.querySelectorAll('label')].find(node => node.textContent === text);
    const input = label ? document.getElementById(label.htmlFor) : null;
    if (!(input instanceof HTMLInputElement)) throw new Error(`Missing label: ${text}`);
    return input;
}

async function edit(input: HTMLInputElement, value: string) {
    flushSync(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

describe('Form API contracts', () => {
    it('adapts custom editor props and keeps programmatic updates silent', async () => {
        type AmountProps = { amount?: number; onAmountChange?: (next: { amount: number }) => void; name?: string; disabled?: boolean; readOnly?: boolean };
        const adapter: FieldAdapter<number, AmountProps, [{ amount: number }]> = {
            valueProp: 'amount', changeProp: 'onAmountChange',
            getValue: next => next.amount,
            getValueProps: amount => ({ amount: amount === undefined ? 0 : Number(amount.toFixed(2)) }),
        };
        function Amount(props: AmountProps) {
            return <button name={props.name} disabled={props.disabled} data-readonly={props.readOnly} type="button" onClick={() => props.onAmountChange?.({ amount: 7 })}>{() => props.amount}</button>;
        }
        let form!: FormInstance<{ amount: number }>;
        const changed = mock.fn();
        function Host() {
            [form] = useForm<{ amount: number }>();
            return <Form form={form} defaultValue={{ amount: 1 }} onFieldValueChange={changed}>
                <Item name="amount" adapter={adapter}><Amount /></Item>
            </Form>;
        }
        await render(<Host />);
        expect(screen.getByRole('button', { name: '1' }).getAttribute('name')).toBe('amount');
        flushSync(() => form.setFieldValue('amount', 4));
        expect(changed).not.toHaveBeenCalled();
        await fireEvent.click(screen.getByRole('button', { name: '4' }));
        expect(form.getFieldValue('amount')).toBe(7);
        expect(changed).toHaveBeenCalledTimes(1);
        await form.resetFields();
        flushSync();
        expect(screen.getByRole('button', { name: '1' })).toBeTruthy();
        expect(changed).toHaveBeenCalledTimes(1);
    });
    it('propagates a business failure and releases the submission lock for retry', async () => {
        let form!: FormInstance<{ name: string }>;
        let attempts = 0;
        const failure = new Error('Save failed');
        function Host() {
            [form] = useForm<{ name: string }>();
            return <Form form={form} defaultValue={{ name: 'Alice' }} onSubmitSuccess={async () => {
                attempts += 1;
                if (attempts === 1) throw failure;
            }} />;
        }
        await render(<Host />);
        let caught: unknown;
        try { await form.submit(); } catch (error) { caught = error; }
        flushSync();
        expect(caught).toBe(failure);
        expect((await form.submit()).status).toBe('success');
        flushSync();
        expect(attempts).toBe(2);
    });
    it('isolates plain snapshots and preserves opaque immutable field values', async () => {
        class CalendarValue {
            constructor(readonly iso: string) {}
            toString() { return this.iso; }
        }
        const date = new CalendarValue('2026-09-22');
        let form!: FormInstance<{ date: CalendarValue; nested: { name: string }; created: Date }>;
        function Host() {
            [form] = useForm<{ date: CalendarValue; nested: { name: string }; created: Date }>();
            return <Form form={form} defaultValue={{ date, nested: { name: 'Original' }, created: new Date(0) }} />;
        }
        await render(<Host />);
        const snapshot = form.getFieldsValue();
        expect(snapshot.date).toBe(date);
        expect(snapshot.date.toString()).toBe('2026-09-22');
        snapshot.nested.name = 'Outside mutation';
        snapshot.created.setTime(1000);
        expect(form.getFieldValue(['nested', 'name'])).toBe('Original');
        expect(form.getFieldValue('created')?.getTime()).toBe(0);
    });
    it('keeps the form instance and edited data across inline defaultValue changes', async () => {
        let form!: FormInstance<{ user: { name: string } }>;
        function Host(props: { initial: string; extra?: boolean }) {
            [form] = useForm<{ user: { name: string } }>();
            return <Form form={form} defaultValue={{ user: { name: props.initial } }}>
                <Item name={['user', 'name']} label='Name' adapter="native"><input /></Item>
                {props.extra && <Item name={['user', 'name']} label='Mirror' adapter="native"><input /></Item>}
            </Form>;
        }
        const view = await renderComponent(Host, { initial: 'Alice' });
        const firstInstance = form;
        const editor = inputByLabel('Name');
        editor.focus();
        await edit(editor, 'Edited');
        await view.updateProps({ initial: 'Server update', extra: true });
        expect(form).toBe(firstInstance);
        expect(document.activeElement).toBe(editor);
        expect(inputByLabel("Name")).toBe(editor);
        expect(form.getFieldValue(['user', 'name'])).toBe('Edited');
        expect((inputByLabel('Mirror') as HTMLInputElement).value).toBe('Edited');
        await form.resetFields();
        flushSync();
        expect(form.getFieldValue(['user', 'name'])).toBe('Alice');
        flushSync(() => form.reinitialize({ user: { name: 'New baseline' } }));
        flushSync(() => form.setFieldValue(['user', 'name'], 'Changed again'));
        await form.resetFields();
        flushSync();
        expect((inputByLabel('Name') as HTMLInputElement).value).toBe('New baseline');
    });

    it('preserves a native editor ID, its handlers and focus through partial reset', async () => {
        let form!: FormInstance<{ email?: string }>;
        const handler = mock.fn();
        function Host() {
            [form] = useForm<{ email?: string }>();
            return <Form form={form} defaultValue={{}}>
                <Item label="Email" name="email" adapter="native">
                    <input id="email-editor" onInput={handler} />
                </Item>
            </Form>;
        }
        await render(<Host />);
        const input = inputByLabel("Email");
        expect(input.id).toBe("email-editor");
        expect(input.value).toBe("");
        input.focus();
        await edit(input, "Ada");
        expect(form.getFieldValue("email")).toBe("Ada");
        await form.resetFields(["email"]);
        flushSync();
        expect(document.activeElement).toBe(input);
        expect(inputByLabel("Email")).toBe(input);
        expect(input.value).toBe("");
        expect(handler).toHaveBeenCalledTimes(1);
    });

    it('binds native events, checked and valueChange without losing child handlers', async () => {
        let form!: FormInstance<{ text: string; enabled: boolean; choice: string }>;
        const original = mock.fn();
        function Choice(props: { value?: string; onValueChange?: (value: string) => void }) {
            return <button type='button' onClick={() => props.onValueChange?.('b')}>{() => props.value ?? 'empty'}</button>;
        }
        function Host() {
            [form] = useForm<{ text: string; enabled: boolean; choice: string }>();
            return <Form form={form} defaultValue={{ text: '', enabled: false, choice: 'a' }}>
                <Item name='text' label='Text' adapter="native"><input onInput={original} /></Item>
                <Item name='enabled' label='Enabled' adapter="nativeChecked"><input type='checkbox' /></Item>
                <Item name='choice' adapter="value"><Choice onValueChange={original} /></Item>
            </Form>;
        }
        await render(<Host />);
        await edit(inputByLabel('Text'), 'hello');
        await fireEvent.click(inputByLabel('Enabled'));
        await fireEvent.click(screen.getByRole('button', { name: 'a' }));
        expect(form.getFieldsValue()).toEqual({ text: 'hello', enabled: true, choice: 'b' });
        expect(original).toHaveBeenCalledTimes(2);
        expect(original).toHaveBeenCalledWith('b');
    });

    it('waits for submission, coalesces repeats, and lets warnings pass', async () => {
        let form!: FormInstance<{ name: string }>;
        const completed = Promise.withResolvers<void>();
        const started = Promise.withResolvers<void>();
        const onSubmit = mock.fn(() => { started.resolve(); return completed.promise; });
        function Host() {
            [form] = useForm<{ name: string }>();
            return <Form form={form} defaultValue={{ name: 'Alice' }} onSubmitSuccess={onSubmit}>
                <Item name='name' label='Name' adapter="native" rules={[{
                    type: RuleType.WARNING, validator: () => { throw new Error('Review this value'); },
                }]}><input /></Item>
            </Form>;
        }
        await render(<Host />);
        let pending!: ReturnType<typeof form.submit>;
        let repeated!: ReturnType<typeof form.submit>;
        let settled = false;
        pending = form.submit(); repeated = form.submit();
        void pending.then(() => { settled = true; });
        await started.promise;
        flushSync();
        expect(pending).toBe(repeated);
        expect(settled).toBe(false);
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(inputByLabel('Name').getAttribute('aria-invalid')).toBeNull();
        completed.resolve(); await pending;
        flushSync();
        expect(await pending).toEqual({ status: 'success', values: { name: 'Alice' } });
    });

    it('returns field errors and validates a programmatic change in the same event', async () => {
        let form!: FormInstance<{ name: string }>;
        const onFailed = mock.fn();
        function Host() {
            [form] = useForm<{ name: string }>();
            return <Form form={form} defaultValue={{ name: '' }} onSubmitFailed={onFailed}>
                <Item name='name' label='Name' required adapter="native"><input /></Item>
            </Form>;
        }
        await render(<Host />);
        const result = await form.submit();
        expect(result.status).toBe('invalid');
        if (result.status === 'invalid') {
            expect(result.error).toBeInstanceOf(FormValidationError);
            expect(result.error.fields).toEqual([{ name: 'name', errors: ['请输入Name'], warnings: [] }]);
            expect(onFailed).toHaveBeenCalledWith({ name: '' }, result.error);
        }
        form.setFieldValue(['name'], 'Valid');
        expect(await form.validateFields()).toEqual({ name: 'Valid' });
        flushSync();
    });
});
