import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType, type TableChange } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '安装改约 · 草稿、撤销与失败重试',
    description: '在 10,000 份预约中，对首行改约同时修改时段和备注，可一次撤销或重做。首次提交模拟排班系统中断，草稿仍然保留。再次提交后重新查询，检查已保存的时段。',
};
const columns: ProtocolColumnType[] = [
    { name: 'store', title: '安装地点', dataType: 'text', width: 154 },
    { name: 'slot', title: '预约时段', dataType: 'text', width: 148, edit: { rules: [{ required: true }] } },
    { name: 'note', title: '进场备注', dataType: 'text', width: 232, edit: true },
];
export default function Demo() {
    let appointments = [
        { id: 'AZ-36', dataRef: { store: '湖滨路店', slot: '09:00–11:00', note: '联系值班经理' } },
        { id: 'AZ-41', dataRef: { store: '钱江路店', slot: '16:00–18:00', note: '货梯从北门进入' } },
        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 'AZ-' + (42 + i), dataRef: {
            store: ['滨江', '临平', '余杭', '富阳'][i % 4] + '服务点 ' + (1 + Math.floor(i / 4)),
            slot: ['08:00–10:00', '10:00–12:00', '14:00–16:00'][i % 3],
            note: i % 5 ? '提前半小时联系' : '携带施工证',
        } })),
    ];
    let offline = true;
    const [message, show] = useCell('尚未提交');
    const table = useTablePro();
    const source = useTableDataSource({
        query: async () => structuredClone(appointments),
        async save(changes: TableChange[], signal: AbortSignal) {
            signal.throwIfAborted();
            if (offline) {
                offline = false;
                throw new Error('排班服务暂不可用，请重试');
            }
            const patches = new Map(changes.map(change => [change.rowId, change]));
            appointments = appointments.map(row => {
                const patch = patches.get(row.id);
                return patch ? { ...row, dataRef: { ...row.dataRef, ...patch.changes } } : row;
            });
        },
    });
    async function submit() {
        if (await table.save()) {
            show('改约成功');
            await source.query();
        } else show('提交未完成，草稿已保留');
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section style={{ minWidth: 0, width: '100%' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <Button disabled={table.saving} onClick={() => {
                    table.setValues('AZ-36', { slot: '14:00–16:00', note: '午市结束后从后门进入' });
                    show('请核对时段与备注');
                }}>改约下午</Button>
                <Button onClick={() => { table.undo(); }}>撤销</Button>
                <Button onClick={() => { table.redo(); }}>重做</Button>
                <Button onClick={() => { table.reset(); show('已放弃修改'); }}>放弃修改</Button>
                <Button appearance="primary" disabled={!table.dirty || table.saving} onClick={submit}>提交改约</Button>
            </div>
            <TablePro table={table} columns={columns} dataSource={source} style={{ width: '100%', height: '340px', marginBlock: '12px' }} />
            <output>{() => table.saving ? '提交中…' : message() + ' · ' + table.getChanges().length + ' 行待提交'}</output>
            <pre style={{ overflow: 'auto' }}>{() => JSON.stringify(table.getChanges(), null, 2)}</pre>
        </section>
    </DataType>;
}
