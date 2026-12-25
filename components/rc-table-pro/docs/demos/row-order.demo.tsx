import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { placeRow } from '@crab-dev/rc-table';
import TablePro, { useTableDataSource, type ProtocolColumnType, type RowPosition } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '配送调度 · 跨屏拖动与保存',
    description: '在 10,000 条排程中拖动行号到表格下边缘，停留后跨屏调整配送顺序。点击「模拟保存冲突」再拖动，观察失败回滚。点击件数排序后暂停拖动。示例使用内存模拟调度服务。',
};
const columns: ProtocolColumnType[] = [
    { name: 'code', title: '配送单', dataType: 'text', width: 142 },
    { name: 'store', title: '收货网点', dataType: 'text', width: 192 },
    { name: 'qty', title: '件数', dataType: 'number', width: 96, sortable: true },
    { name: 'note', title: '交接要求', dataType: 'text', width: 180 },
];
function shipment(id: number) {
    const zone = ['滨江', '西湖', '上城', '拱墅'][id % 4];
    return { id, dataRef: {
        code: 'PS-' + (68000 + id), store: zone + '站 · ' + (Math.floor(id / 4) + 1) + ' 号柜',
        qty: 3 + (id * 13) % 47, note: id % 5 === 0 ? '冷链 · 双人交接' : '到站扫码',
    } };
}
export default function Demo() {
    const [message, show] = useCell('待发车 · 早班配送');
    let records = Array.from({ length: 10_000 }, (_, i) => shipment(i + 1));
    let conflict = false;
    const source = useTableDataSource({
        query: async () => records,
        async move(id: number, position: RowPosition<number>) {
            show('正在保存调度顺序');
            await new Promise(resolve => setTimeout(resolve, 350));
            if (conflict) {
                conflict = false;
                throw new Error('排程已锁定，已恢复原顺序');
            }
            const row = records.find(item => item.id === id)!;
            records = placeRow(records, row, position);
            show(row.dataRef.code + ' 已保存');
        },
        async insert(id: number, position?: RowPosition<number>) {
            const row = shipment(id);
            records = placeRow(records, row, position ?? { index: records.length });
            return row;
        },
    });
    return <section style={{ width: '100%', minWidth: 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <Button onClick={async () => {
                const row = await source.insert(records.length + 1, { index: 1 });
                show(row.dataRef.code + ' 已插入手动顺序第 2 位');
            }}>第 2 位加急插单</Button>
            <Button onClick={() => { conflict = true; show('下次调序将模拟冲突'); }}>模拟保存冲突</Button>
            <Button onClick={async () => { await source.query(); show('已重新读取调度顺序'); }}>重新查询</Button>
        </div>
        <TablePro columns={columns} dataSource={source} pagination={false} manualSort
            getRowHeight={row => row.id % 5 === 0 ? 56 : 38}
            onError={error => show(error.message)}
            style={{ width: '100%', height: '370px', marginBlock: '12px' }} />
        <output>{message()}</output>
    </section>;
}
