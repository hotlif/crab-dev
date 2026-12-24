import { bind, useCell, useEffect, useId, useRef, type Child } from '@crab-dev/aot-dom';
import Virtual, { type VirtualHandle, type VirtualWindowProps } from '@crab-dev/rc-virtual';
import { useDataTypes, type DataTypeItem } from '@crab-dev/rc-data-type';
import { useField, useFormPro, useVisibleFields } from './useFormPro.js';
import { useFormDataSource } from './useFormDataSource.js';
import { formBinding, sourceBinding, type FormProInstance, type FormField, type FormDataSource, type FormProProps } from './types.js';
import { layout, size, visible } from './layout.js';
import { fieldStyle, hostStyle } from './form.styles.js';

function Field<T extends object>({ form, source, field, type }: {
    form: FormProInstance<T>;
    source: FormDataSource<T>;
    field: FormField<T>;
    type?: DataTypeItem;
}) {
    const id = useId();
    if (!type) return <span role="alert">{field.label} · {field.dataType} 未注册</span>;
    const Editor = type.editor as (props: Record<string, unknown>) => Child;
    const config = type.extensions?.form;
    const defaults = { ...config?.props, ...field.props };
    const change = (value: unknown) => form.setValue(field.name, value as T[typeof field.name]);
    const { value, error: invalid, disabled } = useField(form, field);
    const control = {
        ...defaults, id, name: field.name,
        'aria-required': !!field.required,
        'aria-describedby': id + '-error',
        get 'aria-invalid'() { return !!invalid(); },
        get disabled() {
            return source.loading || !!defaults.disabled || disabled();
        },
    };
    // 保持编辑器实例稳定，输入时只更新值和校验属性。
    const editor = mount();
    function mount() {
        return config?.binding === 'checked'
            ? <Editor {...control} checked={!!value()} onCheckedChange={change} />
            : <Editor {...control} value={value() ?? ''} onValueChange={change} />;
    }
    return <>
        <label htmlFor={id} title={field.label}>{field.label}{field.required ? ' *' : ''}</label>
        {editor}
        <small id={id + '-error'} role="alert" title={invalid()}>{invalid()}</small>
    </>;
}

export default function FormPro<T extends object = Record<string, unknown>>(props: FormProProps<T>) {
    const localForm = useFormPro<T>();
    const localSource = useFormDataSource<T>();
    const controller = () => props.form ?? localForm;
    const data = () => props.dataSource ?? localSource;
    useEffect(() => controller()[sourceBinding](data()));
    const registry = useDataTypes();
    const grid = useRef<VirtualHandle | null>(null);
    const container = useRef<HTMLFormElement | null>(null);
    const [width, setWidth] = useCell(640);
    const [fields, setFields] = useCell<readonly FormField<T>[] | null>(null);
    const [failure, setFailure] = useCell('');
    useEffect(() => {
        const element = container.current;
        if (!element) return;
        if (element.clientWidth) setWidth(element.clientWidth);
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(([entry]) => setWidth(Math.max(1, Math.floor(entry.contentRect.width))));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        const load = props.fields;
        setFailure('');
        if (typeof load !== 'function') {
            setFields(load);
            return;
        }
        const controller = new AbortController();
        setFields(null);
        void Promise.resolve().then(() => load(controller.signal)).then(result => {
            if (!controller.signal.aborted) setFields(result);
        }).catch(reason => {
            if (!controller.signal.aborted) setFailure(String(reason));
        });
        return () => controller.abort();
    });

    const columns = () => Math.min(size(props.columns, 2), Math.max(1, Math.floor(width() / 220)));
    const step = () => size(props.rowHeight, 96);
    const visibleFields = useVisibleFields(fields, controller);
    const plan = bind(() => layout(visibleFields(), columns()), () => [visibleFields(), columns()]);

    const hosts = new Map<string, HTMLElement>();
    function getEditor(name: string) {
        const host = hosts.get(name);
        return host?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea, select, [contenteditable="true"]')
            ?? host?.querySelector<HTMLElement>('button, [tabindex]') ?? null;
    }
    useEffect(() => {
        let pending: (() => void) | undefined;
        const types = registry.entries;
        const disconnect = controller()[formBinding](fields(), {
            getEditor,
            async reveal(name, focus) {
                const item = plan().byName.get(name);
                if (!item || !grid.current) return false;
                pending?.();
                grid.current.scrollTo({ top: item.row * step() });
                // 等待虚拟窗口挂载，后续定位或卸载时结束上一次等待。
                return new Promise<boolean>(resolve => {
                    const ready = () => {
                        pending = undefined;
                        if (!focus) return resolve(hosts.has(name));
                        const editor = getEditor(name);
                        if (!editor) return resolve(false);
                        editor.focus({ preventScroll: true });
                        resolve(editor.matches(':focus') || editor.ownerDocument.activeElement === editor);
                    };
                    const frame = requestAnimationFrame(ready);
                    pending = () => { cancelAnimationFrame(frame); resolve(false); };
                });
            },
            disabled(field) {
                const type = types.get(field.dataType);
                if (!type) throw new Error('Unknown form data type: ' + field.dataType);
                return !!(field.props?.disabled ?? type.extensions?.form?.props?.disabled);
            },
        });
        return () => {
            pending?.();
            disconnect();
        };
    });

    const renderer = bind<VirtualWindowProps['renderWindow']>(() => {
        const current = plan();
        const height = step();
        const types = registry.entries;
        const source = data();
        const form = controller();
        const mounted = new Map<string, Child>();
        const spacer = <div key="spacer" aria-hidden="true" style={{ height: current.rows * height + 'px' }} />;
        return ([start, end]) => {
            const window = visible(current, start, end);
            const names = new Set<string>(window.map(item => item.field.name));
            for (const key of mounted.keys()) if (!names.has(key)) mounted.delete(key);
            return [spacer, ...window.map(({ field, column, row, width, end }) => {
                const existing = mounted.get(field.name);
                if (existing) return existing;
                const node = <div key={"field:" + field.name} ref={node => {
                    if (!node) return;
                    hosts.set(field.name, node);
                    return () => { if (hosts.get(field.name) === node) hosts.delete(field.name); };
                }} className={fieldStyle} style={{
                    top: row * height + 'px', height: (end - row) * height + 'px',
                    insetInlineStart: column * 100 / current.columns + '%', width: width * 100 / current.columns + '%',
                }}>
                    <Field form={form} source={source} field={field} type={types.get(field.dataType)} />
                </div>;
                mounted.set(field.name, node);
                return node;
            })];
        };
    }, () => [plan(), step(), registry.entries, controller(), data()]);

    const windowProps = { get renderWindow() { return renderer(); } };
    const message = () => failure() || controller().error?.message || data().error?.message;
    return <form ref={container} className={hostStyle} noValidate
        onSubmit={event => { event.preventDefault(); void controller().submit(); }}
        onReset={event => { event.preventDefault(); controller().reset(); }}>
        <Virtual nativeVerticalScroll smoothWheel={props.smoothWheel ?? true} gridRef={grid} overscanRowCount={2}
            viewportWidth={width()} viewportHeight={Math.min(size(props.height, 480), plan().rows * step())}
            gridTemplateColumns={{ count: 1, itemSize: width() }}
            gridTemplateRows={{ count: plan().rows, itemSize: step() }}
            {...windowProps} />
        {message() ? <div role="alert">{message()}</div> : null}
    </form>;
}
