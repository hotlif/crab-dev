import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import Button from '@crab-dev/rc-button';
import LineEdit, { type LineEditProps } from '@crab-dev/rc-line-edit';
import Select from '@crab-dev/rc-select';
import TablePro, { useTablePro, useTableDataSource, type ProtocolColumnType, type TableServices } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '门店补货 · 后端列配置',
    description: '双击商品切换规格，单价、单位和金额自动更新。首行数量超过 80 会触发库存校验。第三行已经审核。列、字典、校验和保存均由内存接口模拟。',
};

const columns: ProtocolColumnType[] = [
    { name: 'product', title: '商品规格', dataType: 'select', width: 186, dict: 'catalog',
        edit: { rules: [{ required: true }], linkage: [{ set: { price: { option: 'price' }, unit: { option: 'unit' } } }] } },
    { name: 'qty', title: '数量', dataType: 'number', width: 108, align: 'right', summary: 'sum',
        edit: { defaultValue: 1, when: { field: 'status', eq: 'draft' }, props: { 'aria-label': '补货数量' },
            rules: [{ required: true }, { min: 1, message: '至少订购一件' }, { validator: 'available', trigger: 'blur' }] } },
    { name: 'unit', title: '单位', dataType: 'text', width: 70 },
    { name: 'price', title: '单价（元）', dataType: 'money', align: 'right', width: 116 },
    { name: 'amount', title: '金额（元）', dataType: 'money', align: 'right', width: 136,
        compute: { op: 'multiply', fields: ['qty', 'price'], scale: 2 }, summary: 'sum' },
    { name: 'warehouse', title: '收货仓', dataType: 'select', width: 132, edit: true,
        dict: [{ label: '滨江店', value: 10 }, { label: '西湖店', value: 20 }] },
    { name: 'status', title: '审核状态', dataType: 'text', width: 110,
        dict: [{ label: '已审核', value: 'approved' }, { label: '草稿', value: 'draft' }] },
];
const catalog = [
    { value: 'CN-08', label: '云南小粒咖啡 1kg', price: 96.5, unit: '袋' },
    { value: 'BR-06', label: '巴西拼配豆 500g', price: 52.8, unit: '袋' },
    { value: 'FP-02', label: '手冲滤纸 100 张', price: 18.6, unit: '盒' },
    { value: 'ML-11', label: '燕麦奶 1L×6', price: 67.2, unit: '箱' },
];
const toolbar = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
`;
function Quantity(props: Omit<LineEditProps, 'value' | 'defaultValue' | 'onValueChange'> & { value: unknown; onValueChange(value: number | string): void }) {
    return <LineEdit {...props} inputMode="numeric" value={String(props.value ?? '')}
        onValueChange={value => props.onValueChange(value.trim() ? Number(value) : '')} />;
}

export default function Demo() {
    const table = useTablePro();
    const [message, show] = useCell('滨江店 · 早班补货单');
    const rows = catalog.slice(0, 3).map(({ value, price, unit }, index) => ({
        id: 'PO-0618-' + (index + 1),
        dataRef: { product: value, qty: [12, 8, 6][index], unit, price, warehouse: 10, status: index === 2 ? 'approved' : 'draft' },
        permissions: { edit: index !== 2, select: index !== 2 },
    }));
    const services: TableServices = {
        dict: async () => catalog,
        validate: async ({ value, dataRef }) => {
            const limit = (dataRef as Record<string, unknown>).product === 'CN-08' ? 80 : 120;
            return { valid: Number.isInteger(value) && Number(value) <= limit, message: '请输入整数，最多可订 ' + limit + ' 件' };
        },
        save: async (changes, signal) => {
            await new Promise(resolve => setTimeout(resolve, 300));
            signal.throwIfAborted();
            for (const patch of changes) {
                const row = rows.find(item => item.id === patch.rowId);
                if (!row?.permissions.edit) throw new Error('已审核的明细不可修改');
                row.dataRef = { ...row.dataRef, ...patch.changes };
            }
        },
    };
    const source = useTableDataSource({ ...services, query: async () => structuredClone(rows) });
    return <DataType types={[
        { name: 'select', editor: Select },
        { name: 'number', editor: Quantity, extensions: { table: { parsePaste: text => Number(text) } } },
        { name: 'money', editor: LineEdit, extensions: { table: { render: ({ value }) => Number(value).toFixed(2) } } },
    ]}>
        <section style={{ minWidth: 0, width: '100%' }}>
            <div className={toolbar}>
                <Button appearance="primary" disabled={!table.dirty || table.saving} onClick={async () => {
                    if (await table.save()) show('补货单已保存');
                }}>保存补货单</Button>
                <Button disabled={!table.dirty || table.saving} onClick={() => { table.undo(); }}>撤销</Button>
                <Button disabled={!table.dirty || table.saving} onClick={() => { table.reset(); show('已恢复上次保存的内容'); }}>还原</Button>
                <output>{() => table.saving ? '正在保存…' : table.dirty ? table.getChanges().length + ' 行待保存' : message()}</output>
            </div>
            <TablePro columns={async () => structuredClone(columns)} dataSource={source} table={table}
                showSummary sideBar={false} style={{ width: '100%', height: '280px' }} />
        </section>
    </DataType>;
}
