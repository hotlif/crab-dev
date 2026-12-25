import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType, type TableChange } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '单元格编辑 · 配送备注',
    description: '10,000 张配送单。双击「南门卸货」修改备注。Enter、Tab 或失焦写入草稿，Esc 放弃当前输入。可连续修改多行，再点「保存备注」批量提交并重新查询。订单号和目的地只读。',
};

const columns: ProtocolColumnType[] = [
    { name: 'order', dataType: 'text', title: '配送单', width: 128 },
    { name: 'store', dataType: 'text', title: '目的地', width: 120 },
    { name: 'note', title: '配送备注', width: 260, dataType: 'text',
        edit: { props: { 'aria-label': '配送备注', maxLength: 60 }, rules: [{ required: true, message: '请填写配送备注' }] } },
];

export default function Demo() {
    const orders = [
        { id: 31, dataRef: { order: 'PS-0631', store: '滨江店', note: '南门卸货' } },
        { id: 32, dataRef: { order: 'PS-0632', store: '湖滨店', note: '到店前十分钟来电' } },
        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 33 + i, dataRef: {
            order: 'PS-' + String(633 + i).padStart(4, '0'),
            store: ['西溪', '江南', '钱塘', '城东'][i % 4] + (1 + Math.floor(i / 4) % 48) + '店',
            note: ['使用地下货梯', '请核对冷藏箱封签', '卸货前登记车牌'][i % 3],
        } })),
    ];
    const table = useTablePro();
    const [message, show] = useCell('双击配送备注开始编辑');
    const source = useTableDataSource({
        query: async () => structuredClone(orders),
        async save(changes: TableChange[]) {
            for (const change of changes) {
                const order = orders[Number(change.rowId) - 31];
                if (order) Object.assign(order.dataRef, change.changes);
            }
        },
    });
    async function submit() {
        if (!await table.save()) return;
        await source.query();
        show('配送备注已保存');
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section style={{ width: '100%', minWidth: 0 }}>
            <Button appearance="primary" disabled={!table.dirty || table.saving} onClick={submit}>保存备注</Button>
            <output>{() => table.dirty ? table.getChanges().length + ' 行待保存' : message()}</output>
            <TablePro editType="cell" columns={columns} table={table} dataSource={source}
                sideBar={false} style={{ width: '100%', height: '340px' }} />
        </section>
    </DataType>;
}
