import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import TablePro, { useTableDataSource, type ProtocolColumnType } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '异步列 · 发货与对账',
    description: '同一批 10,000 张订单，仓库核对收件人，财务核对到账金额。切换视图时只替换列加载函数。展开下方的 JSON 查看服务端返回的原始列定义。',
};

const order = { name: 'no', title: '订单号', dataType: 'text', width: 152 };
const shipping: ProtocolColumnType[] = [
    order,
    { name: 'delivery.name', title: '收件人', dataType: 'text', width: 112 },
    { name: 'delivery.station', title: '自提点', dataType: 'text', width: 182 },
];
const billing: ProtocolColumnType[] = [
    order,
    { name: 'payment', title: '收款明细', children: [
        { name: 'paid', title: '实收金额（元）', dataType: 'number', align: 'right', width: 160 },
        { name: 'channel', title: '入账渠道', dataType: 'text', width: 140 },
    ] },
];
const loadShipping = async () => structuredClone(shipping);
const loadBilling = async () => structuredClone(billing);

export default function Demo() {
    const [finance, switchView] = useCell(false);
    const source = useTableDataSource([
        { id: 21, dataRef: { no: 'SO-0621-17', delivery: { name: '程女士', station: '江南大道店' }, paid: 368, channel: '微信支付' } },
        { id: 22, dataRef: { no: 'SO-0621-19', delivery: { name: '徐先生', station: '滨盛路店' }, paid: 1590, channel: '企业转账' } },
        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 23 + i, dataRef: {
            no: 'SO-0621-' + (20 + i),
            delivery: { name: ['范女士', '赵先生', '胡女士', '郑先生'][i % 4],
                station: ['东信大道店', '文一路店', '庆春路店'][i % 3] },
            paid: (1 + i % 9) * [69, 128, 256, 89, 395][i % 5],
            channel: i % 3 ? '微信支付' : '企业转账',
        } })),
    ]);
    return <section style={{ minWidth: 0, width: '100%' }}>
        <Button onClick={() => switchView(!finance())}>{() => finance() ? '切换为发货视图' : '切换为财务视图'}</Button>
        <TablePro columns={finance() ? loadBilling : loadShipping} dataSource={source}
            style={{ width: '100%', height: '340px', marginBlock: '12px' }} />
        <details><summary>查看列 JSON</summary>
            <pre style={{ overflow: 'auto' }}>{() => JSON.stringify(finance() ? billing : shipping, null, 2)}</pre>
        </details>
    </section>;
}
