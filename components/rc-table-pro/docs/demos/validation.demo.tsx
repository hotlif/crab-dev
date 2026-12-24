import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '退货审批 · 本地规则与服务端复核',
    description: '最多可退 12 件。先申请 13 件，观察本地拦截时的接口次数。再申请 9 件触发主管复核，改为 6 件即可通过。也可以双击数量，自行输入后点校验。',
};
const columns: ProtocolColumnType[] = [
    { name: 'item', title: '退货商品', dataType: 'text', width: 176 },
    { name: 'available', title: '可退数量', dataType: 'number', width: 130 },
    { name: 'qty', title: '申请数量', dataType: 'quantity', width: 140, edit: {
        props: { inputMode: 'numeric', 'aria-label': '申请数量' },
        rules: [
            { required: true, message: '请填写数量' },
            { min: 1, message: '至少退 1 件' },
            { max: { field: 'available' }, message: '超过可退数量' },
            { validator: 'returnApproval', trigger: 'submit' },
        ],
    } },
];

export default function Demo() {
    const table = useTablePro();
    const [calls, count] = useCell(0);
    const [message, show] = useCell('待校验');
    const source = useTableDataSource({
        query: async () => [{ id: 38, dataRef: { item: '挂耳礼盒 10 包装', available: 12, qty: '2' } }],
        async validate({ validator, value }, signal) {
            signal.throwIfAborted();
            count(n => n + 1);
            if (validator !== 'returnApproval') throw new Error('未配置审批流程');
            if (!Number.isInteger(Number(value))) return { valid: false, message: '只能整件退货' };
            return { valid: Number(value) <= 8, message: '超过 8 件需要主管复核' };
        },
    });
    async function check(qty?: number) {
        if (qty !== undefined) table.setValue(38, 'qty', String(qty));
        const valid = await table.validate(38);
        show(valid ? '校验通过' : table.getErrors(38).qty ?? table.error?.message ?? '请重新校验');
    }
    return <DataType types={[{ name: 'quantity', editor: LineEdit }]}>
        <section style={{ minWidth: 0, width: '100%' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {[13, 9, 6].map(qty => <Button key={qty} onClick={() => check(qty)}>申请 {qty} 件</Button>)}
                <Button appearance="primary" onClick={() => check()}>校验</Button>
            </div>
            <TablePro table={table} columns={columns} dataSource={source} style={{ width: '100%', height: '174px', marginBlock: '12px' }} />
            <output>{() => '上次校验结果 · ' + message() + ' · 接口调用 ' + calls() + ' 次'}</output>
        </section>
    </DataType>;
}
