import { Decimal } from 'decimal.js';
import { getDataValueAccessor, type Row } from '@crab-dev/rc-table';
import type { ColumnRule, Condition, ColumnCompute, ProtocolColumnType, TablePermissions } from './types.js';
import { validateColumn } from './schema.js';

export function read(data: unknown, path: string): unknown { return getDataValueAccessor(path).get(data); }
export function empty(value: unknown): boolean { return value == null || typeof value === 'string' && !value.trim(); }
export function permissions(row: Row): TablePermissions | undefined {
    return Reflect.get(row, 'permissions');
}
export function allowed(row: Row, name: string): boolean {
    const rights = permissions(row);
    return rights?.edit !== false && rights?.fields?.[name]?.edit !== false;
}
export function matches(condition: Condition | undefined, data: unknown): boolean {
    if (!condition) return true;
    if ('all' in condition) return condition.all.every(c => matches(c, data));
    if ('any' in condition) return condition.any.some(c => matches(c, data));
    if ('not' in condition) return !matches(condition.not, data);
    const value = read(data, condition.field);
    if ('eq' in condition) return value === condition.eq;
    if ('ne' in condition) return value !== condition.ne;
    if ('empty' in condition) return empty(value) === condition.empty;
    if ('in' in condition) return condition.in.some(v => v === value);
    if ('notIn' in condition) return !condition.notIn.some(v => v === value);
    if (empty(value)) return false;
    if ('gt' in condition) return Number(value) > condition.gt;
    if ('gte' in condition) return Number(value) >= condition.gte;
    if ('lt' in condition) return Number(value) < condition.lt;
    return Number(value) <= condition.lte;
}
export function canEdit(column: ProtocolColumnType, row: Row): boolean {
    const edit = column.edit ?? column.editable;
    return !!edit && !column.compute && allowed(row, column.name)
        && (typeof edit === 'boolean' || matches(edit.when, row.dataRef));
}
export function checkRules(rules: ColumnRule[], value: unknown, data: unknown): string | undefined {
    for (const rule of rules) {
        if (!matches(rule.when, data)) continue;
        if (empty(value)) {
            if (rule.required) return rule.message || '请填写必填项';
            continue;
        }
        for (const key of ['min', 'max'] as const) {
            const limit = rule[key];
            if (limit == null) continue;
            const bound = typeof limit === 'number' ? limit : read(data, limit.field);
            if (empty(bound) || !Number.isFinite(Number(bound)) || !Number.isFinite(Number(value))
                || (key === 'min' ? Number(value) < Number(bound) : Number(value) > Number(bound))) {
                return rule.message || (key === 'min' ? '最小值为 ' : '最大值为 ') + String(bound);
            }
        }
    }
}

function numeric(value: unknown): boolean {
    return typeof value === 'number' ? Number.isFinite(value)
        : typeof value === 'string' && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim()) && Number.isFinite(Number(value));
}

export function calculate(config: ColumnCompute, data: unknown): string | number | null {
    const values = config.fields.map(field => read(data, field));
    if (config.op === 'concat') return values.join('');
    if (values.some(value => !numeric(value))) return null;
    let result = new Decimal(String(values[0]).trim());
    for (const value of values.slice(1)) {
        const operand = new Decimal(String(value).trim());
        if (config.op === 'multiply') result = result.times(operand);
        if (config.op === 'add') result = result.plus(operand);
        if (config.op === 'subtract') result = result.minus(operand);
        if (config.op === 'divide') {
            if (operand.isZero()) return null;
            result = result.div(operand);
        }
    }
    if (config.scale != null) result = result.toDecimalPlaces(config.scale, Decimal.ROUND_HALF_UP);
    return result.toNumber();
}
export function aggregate(method: ProtocolColumnType['summary'], values: unknown[]): number | null {
    const present = values.filter(v => !empty(v));
    if (method === 'count') return present.length;
    const numbers = present.filter(numeric).map(v => new Decimal(String(v).trim()));
    if (!numbers.length) return null;
    const result = numbers.reduce((a, b) => method === 'min' ? Decimal.min(a, b)
        : method === 'max' ? Decimal.max(a, b) : a.plus(b));
    return (method === 'avg' ? result.div(numbers.length) : result).toNumber();
}

// Copy just the path being edited. The query snapshot remains the reset baseline.
export function write(data: unknown, path: string, value: unknown): Record<string, unknown> {
    const keys = path.replace(/^\$\./, '').split('.');
    function copy(input: unknown, i: number): Record<string, unknown> {
        const next: Record<string, unknown> = input && typeof input === 'object' ? { ...input } : {};
        const key = keys[i];
        next[key] = i === keys.length - 1 ? value : copy(next[key], i + 1);
        return next;
    }
    return copy(data, 0);
}

export interface CompiledColumns {
    fields: Map<string, ProtocolColumnType>;
    order: ProtocolColumnType[];
    project<T extends Row>(row: T): T;
    hasComputed: boolean;
    managed: boolean;
}
export function compileColumns(columns: ProtocolColumnType[]): CompiledColumns {
    const fields = new Map<string, ProtocolColumnType>();
    const names = new Map<string, string>();
    const edges = new Map<string, Set<string>>();
    function edge(from: string, to: string) {
        const targets = edges.get(from) ?? new Set();
        targets.add(to);
        edges.set(from, targets);
    }
    function visit(items: ProtocolColumnType[]) {
        if (!Array.isArray(items)) throw new Error('columns 必须是数组');
        for (const col of items) {
            validateColumn(col);
            const key = col.name.replace(/^\$\./, '');
            if (names.has(key)) throw new Error('重复列名 ' + col.name);
            names.set(key, col.name);
            if (col.children) { visit(col.children); continue; }
            fields.set(col.name, col);

            if (typeof col.edit === 'object') {
                for (const link of col.edit.linkage ?? []) {
                    for (const name of [...link.clear ?? [], ...Object.keys(link.set ?? {})]) edge(col.name, name);
                }
            }
        }
    }
    visit(columns);
    for (const col of fields.values()) {
        for (const field of col.compute?.fields ?? []) {
            const from = names.get(field.replace(/^\$\./, ''));
            if (from) edge(from, col.name);
        }
    }
    const order: ProtocolColumnType[] = [];
    const visiting = new Set<string>();
    const done = new Set<string>();
    function sort(name: string) {
        if (done.has(name)) return;
        if (visiting.has(name)) throw new Error('循环依赖 ' + name);
        visiting.add(name);
        for (const target of edges.get(name) ?? []) {
            if (!fields.has(target)) throw new Error('联动目标不存在 ' + target);
            sort(target);
        }
        visiting.delete(name);
        done.add(name);
        const col = fields.get(name);
        if (col) order.push(col);
    }
    for (const name of fields.keys()) sort(name);
    order.reverse();
    const computed = order.filter(c => c.compute);
    function project<T extends Row>(row: T): T {
        let dataRef = row.dataRef;
        for (const col of computed) {
            const value = calculate(col.compute!, dataRef);
            if (value !== read(dataRef, col.name)) dataRef = write(dataRef, col.name, value);
        }
        return dataRef === row.dataRef ? row : { ...row, dataRef };
    }
    return { fields, order, project, hasComputed: computed.length > 0,
        managed: order.some(col => col.edit !== undefined || !!col.compute || !!col.dict) };
}
