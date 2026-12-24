import type { Condition, DictionaryOption, ProtocolColumnType } from './types.js';

function assert(ok: unknown, part: string): asserts ok {
    if (!ok) throw new Error('无效的表格配置 · ' + part);
}
function object(value: unknown, keys?: string) {
    assert(value && typeof value === 'object' && !Array.isArray(value), keys ?? 'object');
    const names = Object.keys(value);
    if (keys) for (const name of names) assert(keys.split(' ').includes(name), name);
    return names;
}
const scalar = (v: unknown) => v === null || typeof v === 'string' || typeof v === 'boolean' || Number.isFinite(v);
const path = (v: unknown) => {
    assert(typeof v === 'string' && /^(?:\$\.)?[a-zA-Z_][\w$]*(?:\.[a-zA-Z_][\w$]*)*$/.test(v)
        && !v.split('.').some(k => ['constructor', '__proto__', 'prototype'].includes(k)), String(v));
};
function condition(c: Condition) {
    const keys = object(c, 'any all not field eq ne gt gte lt lte in notIn empty');
    if ('all' in c || 'any' in c) {
        const list = 'all' in c ? c.all : c.any;
        assert(keys.length === 1 && Array.isArray(list) && list.length, 'all/any');
        list.forEach(condition);
    } else if ('not' in c) {
        assert(keys.length === 1, 'not');
        condition(c.not);
    } else {
        path(c.field);
        assert(keys.length === 2, c.field);
        const op = keys.find(k => k !== 'field')!;
        const value = Reflect.get(c, op);
        assert(op === 'empty' ? typeof value === 'boolean' : op === 'in' || op === 'notIn'
            ? Array.isArray(value) && value.every(scalar) : op === 'eq' || op === 'ne' ? scalar(value) : Number.isFinite(value), op);
    }
}
export function validateOptions(options: DictionaryOption[]): void {
    assert(Array.isArray(options), 'dict');
    const seen = new Set<string>();
    for (const item of options) {
        const key = String(item.value);
        assert(typeof item.label === 'string' && (typeof item.value === 'string' || Number.isFinite(item.value))
            && key && !seen.has(key) && (item.disabled === undefined || typeof item.disabled === 'boolean'), 'dict.' + key);
        seen.add(key);
    }
}
function props(value: object) {
    const keys = object(value, 'placeholder precision min max step maxLength minLength allowClear disabled readOnly inputMode size aria-label autocomplete autoComplete');
    for (const key of keys) assert(scalar(Reflect.get(value, key)), key);
}
export function validateColumn(col: ProtocolColumnType): void {
    object(col, 'name title align hidden width minWidth maxWidth fixed filterable children dataType editable props filterCellClassName sortable resizable selectable edit compute dict summary');
    path(col.name);
    assert(typeof col.title === 'string', col.name);
    for (const flag of [col.hidden, col.editable, col.resizable, col.sortable, col.selectable]) {
        assert(flag === undefined || typeof flag === 'boolean', col.name);
    }
    if (col.align !== undefined) {
        const sides = Array.isArray(col.align) ? col.align : [col.align];
        assert(sides.length && sides.every(side => ['left', 'center', 'right'].includes(side)), 'align');
    }
    if (col.fixed !== undefined) assert(['left', 'right'].includes(col.fixed), 'fixed');
    if (col.filterable !== undefined && typeof col.filterable !== 'boolean') {
        object(col.filterable, 'placeholder');
        assert(col.filterable.placeholder === undefined || typeof col.filterable.placeholder === 'string', 'filterable');
    }
    for (const size of [col.width, col.minWidth, col.maxWidth]) assert(size === undefined || Number.isFinite(size) && size > 0, 'width');
    assert((col.minWidth ?? 0) <= (col.maxWidth ?? Infinity), 'minWidth');
    if (col.children !== undefined) {
        assert(Array.isArray(col.children) && col.children.length && !col.edit && !col.compute && !col.dict, 'children');
        return;
    }
    assert(typeof col.dataType === 'string' && col.dataType.length, col.name + '.dataType');
    if (col.props !== undefined) props(col.props);
    if (col.summary !== undefined) assert(['sum','avg','min','max','count'].includes(col.summary), 'summary');
    if (col.dict !== undefined) {
        if (Array.isArray(col.dict)) validateOptions(col.dict);
        else if (typeof col.dict === 'string') assert(col.dict.length, 'dict');
        else {
            object(col.dict, 'name params');
            assert(typeof col.dict.name === 'string' && col.dict.name.length, 'dict.name');
            if (col.dict.params !== undefined) object(col.dict.params);
            for (const [key, param] of Object.entries(col.dict.params ?? {})) {
                path(key);
                if (param && typeof param === 'object') { object(param, 'field'); path(param.field); }
                else assert(scalar(param), key);
            }
        }
    }
    if (col.compute !== undefined) {
        const c = col.compute;
        object(c, 'op fields scale');
        assert(!col.edit && !col.editable && ['add','subtract','multiply','divide','concat'].includes(c.op), 'compute');
        assert(Array.isArray(c.fields) && c.fields.length, 'fields');
        c.fields.forEach(path);
        if (c.scale !== undefined) assert(Number.isInteger(c.scale) && c.scale >= 0 && c.scale <= 20, 'scale');
    }
    const edit = col.edit;
    if (edit === undefined || typeof edit === 'boolean') return;
    object(edit, 'when props rules defaultValue linkage');
    if (edit.when !== undefined) condition(edit.when);
    if (edit.props !== undefined) props(edit.props);
    if (edit.defaultValue !== undefined) assert(scalar(edit.defaultValue), 'defaultValue');
    if (edit.rules !== undefined) assert(Array.isArray(edit.rules), 'rules');
    for (const rule of edit.rules ?? []) {
        const keys = object(rule, 'required when min max message validator trigger');
        assert(keys.some(k => ['required','min','max','validator'].includes(k)), 'rules');
        if (rule.when !== undefined) condition(rule.when);
        if (rule.required !== undefined) assert(typeof rule.required === 'boolean', 'required');
        if (rule.validator !== undefined) assert(typeof rule.validator === 'string' && rule.validator.trim(), 'validator');
        if (rule.message !== undefined) assert(typeof rule.message === 'string', 'message');
        if (rule.trigger !== undefined) assert(['change','blur','submit'].includes(rule.trigger), 'trigger');
        for (const limit of [rule.min, rule.max]) {
            if (limit === undefined || Number.isFinite(limit)) continue;
            object(limit, 'field');
            path(Reflect.get(Object(limit), 'field'));
        }
    }
    if (edit.linkage !== undefined) assert(Array.isArray(edit.linkage), 'linkage');
    for (const link of edit.linkage ?? []) {
        object(link, 'when set clear');
        if (link.when !== undefined) condition(link.when);
        if (link.clear !== undefined) { assert(Array.isArray(link.clear), 'clear'); link.clear.forEach(path); }
        if (link.set !== undefined) object(link.set);
        for (const [key, ref] of Object.entries(link.set ?? {})) {
            path(key);
            if (scalar(ref)) continue;
            assert(object(ref, 'option field').length === 1, key);
            if (ref && typeof ref === 'object') path('option' in ref ? ref.option : ref.field);
        }
    }
}
