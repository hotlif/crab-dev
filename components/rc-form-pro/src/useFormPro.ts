import { useLocale } from '@crab-dev/rc-config-provider';
import { bind, useCell, useEffect, useLayoutEffect } from '@crab-dev/aot-dom';
import { formBinding, sourceBinding, type FormDataSource, type FormProInstance, type FormField, type FormView } from './types.js';
import { matches } from './layout.js';

// Only mounted controls subscribe. Offscreen fields stay in the plain draft.
interface FieldStore {
    subscribe(name: string, callback: () => void): () => void;
    read(name: string): unknown;
    error(name: string): string | undefined;
}
const stores = new WeakMap<object, FieldStore>();

export function useField<T extends object>(form: FormProInstance<T>, field: FormField<T>): { value(): unknown; error(): string | undefined; disabled(): boolean } {
    const store = stores.get(form);
    const name = field.name;
    const condition = field.disabledWhen;
    const dependency = typeof condition === 'object' && condition ? condition.name : undefined;
    const [version, refresh] = useCell(0);
    useLayoutEffect(() => {
        if (!store) return;
        const update = () => refresh(n => n + 1);
        const unsubscribe = store.subscribe(name, update);
        const disconnect = dependency !== undefined && dependency !== name
            ? store.subscribe(dependency, update) : undefined;
        return () => { unsubscribe(); disconnect?.(); };
    }, () => [store, name, dependency]);
    const disabledByField = bind(() => {
        if (!store || !condition || typeof condition === 'function') return false;
        return Object.is(store.read(condition.name), condition.equals);
    }, () => {
        version();
        return [condition, store, dependency === undefined ? undefined : store?.read(dependency)];
    });
    return {
        value() {
            version();
            return store ? store.read(name) : form.getValue(name);
        },
        error() {
            version();
            return store ? store.error(name) : form.getErrors()[name];
        },
        disabled() {
            if (!condition) return false;
            if (!store || typeof condition === 'function') return matches(condition, form.getValues());
            return disabledByField();
        },
    };
}

// Named visibility rules can share one subscription per controlling field.
// Function rules may read any value and must still observe the whole record.
export function useVisibleFields<T extends object>(fields: () => readonly FormField<T>[] | null, controller: () => FormProInstance<T>): () => readonly FormField<T>[] {
    const rules = bind(() => {
        const names = new Set<string>();
        const dynamic: FormField<T>[] = [];
        for (const field of fields() ?? []) {
            const condition = field.visibleWhen;
            if (typeof condition === 'function') dynamic.push(field);
            else if (condition) names.add(condition.name);
        }
        return { names, dynamic };
    }, () => [fields()]);
    const [version, refresh] = useCell(0);
    useLayoutEffect(() => {
        const store = stores.get(controller());
        if (!store) return;
        const update = () => refresh(n => n + 1);
        const disconnect = Array.from(rules().names, name => store.subscribe(name, update));
        return () => disconnect.forEach(stop => stop());
    }, () => [controller(), rules()]);
    const named = bind(() => {
        const list = fields() ?? [];
        if (!rules().names.size) return list;
        const store = stores.get(controller());
        return list.filter(({ visibleWhen: condition }) => {
            if (!condition || typeof condition === 'function') return true;
            const value = store ? store.read(condition.name) : controller().getValue(condition.name);
            return Object.is(value, condition.equals);
        });
    }, () => [fields(), controller(), version(), ...(!stores.has(controller())
        ? Array.from(rules().names, name => controller().getValues()[name as keyof T]) : [])]);
    return bind(() => rules().dynamic.length
        ? named().filter(field => typeof field.visibleWhen !== 'function' || field.visibleWhen(controller().getValues()))
        : named(), () => [named(), ...rules().dynamic.map(field => matches(field.visibleWhen, controller().getValues()))]);
}

export function useFormPro<T extends object = Record<string, unknown>>(initialValues?: T): FormProInstance<T> {
    const language = useLocale();
    let original = { ...initialValues } as T;
    let values = { ...original };
    let errors: Partial<Record<keyof T, string>> = {};
    const changed = new Set<keyof T>();
    const [dirty, setDirty] = useCell(false);
    const [revision, notify] = useCell(0);
    const [submitting, setSubmitting] = useCell(false);
    const [error, setError] = useCell<Error | null>(null);
    let schema: readonly FormField<T>[] | null = [];
    let view: FormView<T> | undefined;
    let byName = new Map<string, FormField<T>>();
    let source: FormDataSource<T> | undefined;
    let generation = 0;
    let validation = 0;
    const watchers = new Map<string, Set<() => void>>();
    const refresh = (name: keyof T) => watchers.get(String(name))?.forEach(update => update());
    function publish(all = true) {
        if (all) watchers.forEach(list => list.forEach(update => update()));
        setDirty(changed.size > 0);
        notify(n => n + 1);
    }
    function invalidate() {
        generation++;
        validation++;
        setSubmitting(false);
        setError(null);
    }
    function cancel() {
        invalidate();
        source?.[sourceBinding].cancel();
    }
    function replace(record: T) {
        validation++;
        original = { ...record };
        values = { ...original };
        changed.clear();
        errors = {};
        publish();
    }
    async function validate(name?: keyof T & string) {
        if (!schema || source?.loading) return false;
        setError(null);
        const id = ++validation;
        const selected = name === undefined ? undefined : byName.get(name);
        if (name !== undefined && !selected) return false;
        const next: typeof errors = Object.create(null);
        if (selected) {
            Object.assign(next, errors);
            delete next[selected.name];
        }
        const targets = selected ? [selected] : schema;
        const snapshot = { ...values };
        let firstError: FormField<T> | undefined;
        try {
            for (const field of targets) {
                if (!matches(field.visibleWhen, snapshot) || (field.disabledWhen && matches(field.disabledWhen, snapshot)) || view?.disabled(field)) continue;
                const value = snapshot[field.name];
                const empty = value == null || typeof value === 'string' && !value.trim() || Array.isArray(value) && !value.length;
                if (empty && field.required) {
                    next[field.name] = typeof field.required === 'string' ? field.required : language.messages.form.required(field.label);
                } else if (field.validate) {
                    const result = field.validate(value, snapshot);
                    const message = typeof result === 'object' && result !== null ? await result : result;
                    if (id !== validation) return false;
                    if (message) next[field.name] = message;
                }
                if (!firstError && Object.hasOwn(next, field.name)) firstError = field;
            }
            if (id !== validation) return false;
            errors = next;
            if (selected) refresh(selected.name);
            publish(!selected);
            const first = firstError;
            if (first) void view?.reveal(first.name, true);
            return !first;
        } catch (reason) {
            if (id === validation) setError(reason instanceof Error ? reason : new Error(String(reason)));
            return false;
        }
    }
    async function submit() {
        if (!schema || submitting() || source?.loading || source?.saving) return false;
        const id = ++generation;
        setSubmitting(true);
        try {
            if (!await validate() || id !== generation) return false;
            if (source) return !!await source.save({ ...values });
            replace(values);
            return true;
        } finally {
            if (id === generation) setSubmitting(false);
        }
    }
    function write<K extends keyof T>(name: K, value: T[K]) {
        if (Object.is(values[name], value)) return false;
        Object.defineProperty(values, name, { value, writable: true, enumerable: true, configurable: true });
        delete errors[name];
        if (Object.is(original[name], value)) changed.delete(name);
        else changed.add(name);
        refresh(name);
        return true;
    }
    function edited() {
        cancel();
        publish(false);
    }
    useEffect(() => cancel, []);
    const form: FormProInstance<T> = {
        getValue(name) { revision(); return values[name]; },
        getValues() { revision(); return values; },
        getErrors() { revision(); return errors; },
        get dirty() { return dirty(); },
        get error() { return error(); },
        get submitting() { return submitting(); },
        setValue(name, value) {
            if (write(name, value)) edited();
        },
        setValues(changes) {
            let updated = false;
            for (const name of Object.keys(changes) as (keyof T)[]) {
                if (write(name, changes[name] as T[keyof T])) updated = true;
            }
            if (updated) edited();
        },
        reset() { cancel(); replace(original); },
        getEditor: name => view?.getEditor(name) ?? null,
        scrollTo: name => view?.reveal(name, false) ?? Promise.resolve(false),
        focus: name => view?.reveal(name, true) ?? Promise.resolve(false),
        setErrors(messages) {
            validation++;
            errors = { ...errors, ...messages };
            for (const name of Object.keys(messages)) refresh(name as keyof T);
            publish(false);
        },
        clearErrors(name) {
            validation++;
            if (name === undefined) errors = {};
            else { delete errors[name]; refresh(name); }
            publish(name === undefined);
        },
        validate,
        submit,
        [sourceBinding](next) {
            source = next;
            const disconnect = next[sourceBinding].connect(invalidate, replace);
            return () => {
                invalidate();
                disconnect();
                source = undefined;
            };
        },
        [formBinding](fields, binding) {
            view = binding;
            schema = fields;
            byName = new Map();
            if (fields) for (const field of fields) byName.set(field.name, field);
            return () => {
                validation++;
                schema = null;
                byName.clear();
                view = undefined;
            };
        },
    };
    stores.set(form, {
        subscribe(name, callback) {
            const list = watchers.get(name) ?? new Set<() => void>();
            watchers.set(name, list);
            list.add(callback);
            return () => {
                list.delete(callback);
                if (!list.size) watchers.delete(name);
            };
        },
        read: name => values[name as keyof T],
        error: name => Object.hasOwn(errors, name) ? errors[name as keyof T] : undefined,
    });
    return form;
}
