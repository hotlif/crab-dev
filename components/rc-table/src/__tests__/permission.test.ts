import { expect, it } from '@crab-dev/wake/test';
import { getPasteRecords } from '../clipboard.js';

it('respects per-row edit restrictions when pasting across rows', () => {
    const rows = [1, 2].map(id => ({ id, dataRef: { qty: 0 } }));
    const records = getPasteRecords('1\n2', 0, 0, rows, [{
        name: 'qty', title: '数量', editRender: () => null, canEdit: row => row.id === 2,
    }], () => false, 'batch');
    expect(records.map(record => record.rowId)).toEqual([2]);
});
