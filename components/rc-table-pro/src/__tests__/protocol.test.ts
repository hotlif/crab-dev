import { expect, it } from '@crab-dev/wake/test';
import { renderHook } from '@crab-dev/wake/test/dom';
import { compileColumns, matches, checkRules } from '../protocol.js';
import { useTablePro, connect, internal } from '../useTablePro.js';
import { createDictionaries } from '../dictionaries.js';
import type { ProtocolColumnType, TableServices } from '../types.js';

const columns: ProtocolColumnType[] = [
    { name: 'product', title: '商品', dataType: 'select', dict: [{ label: '水', value: 'W', price: 0.1 }],
        edit: { linkage: [{ set: { price: { option: 'price' } } }] } },
    { name: 'amount', title: '金额', dataType: 'money', compute: { op: 'multiply', fields: ['price', 'qty'], scale: 2 } },
    { name: 'price', title: '单价', dataType: 'money', edit: true },
    { name: 'qty', title: '数量', dataType: 'number', edit: { defaultValue: 3, rules: [{ min: 1 }, { validator: 'stock' }] } },
];
it('rejects executable props, unrecognized rules, unsafe paths and cyclic dependencies', () => {
    for (const edit of [{ props: { onClick: 'run' } }, { rules: [{ unknown: true }] }, { when: { field: 'x', script: 'x' } }]) {
        expect(() => compileColumns(JSON.parse(JSON.stringify([{ ...columns[2], edit }])))).toThrow();
    }
    expect(() => compileColumns([{ ...columns[2], name: '__proto__.x' }])).toThrow();
    expect(() => compileColumns([...columns, columns[1]])).toThrow();
    expect(() => compileColumns([{ ...columns[2], edit: { linkage: [{ clear: ['qty'] }] } },
        { ...columns[3], edit: { linkage: [{ clear: ['price'] }] } }])).toThrow();
});
it('checks nested conditions and cross-field limits against the current draft', () => {
    const row = { status: 'draft', max: 4 };
    expect(matches({ all: [{ field: 'status', in: ['draft'] }, { not: { field: 'max', lt: 1 } }] }, row)).toBe(true);
    expect(checkRules([{ max: { field: 'max' }, message: '超量' }], 5, row)).toBe('超量');
    expect(checkRules([{ required: true }], 0, row)).toBeUndefined();
});
it('coalesces remote dictionaries by parameters and cancels on release', async () => {
    const calls: AbortSignal[] = [];
    const cache = createDictionaries({ dict: async (_, signal) => { calls.push(signal); return [{ label: '南站', value: 1 }]; } });
    const dict = { name: 'city', params: { province: { field: 'province' } } };
    const a = cache.read(dict, { province: 1 });
    expect(cache.read(dict, { province: 1 })).toBe(a);
    expect(cache.read(dict, { province: 2 }) === a).toBe(false);
    await a.ready;
    expect(a.options()[0].value).toBe(1);
    expect(calls.length).toBe(2);
    cache.dispose();
    expect(calls[0].aborted).toBe(true);
});
async function setup(services: TableServices) {
    const { result } = await renderHook(() => useTablePro());
    const table = result.current;
    let rows = [{ id: 1, dataRef: { product: '', qty: 3, price: 2 } }];
    const disconnect = table[connect]({ schema: compileColumns(columns), rows: () => rows, services,
        cache: createDictionaries(services), writable: () => true, apply: next => { rows = next as typeof rows; } });
    return { table, disconnect };
}
it('applies linked values, exact decimals, undo, reset, and keeps rejected drafts', async () => {
    let valid = false;
    const { table } = await setup({ validate: async () => ({ valid, message: '库存不足' }),
        save: async () => { throw new Error('订单已锁定'); } });
    expect(table.getDefaults()).toEqual({ qty: 3 });
    expect(table.setValue(1, 'product', 'W')).toBe(true);
    expect(table.getValue(1, 'amount')).toBe(0.3);
    table.undo();
    expect(table.getValue(1, 'amount')).toBe(6);
    table.redo();
    expect(await table.save()).toBe(false);
    expect(table.getErrors(1).qty).toBe('库存不足');
    valid = true;
    expect(await table.save()).toBe(false);
    expect(table.error?.message).toBe('订单已锁定');
    expect(table.dirty).toBe(true);
    table.reset();
    expect(table.dirty).toBe(false);
    expect(table.getValue(1, 'price')).toBe(2);
});

it('orders computed columns across equivalent field paths and rejects malformed layouts', () => {
    const c = { ...columns[1], name: '$.amount' };
    const total = { ...columns[1], name: 'total', compute: { op: 'add' as const, fields: ['amount', 'tax'] } };
    const schema = compileColumns([c, total]);
    const project = (price: unknown) => schema.project({ id: 1, dataRef: { price, qty: 2, tax: 1 } }).dataRef;
    expect(project(' 10 ')).toMatchObject({ amount: 20, total: 21 });
    expect(project(true)).toMatchObject({ amount: null, total: null });
    expect(() => compileColumns(JSON.parse('[{"name":"n","title":"n","dataType":"text","align":42}]'))).toThrow();
});

it('discards a late validator reply after a second edit', async () => {
    let resolve!: (result: { valid: boolean }) => void;
    const slow = new Promise<{ valid: boolean }>(done => { resolve = done; });
    const signals: AbortSignal[] = [];
    const { table, disconnect } = await setup({ validate: async ({ value }, signal) => {
        signals.push(signal);
        return value === 4 ? slow : { valid: true };
    } });
    table.setValue(1, 'qty', 4);
    const stale = table.validate();
    table.setValue(1, 'qty', 5);
    expect(await table.validate()).toBe(true);
    expect(signals[0].aborted).toBe(true);
    resolve({ valid: false });
    expect(await stale).toBe(false);
    expect(table.getErrors(1)).toEqual({});
    disconnect();
});

it('keeps direct and linked changes atomic when field access is denied', async () => {
    const { result } = await renderHook(() => useTablePro());
    const table = result.current;
    const rows = [{ id: 1, dataRef: { product: '', qty: 3, price: 2 }, permissions: { fields: { price: { edit: false } } } }];
    const disconnect = table[connect]({ schema: compileColumns(columns), rows: () => rows, services: {},
        cache: createDictionaries({}), writable: () => true, apply: () => {} });
    expect(table.setValue(1, 'price', 8)).toBe(false);
    expect(table.setValues(1, { qty: 10, product: 'W' })).toBe(false);
    expect(table.getValue(1, 'qty')).toBe(3);
    expect(table.getChanges()).toEqual([]);
    disconnect();
});

it('keeps untouched computed rows stable through edits and undo', async () => {
    const { result } = await renderHook(() => useTablePro());
    const table = result.current;
    const rows = Array.from({ length: 1000 }, (_, id) => ({ id, dataRef: { qty: 2, price: id, amount: -1 } }));
    table[connect]({ schema: compileColumns(columns), rows: () => rows, services: {},
        cache: createDictionaries({}), writable: () => true, apply() {} });
    const first = table[internal].project(rows);
    expect(table.setValue(3, 'price', 10)).toBe(true);
    const changed = table[internal].project(rows);
    expect(changed[3].dataRef.amount).toBe(20);
    expect(first[3].dataRef.amount).toBe(6);
    expect(changed[999]).toBe(first[999]);
    table.undo();
    const restored = table[internal].project(rows);
    expect(restored[3].dataRef.amount).toBe(6);
    expect(restored[999]).toBe(first[999]);
    expect(table[internal].project(rows.slice().reverse())[0].id).toBe(999);
});
