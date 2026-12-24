import { expect, it } from '@crab-dev/wake/test';
import type { DataTypeItem } from '@crab-dev/rc-data-type';
import type { Row } from '@crab-dev/rc-table';
import { transformColumns } from '../util.js';

it('shares paste conversion only with editable leaves, including in column groups', () => {
    const parsePaste = (text: string) => Number(text);
    const item: DataTypeItem<Row> = {
        name: 'price', editor: () => null, extensions: { table: { parsePaste } },
    };
    const entries = new Map([[item.name, item]]);
    const registry = { entries, get: (name: string) => entries.get(name) };
    const column = { name: '$.price', title: '价格', dataType: 'price' };
    const columns = [{ ...column, children: [column, { ...column, name: '$.cost', editable: true }] }];
    const [group] = transformColumns(columns, registry, false);
    expect(group.children?.[0].parsePaste).toBeUndefined();
    expect(group.children?.[1].parsePaste).toBe(parsePaste);
    expect(transformColumns(columns, registry, true)[0].children?.[1].parsePaste).toBeUndefined();
});

it('reads edit.when and never overrides a permission denial', () => {
    const item: DataTypeItem<Row> = { name: 'qty', editor: () => null };
    const entries = new Map([[item.name, item]]);
    const registry = { entries, get: (name: string) => entries.get(name) };
    const [column] = transformColumns<Row>([{ name: 'quantity', title: '数量', dataType: 'qty',
        edit: { when: { field: 'status', eq: 'draft' }, rules: [{ min: 1 }] },
    }], registry, false);
    const row = { id: 1, dataRef: { status: 'draft' } };
    const locked = { ...row, permissions: { fields: { quantity: { edit: false } } } };
    expect(typeof column.editRender).toBe('function');
    expect(column.canEdit?.(row)).toBe(true);
    expect(column.canEdit?.(locked)).toBe(false);
    expect(column.canEdit?.({ ...row, dataRef: { status: 'approved' } })).toBe(false);
    expect(Boolean(column.validatePaste?.(0, row))).toBe(true);
});
