import { expect, it, mock } from '@crab-dev/wake/test';
import { render, renderHook, waitFor, fireEvent } from '@crab-dev/wake/test/dom';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import FormPro, { useFormPro, useFormDataSource, type FormProInstance, type FormDataSource, type FormDataSourceOptions } from '../index.js';
import { layout, visible } from '../layout.js';

it('includes a spanning field that starts above the window and clamps wide cells', () => {
    const fields = Array.from({ length: 100000 }, (_, i) => ({
        name: String(i), label: String(i), dataType: 'text',
        rowSpan: i === 0 ? 12 : 1, colSpan: i === 14 ? 4 : 1,
    }));
    const grid = layout<Record<string, string>>(fields, 2);
    expect(visible(grid, 9, 9).map(item => item.field.name)).toEqual(['0', '10']);
    expect(grid.items[14].width).toBe(2);
    expect(visible(grid, grid.rows - 1, grid.rows - 1).at(-1)?.field.name).toBe('99999');
});

async function connected(options: FormDataSourceOptions<{ name: string }>, name = 'initial') {
    let form!: FormProInstance<{ name: string }>;
    let dataSource!: FormDataSource<{ name: string }>;
    function App() {
        form = useFormPro({ name });
        dataSource = useFormDataSource(options);
        return <FormPro fields={[]} form={form} dataSource={dataSource} />;
    }
    const view = await render(<App />);
    return { form, dataSource, view };
}

it('tracks clean state and resets to the canonical save result', async () => {
    const { form } = await connected({ save: async values => ({ name: values.name.trim() }) }, 'old');
    form.setValue('name', ' new ');
    expect(form.dirty).toBe(true);
    expect(await form.submit()).toBe(true);
    form.setValue('name', 'other');
    form.reset();
    expect(form.getValue('name')).toBe('new');
    expect(form.dirty).toBe(false);
});

it('validates unmounted fields and retains edits across virtual windows', async () => {
    let form!: FormProInstance<Record<string, string>>;
    const fields = Array.from({ length: 1000 }, (_, i) => ({
        name: String(i), label: 'Field ' + i, dataType: 'text', required: i === 999,
    }));
    function App() {
        form = useFormPro<Record<string, string>>({});
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro form={form} fields={async () => fields} columns={1} height={240} />
        </DataType>;
    }
    const view = await render(<App />);
    const input = () => view.container.querySelector('input')!;
    await waitFor(() => expect(input()).toBeTruthy());
    expect(view.container.querySelectorAll('input').length).toBeLessThan(20);
    input().value = 'draft';
    await fireEvent.input(input());
    expect(form.getValue('0')).toBe('draft');
    expect(await form.submit()).toBe(false);
    expect(form.getErrors()['999']).toBeTruthy();
    await waitFor(() => expect(view.container.textContent).toContain('Field 999'));
    expect(form.getValue('0')).toBe('draft');
});

it('ignores stale loads and cancels a pending request on reset', async () => {
    const requests: { signal: AbortSignal; finish: (value: { name: string }) => void }[] = [];
    const { form, dataSource } = await connected({
        query: signal => new Promise(resolve => requests.push({ signal, finish: resolve })),
    });
    expect(dataSource.loading).toBe(true);
    const current = dataSource.query();
    expect(requests[0].signal.aborted).toBe(true);
    requests[1].finish({ name: 'latest' });
    await current;
    requests[0].finish({ name: 'old' });
    await Promise.resolve();
    expect(form.getValue('name')).toBe('latest');
    const pending = dataSource.query();
    form.reset();
    requests[2].finish({ name: 'discard' });
    await pending;
    expect(form.getValue('name')).toBe('latest');
    expect(dataSource.loading).toBe(false);
});

it('rejects double submits and retains newer edits after a slow save', async () => {
    let finish!: (record: { name: string }) => void;
    const { form, dataSource } = await connected({
        save: () => new Promise<{ name: string }>(resolve => { finish = resolve; }),
    });
    const save = form.submit();
    expect(await form.submit()).toBe(false);
    form.setValue('name', 'changed');
    finish({ name: 'old' });
    expect(await save).toBe(false);
    expect(form.getValue('name')).toBe('changed');
    expect(form.dirty).toBe(true);
    expect(dataSource.saving).toBe(false);
});

it('keeps a failed save editable, clears the error on reset', async () => {
    const { form, dataSource } = await connected({
        save: async () => { throw new Error('offline'); },
    });
    form.setValue('name', 'new');
    expect(await form.submit()).toBe(false);
    expect(dataSource.error?.message).toBe('offline');
    expect(form.getValue('name')).toBe('new');
    form.reset();
    expect(dataSource.error).toBe(null);
    expect(form.getValue('name')).toBe('initial');
});

it('recomputes visibility, disabled state and cross-field rules without losing values', async () => {
    const initialValues = { name: 'first', confirm: 'second', enabled: false };
    let form!: FormProInstance<typeof initialValues>;
    function App() {
        form = useFormPro(initialValues);
        return <DataType types={[{ name: 'text', editor: LineEdit, extensions: { form: { props: { placeholder: 'default' } } } }]}>
            <FormPro form={form} fields={[
                { name: 'name', dataType: 'text', label: 'Name', disabledWhen: values => !values.enabled },
                { name: 'confirm', dataType: 'text', label: 'Confirm', visibleWhen: { name: 'enabled', equals: true },
                    props: { placeholder: 'repeat' }, validate: async (value, values) => value !== values.name ? 'Mismatch' : undefined },
            ]} />
        </DataType>;
    }
    const view = await render(<App />);
    const inputs = () => view.container.querySelectorAll('input');
    await waitFor(() => expect(inputs().length).toBe(1));
    expect(inputs()[0].disabled).toBe(true);
    expect(inputs()[0].placeholder).toBe('default');
    expect(await form.validate()).toBe(true);
    form.setValue('enabled', true);
    await waitFor(() => expect(inputs().length).toBe(2));
    expect(inputs()[0].disabled).toBe(false);
    expect(inputs()[1].placeholder).toBe('repeat');
    expect(await form.validate()).toBe(false);
    expect(form.getErrors().confirm).toBe('Mismatch');
    form.setValue('enabled', false);
    expect(await form.submit()).toBe(true);
    expect(form.getValue('confirm')).toBe('second');
    expect(form.getErrors().confirm).toBeUndefined();
});

it('skips disabled type defaults and rejects unregistered editors', async () => {
    let form!: FormProInstance<{ code: string }>;
    function App({ registered }: { registered: boolean }) {
        form = useFormPro({ code: '' });
        return <DataType types={registered ? [{ name: 'code', editor: LineEdit, extensions: { form: { props: { disabled: true } } } }] : []}>
            <FormPro form={form} fields={[{ name: 'code', label: 'Code', dataType: 'code', required: true }]} />
        </DataType>;
    }
    const view = await render(<App registered />);
    expect(await form.submit()).toBe(true);
    await view.unmount();
    await render(<App registered={false} />);
    expect(await form.submit()).toBe(false);
    expect(form.error?.message).toContain('code');
});

it('ignores validation completed after a new edit', async () => {
    let finish!: (message: string) => void;
    let form!: FormProInstance<{ name: string }>;
    function App() {
        form = useFormPro({ name: 'old' });
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro form={form} fields={[{ name: 'name', label: 'Name', dataType: 'text',
                validate: () => new Promise<string>(resolve => { finish = resolve; }) }]} />
        </DataType>;
    }
    await render(<App />);
    const pending = form.validate();
    form.setValue('name', 'new');
    finish('old error');
    expect(await pending).toBe(false);
    expect(form.getErrors().name).toBeUndefined();
});

it('eases wheel steps by default and allows direct scrolling without disabling virtualization', async () => {
    const fields = Array.from({ length: 80 }, (_, i) => ({ name: String(i), label: String(i), dataType: 'text' }));
    function App() {
        const smooth = useFormPro<Record<string, string>>({});
        const direct = useFormPro<Record<string, string>>({});
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro fields={fields} form={smooth} height={192} />
            <FormPro fields={fields} form={direct} height={192} smoothWheel={false} />
        </DataType>;
    }
    const view = await render(<App />);
    const grids = view.container.querySelectorAll<HTMLElement>('[data-crab-native-vertical-scroll]');
    const frames: FrameRequestCallback[] = [];
    try {
        mock.spyOn(globalThis, 'requestAnimationFrame').implement(callback => frames.push(callback));
        mock.spyOn(performance, 'now').implement(() => 0);
        for (const grid of grids) {
            await fireEvent(grid, new WheelEvent('wheel', { deltaY: 120, cancelable: true }));
        }
        for (const callback of frames.splice(0)) callback(70);
        expect(grids[0].scrollTop).toBeGreaterThan(0);
        expect(grids[0].scrollTop).toBeLessThan(120);
        expect(grids[1].scrollTop).toBe(120);
        for (const callback of frames.splice(0)) callback(160);
        expect(grids[0].scrollTop).toBe(120);
    } finally {
        mock.restoreAll();
    }
});

it('validates one field without clearing unrelated server errors', async () => {
    let form!: FormProInstance<{ tracking: string; phone: string }>;
    function App() {
        form = useFormPro({ tracking: '', phone: '' });
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro form={form} fields={[
                { name: 'tracking', label: '运单', dataType: 'text', required: '缺少运单' },
                { name: 'phone', label: '电话', dataType: 'text', required: true },
            ]} />
        </DataType>;
    }
    await render(<App />);
    form.setErrors({ phone: '号码已占用' });
    expect(await form.validate('tracking')).toBe(false);
    expect(form.getErrors().tracking).toBe('缺少运单');
    expect(form.getErrors().phone).toBe('号码已占用');
    form.setValue('tracking', 'SF3281');
    expect(await form.validate('tracking')).toBe(true);
    expect(form.getErrors().phone).toBe('号码已占用');
    form.setErrors({ tracking: '已签收' });
    form.clearErrors('phone');
    expect(form.getErrors().tracking).toBe('已签收');
    expect(form.getErrors().phone).toBeUndefined();
    form.clearErrors();
    expect(Object.keys(form.getErrors())).toHaveLength(0);
});

it('resolves editors in the current virtual window, including after scrolling', async () => {
    let form!: FormProInstance<Record<string, string>>;
    const fields = Array.from({ length: 100 }, (_, i) => ({ name: 'bin' + i, label: String(i), dataType: 'text' }));
    function App() {
        form = useFormPro<Record<string, string>>({});
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro form={form} fields={fields} columns={1} height={192} />
        </DataType>;
    }
    const view = await render(<App />);
    expect(form.getEditor('bin0')).toBe(view.container.querySelector('input'));
    expect(form.getEditor('bin99')).toBe(null);
    form.setValue('bin99', '36');
    await form.scrollTo('bin99');
    expect(form.getEditor('bin0')).toBe(null);
    expect(form.getEditor('bin99')).toBe(view.container.querySelector('input[name="bin99"]'));
    expect(await form.focus('bin99')).toBe(true);
    expect(document.activeElement).toBe(form.getEditor('bin99'));
    expect(await form.focus('missing')).toBe(false);
    await view.unmount();
    expect(form.getEditor('bin99')).toBe(null);
});

it('settles pending focus when replaced or unmounted and skips hidden controls', async () => {
    const initialValues = { site: '', owner: '', privateNote: '' };
    let form!: FormProInstance<typeof initialValues>;
    function App() {
        form = useFormPro(initialValues);
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro form={form} fields={[
                { name: 'site', label: '地点', dataType: 'text' },
                { name: 'owner', label: '负责人', dataType: 'text' },
                { name: 'privateNote', label: '内部备注', dataType: 'text', visibleWhen: () => false },
            ]} />
        </DataType>;
    }
    const view = await render(<App />);
    expect(await form.scrollTo('privateNote')).toBe(false);
    const obsolete = form.focus('site');
    const latest = form.focus('owner');
    expect(await obsolete).toBe(false);
    expect(await latest).toBe(true);
    const pending = form.focus('site');
    await view.unmount();
    expect(await pending).toBe(false);
    expect(await form.focus('site')).toBe(false);
});

it('creates internal form and data source when only fields are supplied', async () => {
    const view = await render(<DataType types={[{ name: 'text', editor: LineEdit }]}>
        <FormPro fields={[{ name: 'email', label: 'Email', dataType: 'text', required: 'Missing email' }]} />
    </DataType>);
    await fireEvent.submit(view.container.querySelector('form')!);
    await waitFor(() => expect(view.container.textContent).toContain('Missing email'));
    const input = view.container.querySelector('input')!;
    input.value = 'user@example.com';
    await fireEvent.input(input);
    await waitFor(() => expect(view.container.textContent).not.toContain('Missing email'));
});

it('uses a standalone data source for requests without a form controller', async () => {
    const { result } = await renderHook(() => useFormDataSource({
        query: async () => ({ name: 'Sam' }),
        save: async values => ({ name: values.name.trim() }),
    }));
    expect(await result.current.query()).toEqual({ name: 'Sam' });
    expect(await result.current.save({ name: ' Ann ' })).toEqual({ name: 'Ann' });
    expect('validate' in result.current).toBe(false);
});

it('can use a supplied data source with the internal form', async () => {
    function App() {
        const dataSource = useFormDataSource({ query: async () => ({ name: 'Ann' }) });
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro dataSource={dataSource} fields={[{ name: 'name', label: 'Name', dataType: 'text' }]} />
        </DataType>;
    }
    const view = await render(<App />);
    await waitFor(() => expect(view.container.querySelector('input')?.value).toBe('Ann'));
});

it('keeps editing and validation on form and commits only valid records', async () => {
    let form!: FormProInstance<{ email: string }>;
    let source!: FormDataSource<{ email: string }>;
    const saves: string[] = [];
    function App() {
        form = useFormPro({ email: '' });
        source = useFormDataSource<{ email: string }>({
            save: async ({ email }) => {
                saves.push(email);
                return { email: email.toLowerCase() };
            },
        });
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro form={form} dataSource={source}
                fields={[{ name: 'email', label: 'Email', dataType: 'text', required: true }]} />
        </DataType>;
    }
    await render(<App />);
    expect('save' in form).toBe(false);
    expect('setValues' in source).toBe(false);
    expect(await form.submit()).toBe(false);
    expect(saves).toEqual([]);
    form.setValue('email', 'Alice@example.com');
    expect(await form.submit()).toBe(true);
    expect(form.getValue('email')).toBe('alice@example.com');
    await source.save({ email: 'Bob@example.com' });
    form.setValues({ email: 'draft' });
    form.reset();
    expect(form.getValues()).toEqual({ email: 'bob@example.com' });
    expect(form.submitting).toBe(false);
    expect(form.dirty).toBe(false);
});

it('aborts the outstanding request when the form is detached', async () => {
    let signal!: AbortSignal;
    let finish!: (record: { name: string }) => void;
    const { form, view } = await connected({
        query: next => {
            signal = next;
            return new Promise(resolve => { finish = resolve; });
        },
    });
    await view.unmount();
    expect(signal.aborted).toBe(true);
    finish({ name: 'late' });
    await Promise.resolve();
    expect(form.getValue('name')).toBe('initial');
});

it('locates ordinary fields without retaining per-column placement arrays', () => {
    const grid = layout<Record<string, string>>(Array.from({ length: 10000 }, (_, i) => ({
        name: String(i), label: String(i), dataType: 'text',
    })), 3);
    expect(grid.lanes).toHaveLength(0);
    expect(grid.byName.get('9999')?.row).toBe(3333);
    expect(visible(grid, 3332, 3333).map(item => item.field.name)).toEqual(['9996', '9997', '9998', '9999']);
});

it('skips unrelated editor conditions and preserves focus across field writes', async () => {
    let form!: FormProInstance<Record<string, string>>;
    let reads = 0;
    const condition = { name: 'mode', get equals() { reads++; return 'locked'; } };
    const fields = [{ name: 'name', label: 'Name', dataType: 'text' },
        { name: 'code', label: 'Code', dataType: 'text', disabledWhen: condition }];
    function App() {
        form = useFormPro<Record<string, string>>({ mode: 'open' });
        return <DataType types={[{ name: 'text', editor: LineEdit }]}><FormPro fields={fields} form={form} /></DataType>;
    }
    await render(<App />);
    await waitFor(() => expect(form.getEditor('name')).toBeTruthy());
    const input = form.getEditor('name') as HTMLInputElement;
    input.focus();
    const initial = reads;
    form.setValue('name', 'Jane');
    await waitFor(() => expect(input.value).toBe('Jane'));
    expect(form.getEditor('name')).toBe(input);
    expect(document.activeElement).toBe(input);
    expect(reads).toBe(initial);
    form.setValue('mode', 'locked');
    await waitFor(() => expect((form.getEditor('code') as HTMLInputElement).disabled).toBe(true));
});

it('only evaluates named conditions when their dependency changes', async () => {
    let form!: FormProInstance<Record<string, string>>;
    let reads = 0;
    const condition = { name: 'mode', get equals() { reads++; return 'open'; } };
    const fields = [{ name: 'name', label: 'Name', dataType: 'text', disabledWhen: condition },
        ...Array.from({ length: 1000 }, (_, i) => ({
            name: 'code' + i, label: 'Code', dataType: 'text', visibleWhen: condition,
        }))];
    function App() {
        form = useFormPro<Record<string, string>>({ mode: 'open' });
        return <DataType types={[{ name: 'text', editor: LineEdit }]}><FormPro fields={fields} form={form} /></DataType>;
    }
    await render(<App />);
    await waitFor(() => expect(form.getEditor('code0')).toBeTruthy());
    const initial = reads;
    form.setValue('name', 'Jane');
    await waitFor(() => expect((form.getEditor('name') as HTMLInputElement).value).toBe('Jane'));
    expect(reads).toBe(initial);
    form.setValues({ mode: 'closed', name: 'John' });
    await waitFor(() => expect(form.getEditor('code0')).toBeNull());
    expect((form.getEditor('name') as HTMLInputElement).disabled).toBe(false);
    form.reset();
    await waitFor(() => expect(form.getEditor('code0')).toBeTruthy());
});

it('retains the same input when scrolling through overlapping windows', async () => {
    const fields = Array.from({ length: 80 }, (_, i) => ({ name: 'bin' + i, label: 'Bin ' + i, dataType: 'text' }));
    let form!: FormProInstance<Record<string, string>>;
    function App() {
        form = useFormPro<Record<string, string>>({});
        return <DataType types={[{ name: 'text', editor: LineEdit }]}>
            <FormPro form={form} fields={fields} columns={1} height={384} />
        </DataType>;
    }
    await render(<App />);
    await waitFor(() => expect(form.getEditor('bin0')).toBeTruthy());
    expect(await form.scrollTo('bin10')).toBe(true);
    const input = form.getEditor('bin13');
    expect(input).toBeTruthy();
    expect(await form.scrollTo('bin13')).toBe(true);
    expect(form.getEditor('bin13')).toBe(input);
    expect(form.getEditor('bin8')).toBe(null);
});
