import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '上门服务报价 · 计算列与合计',
    description: '追加两小时现场调试，观察分项金额与底部合计。单价乘以工时得到只读金额，计算保留两位小数。查看草稿可确认只提交变更的工时。',
};
const columns: ProtocolColumnType[] = [
    { name: 'task', title: '服务项目', dataType: 'text', width: 148 },
    { name: 'rate', title: '单价（元/时）', dataType: 'number', width: 144, align: 'right' },
    { name: 'hours', title: '工时', dataType: 'hours', width: 104, align: 'right', summary: 'sum',
        edit: { props: { 'aria-label': '工时' }, rules: [{ required: true }, { min: 1 }] } },
    { name: 'fee', title: '金额（元）', dataType: 'number', width: 128, align: 'right',
        compute: { op: 'multiply', fields: ['rate', 'hours'], scale: 2 }, summary: 'sum' },
];
export default function Demo() {
    const table = useTablePro();
    const source = useTableDataSource([
        { id: 1, dataRef: { task: '现场调试', rate: 240, hours: '4' } },
        { id: 2, dataRef: { task: '操作培训', rate: 120, hours: '2' } },
    ]);
    return <DataType types={[{ name: 'hours', editor: LineEdit }]}>
        <section style={{ minWidth: 0, width: '100%' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <Button onClick={() => {
                    const hours = Number(table.getValue(1, 'hours'));
                    if (Number.isFinite(hours)) table.setValue(1, 'hours', String(hours + 2));
                }}>追加 2 小时</Button>
                <Button onClick={() => table.reset()}>恢复报价</Button>
            </div>
            <TablePro table={table} dataSource={source} columns={columns} showSummary style={{ width: '100%', height: '222px', marginBlock: '12px' }} />
            <output style={{ overflowWrap: 'anywhere' }}>{() => '草稿 ' + JSON.stringify(table.getChanges())}</output>
        </section>
    </DataType>;
}
