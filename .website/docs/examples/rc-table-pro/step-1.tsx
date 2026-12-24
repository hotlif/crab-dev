import TablePro, { useTableDataSource, type ProtocolColumnType } from '@crab-dev/rc-table-pro';

const columns: ProtocolColumnType[] = [
    { name: 'product', title: '商品', dataType: 'text', width: 164 },
    { name: 'unit', title: '单位', dataType: 'text', width: 84 },
    { name: 'qty', title: '数量', dataType: 'number', width: 120 },
];
const loadColumns = async () => structuredClone(columns);

export default function Example() {
    const rows = [
        { id: 1, dataRef: { product: '云南小粒咖啡', unit: '袋', qty: '12' } },
        { id: 2, dataRef: { product: '燕麦奶', unit: '箱', qty: '8' } },
        { id: 3, dataRef: { product: '手冲滤纸', unit: '盒', qty: '6' } },
    ];
    const source = useTableDataSource(async () => structuredClone(rows));
    return <TablePro columns={loadColumns} dataSource={source}
        style={{ width: '100%', height: '264px' }} />;
}
