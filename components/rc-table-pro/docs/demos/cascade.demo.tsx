import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import Select from '@crab-dev/rc-select';
import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '上架单 · 仓库与库位级联',
    description: '双击滨江仓，改选城西仓。旧库位自动清空，再双击空白库位选择货架。仓库来自静态字典，库位按仓库编码异步查询。撤销可逐步恢复。',
};
const columns: ProtocolColumnType[] = [
    { name: 'sku', title: '入库商品', dataType: 'text', width: 164 },
    { name: 'warehouse', title: '仓库', dataType: 'select', width: 136,
        dict: [{ value: 'BJ', label: '滨江仓' }, { value: 'CX', label: '城西仓' }],
        edit: { linkage: [{ clear: ['bin'] }] } },
    { name: 'bin', title: '库位', dataType: 'select', width: 154,
        dict: { name: 'bins', params: { depot: { field: 'warehouse' } } },
        edit: { rules: [{ required: true, message: '请重新选择库位' }] } },
];

export default function Demo() {
    const table = useTablePro();
    const source = useTableDataSource({
        query: async () => [{ id: 17, dataRef: { sku: '牛皮纸杯 12oz', warehouse: 'BJ', bin: 'B1' } }],
        async dict({ name, params }, signal) {
            signal.throwIfAborted();
            if (name !== 'bins') throw new Error('未知字典');
            return params.depot === 'CX'
                ? [{ value: 'C3', label: '西区 03 架' }, { value: 'C5', label: '西区 05 架' }]
                : [{ value: 'B1', label: '南区 01 架' }, { value: 'B2', label: '南区 02 架' }];
        },
    });
    return <DataType types={[{ name: 'select', editor: Select }]}>
        <section style={{ minWidth: 0, width: '100%' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <Button disabled={!table.dirty} onClick={() => { table.undo(); }}>撤销</Button>
                <Button onClick={() => {
                    const west = table.getValue(17, 'warehouse') === 'CX';
                    table.setValue(17, 'bin', west ? 'C3' : 'B1');
                }}>选择库位</Button>
                <output>{() => '当前库位编码 ' + (table.getValue(17, 'bin') ?? '未选择')}</output>
            </div>
            <TablePro table={table} columns={columns} dataSource={source} style={{ width: '100%', height: '182px', marginTop: '12px' }} />
        </section>
    </DataType>;
}
