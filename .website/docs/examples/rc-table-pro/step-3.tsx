import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType, type TableQuery } from '@crab-dev/rc-table-pro';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';

const columns: ProtocolColumnType[] = [
    { name: 'product', title: '商品', dataType: 'text', width: 164 },
    { name: 'unit', title: '单位', dataType: 'text', width: 84 },
    { name: 'qty', title: '数量', dataType: 'quantity', width: 120,
        edit: { props: { inputMode: 'numeric', 'aria-label': '订货数量' },
            rules: [{ required: true }, { min: 1, message: '至少订购一件' }] } },
];
const loadColumns = async () => structuredClone(columns);

export default function Example() {
    const rows = [
        { id: 1, dataRef: { product: '云南小粒咖啡', unit: '袋', qty: '12' } },
        { id: 2, dataRef: { product: '燕麦奶', unit: '箱', qty: '8' } },
        { id: 3, dataRef: { product: '手冲滤纸', unit: '盒', qty: '6' } },
    ];
    async function query({ page, pageSize, signal }: TableQuery) {
        signal.throwIfAborted();
        const start = (page - 1) * pageSize;
        return { rows: structuredClone(rows.slice(start, start + pageSize)), total: rows.length };
    }
    const source = useTableDataSource(query);
    const table = useTablePro();
    return <DataType types={[{ name: 'quantity', editor: LineEdit }]}>
        <section style={{ width: '100%', minWidth: 0 }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <Button disabled={!source.data.some(row => row.id === 1)}
                    onClick={() => { table.setValue(1, 'qty', '14'); }}>补订两袋</Button>
                <Button onClick={() => table.reset()}>放弃修改</Button>
            </div>
            <TablePro table={table} columns={loadColumns} dataSource={source}
                pagination={{ defaultPageSize: 2, showTotal: true }} style={{ width: '100%', height: '264px' }} />
        </section>
    </DataType>;
}
