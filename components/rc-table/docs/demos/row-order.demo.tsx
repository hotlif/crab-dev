import { useState } from '@crab-dev/aot-dom';
import AutoSizer from '@crab-dev/rc-auto-sizer';
import Button from '@crab-dev/rc-button';
import Table, { placeRow } from '@crab-dev/rc-table';

export const meta = {
    title: '生产排程 · 手动调序',
    description: '在 10,000 条排程中拖动行号，或聚焦行号后按 Alt + ↑/↓ 调整工单。点击数量列体验 Worker 排序，清空字段排序后可继续拖动。',
};
const columns = [
    { name: '$.code', title: '工单', width: 160 },
    { name: '$.part', title: '零件', width: 180 },
    { name: '$.units', title: '数量', width: 140, sortable: true },
];
function order(id: number) {
    return { id, dataRef: { code: 'WO-' + (83000 + id), part: ['安装座', '主轴套', '密封盖'][id % 3], units: 20 + (id * 37) % 180 } };
}
export default function Demo() {
    const [rows, setRows] = useState(Array.from({ length: 10_000 }, (_, i) => order(i)));
    return <section style={{ width: '100%', minWidth: 0 }}>
        <Button onClick={() => setRows(placeRow(rows, order(rows.length), { index: 1 }))}>在第 2 位插入工单</Button>
        <div style={{ width: '100%', height: '330px' }}>
            <AutoSizer>{({ width, height }) => <Table width={width} height={height} rows={rows} columns={columns} manualSort sortMode="worker"
            onRowMove={(row, position) => setRows(placeRow(rows, row, position))} />}</AutoSizer>
        </div>
    </section>;
}
