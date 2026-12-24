import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import TablePro, { useTableDataSource, type ProtocolColumnType } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '到货台账 · 新增、修改与撤回',
    description: '依次登记到货、补登托数、撤回登记。每步直接调用写入接口，重新查询可核对模拟仓储系统中的记录。已签收的历史单据不参与修改。',
};
const columns: ProtocolColumnType[] = [
    { name: 'no', title: '送货单', dataType: 'text', width: 148 },
    { name: 'item', title: '品名', dataType: 'text', width: 166 },
    { name: 'units', title: '到货量', dataType: 'text', width: 100 },
    { name: 'state', title: '状态', dataType: 'text', width: 100 },
];
export default function Demo() {
    const [message, show] = useCell('等待核对送货单');
    const history = { id: 51, dataRef: { no: 'ASN-3051', item: '杯盖 90mm', units: '4 托', state: '已签收' } };
    const records = new Map([[history.id, history]]);
    const source = useTableDataSource({
        query: async () => Array.from(records.values()),
        async insert(units: number) {
            const row = { id: 52, dataRef: { no: 'ASN-3052', item: '双层纸杯', units: units + ' 托', state: '待验收' } };
            records.set(row.id, row);
            return row;
        },
        async update(id: number, extra: number) {
            const row = records.get(id);
            if (!row) throw new Error('送货单不存在');
            const units = parseInt(row.dataRef.units, 10) + extra;
            const next = { ...row, dataRef: { ...row.dataRef, units: units + ' 托' } };
            records.set(id, next);
            return next;
        },
        async remove(id: number) { records.delete(id); },
    });
    const arrived = () => source.data.some(row => row.id === 52);
    async function run(action: () => Promise<unknown>, success: string) {
        try { await action(); show(success); }
        catch (error) { show(error instanceof Error ? error.message : '操作失败'); }
    }
    return <section style={{ minWidth: 0, width: '100%' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <Button disabled={source.loading || arrived()} onClick={() => run(() => source.insert(2), '已登记 ASN-3052')}>登记到货</Button>
            <Button disabled={!arrived()} onClick={() => run(() => source.update(52, 1), '已补登')}>补登 1 托</Button>
            <Button disabled={!arrived()} onClick={() => run(() => source.remove(52), '登记已撤回')}>撤回登记</Button>
            <Button onClick={() => run(() => source.query(), '已重新查询')}>重新查询</Button>
        </div>
        <TablePro columns={columns} dataSource={source} style={{ width: '100%', height: '194px', marginBlock: '12px' }} />
        <output>{message}</output>
    </section>;
}
