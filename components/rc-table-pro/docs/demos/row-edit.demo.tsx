import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType, type TableChange } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '行编辑 · 门店收货信息',
    description: '10,000 家收货门店。双击门店所在行，同时修改联系人和电话。点「取消」丢弃本行输入，点「确定」校验并保存。重新查询可核对内存接口中的记录。',
};

const columns: ProtocolColumnType[] = [
    { name: 'store', dataType: 'text', title: '门店', width: 110 },
    { name: 'contact', title: '收货联系人', width: 160, dataType: 'text',
        edit: { props: { 'aria-label': '收货联系人' }, rules: [{ required: true, message: '请填写联系人' }] } },
    { name: 'phone', title: '收货电话', width: 210, dataType: 'text',
        edit: { props: { 'aria-label': '收货电话', inputMode: 'tel' }, rules: [{ required: true, message: '请填写电话' }] } },
];

export default function Demo() {
    const stores = [
        { id: 71, dataRef: { store: '滨江店', contact: '顾宁', phone: '0571-88005136' } },
        { id: 72, dataRef: { store: '湖滨店', contact: '林青', phone: '0571-88007216' } },
        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 73 + i, dataRef: {
            store: ['拱墅', '西湖', '钱塘', '萧山'][i % 4] + (1 + Math.floor(i / 4)) + '店',
            contact: ['何苗', '范青', '李欣', '周彤', '严谨'][i % 5],
            phone: '0571-' + (88100000 + i),
        } })),
    ];
    const table = useTablePro();
    const [message, show] = useCell('双击一行修改收货信息');
    const [editing, setEditing] = useCell(false);
    const source = useTableDataSource({
        query: async () => structuredClone(stores),
        async save(changes: TableChange[]) {
            for (const change of changes) {
                const store = stores[Number(change.rowId) - 71];
                if (store) Object.assign(store.dataRef, change.changes);
            }
        },
    });
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section style={{ width: '100%', minWidth: 0 }}>
            <Button disabled={editing() || source.loading || table.saving} onClick={async () => {
                await source.query();
                show('已读取最新收货信息');
            }}>重新查询</Button>
            <output>{message()}</output>
            <TablePro editType="row" columns={columns} table={table} dataSource={source}
                onEditingRowIdChange={id => setEditing(id != null)}
                onRowCommit={async (id, changes) => {
                    if (!Object.keys(changes).length) return;
                    if (!await table.save()) return { message: table.error?.message ?? '保存失败，请重试' };
                    show(stores.find(row => row.id === id)?.dataRef.store + '收货信息已保存');
                }}
                sideBar={false} style={{ width: '100%', height: '340px' }} />
        </section>
    </DataType>;
}
