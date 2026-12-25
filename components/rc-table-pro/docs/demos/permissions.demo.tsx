import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '配送备注 · 行权限、字段权限与条件编辑',
    description: '在 10,000 张运单中双击前四行备注试写。第一单允许修改，第二单已发货，第三单由总部锁定备注，第四单整行归档。按钮演示同一套限制也会检查程序写入。',
};

const columns: ProtocolColumnType[] = [
    { name: 'no', title: '运单', dataType: 'text', width: 120 },
    { name: 'status', title: '状态', dataType: 'text', width: 112 },
    { name: 'note', title: '配送备注', dataType: 'text', width: 208,
        edit: { when: { field: 'status', eq: '待发货' }, props: { maxLength: 40, 'aria-label': '配送备注' } } },
];
export default function Demo() {
    const table = useTablePro();
    const [feedback, show] = useCell('前四单中仅第一单可修改');
    const source = useTableDataSource([
        { id: 1, dataRef: { no: 'HZ-718', status: '待发货', note: '到店前请致电' } },
        { id: 2, dataRef: { no: 'HZ-719', status: '已发货', note: '当面签收' } },
        { id: 3, dataRef: { no: 'HZ-720', status: '待发货', note: '总部指定冷链配送' }, permissions: { fields: { note: { edit: false } } } },
        { id: 4, dataRef: { no: 'HZ-721', status: '待发货', note: '归档单据' }, permissions: { edit: false, select: false, remove: false } },
        ...Array.from({ length: 9_996 }, (_, i) => ({ id: i + 5, dataRef: {
            no: 'HZ-' + (722 + i), status: i % 3 ? '待发货' : '已发货',
            note: ['门卫代收', '请核对封签', '送货前电话确认', '仅工作日收货'][i % 4],
        }, permissions: { fields: { note: { edit: i % 7 !== 0 } } } })),
    ]);
    function change(id: number) {
        show(table.setValue(id, 'note', '前台签收') ? '备注已写入草稿' : '已拒绝修改，原备注保留');
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section style={{ minWidth: 0, width: '100%' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <Button onClick={() => change(1)}>改为前台签收</Button>
                <Button onClick={() => change(2)}>修改已发货单</Button>
                <Button onClick={() => { table.reset(); show('已恢复原备注'); }}>还原</Button>
                <output>{feedback}</output>
            </div>
            <TablePro columns={columns} table={table} dataSource={source} style={{ width: '100%', height: '340px', marginTop: '12px' }} />
        </section>
    </DataType>;
}
