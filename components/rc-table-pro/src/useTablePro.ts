import { useCell, type Key } from '@crab-dev/aot-dom';
import type { Row } from '@crab-dev/rc-table';
import type { TableChange, TableServices } from './types.js';
import type { Dictionaries } from './dictionaries.js';
import { allowed, canEdit, checkRules, type CompiledColumns, empty, matches, read, write } from './protocol.js';

export const connect: unique symbol = Symbol('TablePro.controller');
export const internal: unique symbol = Symbol('TablePro.drafts');
type Errors = Record<string, string>;
type Patch = Record<string, unknown>;
type Draft = { original: Row; changes: Patch; inputs: Set<string> };
type History = Map<Key, Draft | undefined>;
type View = {
    schema: CompiledColumns;
    rows(): Row[];
    services: TableServices;
    cache: Dictionaries;
    writable(name: string): boolean;
    apply(rows: Row[]): void;
    local?: boolean;
};

export interface TableController {
    readonly dirty: boolean;
    readonly saving: boolean;
    readonly error: Error | null;
    getDefaults(): Patch;
    getValue(id: Key, name: string): unknown;
    setValue(id: Key, name: string, value: unknown): boolean;
    setValues(id: Key, values: Patch): boolean;
    getChanges(): TableChange[];
    getErrors(id: Key): Errors;
    validate(id?: Key): Promise<boolean>;
    save(): Promise<boolean>;
    undo(): boolean;
    redo(): boolean;
    reset(): void;
}

export interface TableProInstance extends TableController {
    [connect](view: View): () => void;
    [internal]: {
        project<T extends Row>(rows: T[]): T[];
        change(batch: TableChange[], trigger: 'blur' | 'change'): boolean;
        feedback(): string;
    };
}

function apply(row: Row, changes: Patch): Row {
    let data = row.dataRef;
    for (const [name, value] of Object.entries(changes)) data = write(data, name, value);
    return { ...row, dataRef: data };
}

function modify(view: View, row: Row, existing: Draft | undefined, values: Patch): Draft | undefined {
    const { schema, cache } = view;
    const inputs = new Set(existing?.inputs);
    const changes = { ...existing?.changes };
    let current = schema.project(apply(row, changes));
    const touched = new Set<string>();
    function set(name: string, value: unknown) {
        const target = schema.fields.get(name);
        if (!target || target.compute || !allowed(row, name) || target.edit && !canEdit(target, current)) {
            throw new Error('字段不可写入 · ' + name);
        }
        if (Object.is(read(current.dataRef, name), value)) return;
        touched.add(name);
        current = { ...current, dataRef: write(current.dataRef, name, value) };
        if (Object.is(read(row.dataRef, name), value)) {
            delete changes[name];
            inputs.delete(name);
        } else changes[name] = value;
    }
    for (const [name, value] of Object.entries(values)) {
        const col = schema.fields.get(name);
        if (!col || !canEdit(col, current) || !view.writable(name)) throw new Error('字段不可编辑 · ' + name);
        if (col.dict && !empty(value) && !cache.read(col.dict, current.dataRef).options().some(o => !o.disabled && o.value === value)) {
            throw new Error('请先选择有效的' + col.title);
        }
        inputs.add(name);
        set(name, value);
    }
    for (const col of schema.order) {
        if (!touched.has(col.name) || typeof col.edit !== 'object') continue;
        for (const link of col.edit.linkage ?? []) {
            if (!matches(link.when, current.dataRef)) continue;
            for (const target of link.clear ?? []) set(target, null);
            for (const [target, param] of Object.entries(link.set ?? {})) {
                if (param && typeof param === 'object' && 'option' in param) {
                    const option = col.dict && cache.read(col.dict, current.dataRef).options()
                        .find(item => item.value === read(current.dataRef, col.name));
                    set(target, read(option, param.option) ?? null);
                } else set(target, param && typeof param === 'object' ? read(current.dataRef, param.field) : param);
            }
        }
    }
    return Object.keys(changes).length ? { original: existing?.original ?? row, changes, inputs } : undefined;
}

export function useTablePro(): TableProInstance {
    let view: View | undefined;
    const drafts = new Map<Key, Draft>();
    const errors = new Map<Key, Errors>();
    const undo: History[] = [];
    const redo: History[] = [];
    const checks = new Map<Key, AbortController>();
    const [revision, publish] = useCell(0);
    const [alert, report] = useCell<Error | null>(null);
    const [saving, setSaving] = useCell(false);
    const [errorRevision, publishErrors] = useCell(0);
    const [connected, setConnected] = useCell<View | undefined>(undefined);
    let saveRequest: AbortController | undefined;
    const notify = () => publish(n => n + 1);
    const fail = (reason: unknown) => report(reason instanceof Error ? reason : new Error(String(reason)));
    let previous: Row[] | undefined;
    const index = new Map<Key, number>();
    const changed = new Set<Key>();
    let projected: { rows: Row[]; result: Row[] } | undefined;
    function find(id: Key) {
        const rows = view?.rows();
        if (rows !== previous) {
            index.clear();
            rows?.forEach((row, i) => index.set(row.id, i));
            previous = rows;
        }
        const position = index.get(id);
        return position === undefined ? drafts.get(id)?.original : rows?.[position];
    }
    function project<T extends Row>(row: T, schema: View['schema']): T {
        const draft = drafts.get(row.id);
        return schema.project(draft ? { ...row, dataRef: apply(row, draft.changes).dataRef } : row);
    }
    function clear() {
        for (const check of checks.values()) check.abort();
        checks.clear();
        drafts.clear();
        projected = undefined;
        changed.clear();
        errors.clear();
        undo.length = redo.length = 0;
        report(null);
        publishErrors(n => n + 1);
        notify();
    }
    function restore(batch: History, reverse: History[]) {
        const inverse: History = new Map();
        for (const [id, draft] of batch) {
            changed.add(id);
            inverse.set(id, drafts.get(id));
            if (draft) drafts.set(id, draft);
            else drafts.delete(id);
            checks.get(id)?.abort();
            errors.delete(id);
        }
        reverse.push(inverse);
        report(null);
        publishErrors(n => n + 1);
        notify();
    }
    function replay(from: History[], to: History[]) {
        const batch = from.at(-1);
        if (!view || saving() || !batch) return false;
        for (const [id, draft] of batch) {
            const row = find(id);
            if (!row || [...Object.keys(draft?.changes ?? {}), ...Object.keys(drafts.get(id)?.changes ?? {})]
                .some(name => !allowed(row, name))) return false;
        }
        from.pop();
        restore(batch, to);
        return true;
    }
    async function check(id: Key, trigger: 'change' | 'blur' | 'submit') {
        const current = view;
        const base = find(id);
        if (!current || !base) return false;
        checks.get(id)?.abort();
        const request = new AbortController();
        checks.set(id, request);
        const { signal } = request;
        const row = project(base, current.schema);
        const problems: Errors = {};
        try {
            const draft = drafts.get(id);
            for (const name of Object.keys(draft?.changes ?? {})) {
                const col = current.schema.fields.get(name);
                if (!col || !allowed(base, name) || (draft?.inputs.has(name) && (!current.writable(name) || !canEdit(col, row)))) {
                    problems[name] = '没有编辑权限';
                }
            }
            for (const col of current.schema.order) {
                if (!canEdit(col, row)) continue;
                const field = col.name;
                const rules = typeof col.edit === 'object' ? col.edit.rules ?? [] : [];
                const value = read(row.dataRef, field);
                const issue = checkRules(rules, value, row.dataRef);
                if (issue) { problems[field] = issue; continue; }
                if (col.dict && !empty(value) && trigger === 'submit') {
                    const entries = current.cache.read(col.dict, row.dataRef);
                    await entries.ready;
                    if (signal.aborted) return false;
                    if (!entries.options().some(o => o.value === value && !o.disabled)) problems[field] = entries.error() || '选项无效';
                }
                for (const rule of rules) {
                    if (!rule.validator || !matches(rule.when, row.dataRef) || empty(value)) continue;
                    if (trigger !== 'submit' && rule.trigger !== 'change' && rule.trigger !== trigger) continue;
                    if (!current.services.validate) throw new Error('缺少校验接口 ' + rule.validator);
                    const result = await current.services.validate({ validator: rule.validator, rowId: id, field, value, dataRef: row.dataRef }, signal);
                    if (signal.aborted) return false;
                    if (!result.valid) {
                        problems[field] = result.message || rule.message || '校验失败';
                        break;
                    }
                }
            }
            if (signal.aborted) return false;
            if (Object.keys(problems).length) errors.set(id, problems);
            else errors.delete(id);
            publishErrors(n => n + 1);
            return !errors.has(id);
        } catch (reason) {
            if (!signal.aborted) fail(reason);
            return false;
        } finally {
            if (checks.get(id) === request) checks.delete(id);
        }
    }
    function change(batch: TableChange[], trigger: 'change' | 'blur') {
        if (!view || saving() || !batch.length) return false;
        const staged: History = new Map();
        try {
            for (const { rowId, changes } of batch) {
                const row = find(rowId);
                if (!row) throw new Error('记录不存在 ' + String(rowId));
                staged.set(rowId, modify(view, row, drafts.get(rowId), changes));
            }
        } catch (reason) { fail(reason); return false; }
        restore(staged, undo);
        redo.length = 0;
        for (const id of staged.keys()) void check(id, trigger);
        return true;
    }
    const table: TableProInstance = {
        get dirty() { revision(); return drafts.size > 0; },
        get saving() { return saving(); },
        get error() { return alert(); },
        getErrors(id) { errorRevision(); return { ...errors.get(id) }; },
        getDefaults() {
            let defaults = {};
            for (const col of connected()?.schema.order ?? []) {
                if (typeof col.edit === 'object' && col.edit.defaultValue !== undefined) defaults = write(defaults, col.name, col.edit.defaultValue);
            }
            return defaults;
        },
        getValue(id, name) {
            revision();
            const row = find(id);
            const current = connected();
            return current && row ? read(project(row, current.schema).dataRef, name) : undefined;
        },
        getChanges() {
            revision();
            return Array.from(drafts, ([rowId, draft]) => ({ rowId, changes: { ...draft.changes } }));
        },
        setValue: (id, name, value) => change([{ rowId: id, changes: { [name]: value } }], 'change'),
        setValues: (id, changes) => change([{ rowId: id, changes }], 'change'),
        undo: () => replay(undo, redo),
        redo: () => replay(redo, undo),
        reset() { if (!saving()) clear(); },
        async validate(id) {
            if (!view) return false;
            report(null);
            const ids = id === undefined ? [...drafts.keys()] : [id];
            const results = await Promise.all(ids.map(key => check(key, 'submit')));
            return results.every(Boolean);
        },
        async save() {
            if (!view || saving()) return false;
            if (!drafts.size) return true;
            const current = view;
            const request = new AbortController();
            saveRequest = request;
            setSaving(true);
            try {
                if (!await table.validate() || request.signal.aborted) return false;
                if (current.services.save) await current.services.save(table.getChanges(), request.signal);
                else if (!current.local) throw new Error('缺少批量保存接口');
                if (request.signal.aborted) return false;
                current.apply(current.rows().map(row => project(row, current.schema)));
                clear();
                return true;
            } catch (reason) {
                if (!request.signal.aborted) fail(reason);
                return false;
            } finally {
                if (request === saveRequest) { saveRequest = undefined; setSaving(false); }
            }
        },
        [internal]: {
            change,
            project<T extends Row>(rows: T[]): T[] {
                revision();
                const current = connected();
                if (!current || !drafts.size && !current.schema.hasComputed) {
                    projected = undefined;
                    changed.clear();
                    return rows;
                }
                // Reordering, refreshing or changing the schema starts a new
                // snapshot. Edits and history only invalidate affected rows.
                let result: T[];
                if (projected?.rows === rows && previous === rows) {
                    if (!changed.size) return projected.result as T[];
                    result = projected.result.slice() as T[];
                    for (const id of changed) {
                        const i = index.get(id);
                        if (i !== undefined) result[i] = project(rows[i], current.schema);
                    }
                } else {
                    result = rows.map(row => project(row, current.schema));
                }
                projected = { rows, result };
                changed.clear();
                return result;
            },
            feedback() {
                errorRevision();
                const first = errors.entries().next().value;
                if (!first) return alert()?.message ?? '';
                const [id, fields] = first;
                const name = Object.keys(fields)[0];
                return String(id) + ' · ' + (view?.schema.fields.get(name)?.title ?? name) + ' · ' + fields[name];
            },
        },
        [connect](next) {
            view = next;
            setConnected(next);
            return () => {
                saveRequest?.abort();
                saveRequest = undefined;
                setSaving(false);
                view = undefined;
                previous = undefined;
                index.clear();
                setConnected(undefined);
                clear();
            };
        },
    };
    // Prop forwarding must not subscribe the owning component to controller state.
    for (const key of ["dirty", "saving", "error"]) Object.defineProperty(table, key, { enumerable: false });
    return table;
}
