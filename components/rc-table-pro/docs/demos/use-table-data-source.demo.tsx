import Button from '@crab-dev/rc-button';
import TablePro, { useTableDataSource, type ProtocolColumnType, type TableQuery } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '订阅增量更新 · 仓库出入库',
    description: '加载 10,000 条仓位库存，按钮操作首行。补货模拟服务端保存，出库通过订阅更新单元格，刷新会复用当前查询条件。',
};

interface Stock {
    id: number;
    dataRef: { warehouse: string; sku: string; count: number };
}

const columns: ProtocolColumnType[] = [
    { name: '$.warehouse', title: '仓库', dataType: 'text', width: 120 },
    { name: '$.sku', title: '商品编码', dataType: 'text', width: 145 },
    { name: '$.count', title: '库存（件）', dataType: 'number', width: 120 },
];

export default function Demo() {
    let count = 12;
    let dispatch: (() => void) | undefined;
    const row = (): Stock => ({ id: 1, dataRef: { warehouse: '杭州一号仓', sku: 'SKU-00001', count } });
    const stock = useTableDataSource({
        async query({ signal }: TableQuery) {
            signal.throwIfAborted();
            return [row(), ...Array.from({ length: 9_999 }, (_, i) => ({
                id: i + 2, dataRef: {
                    warehouse: ['南京江宁仓', '上海嘉定仓', '杭州一号仓'][i % 3],
                    sku: 'SKU-' + String(i + 2).padStart(5, '0'), count: i * 19 % 247,
                },
            }))];
        },
        async update(_id: number, changes: { count: number }) {
            count = changes.count;
            return row();
        },
        subscribe({ update }) {
            dispatch = () => {
                count = Math.max(0, count - 1);
                update(1, { dataRef: row().dataRef });
            };
            return () => { dispatch = undefined; };
        },
    });

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <Button type="button" size="s" disabled={!stock.total}
                onClick={async () => { await stock.update(1, { count: stock.data[0].dataRef.count + 5 }); }}>补货 5 件</Button>
            <Button type="button" size="s" disabled={!stock.data[0]?.dataRef.count}
                onClick={() => dispatch?.()}>模拟出库</Button>
            <Button type="button" size="s" disabled={!stock.total} onClick={() => stock.query()}>刷新库存</Button>
            <TablePro columns={columns} dataSource={stock} style={{ width: '100%', height: '340px' }} />
        </div>
    );
}
