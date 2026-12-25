import { useRef, useState } from '@crab-dev/aot-dom';
import AutoSizer from '@crab-dev/rc-auto-sizer';
import Button from '@crab-dev/rc-button';
import Table, { type TableHandle, type TableRowRange } from '@crab-dev/rc-table';

export const meta = {
    title: '纵向虚拟滚动 · 百万条操作日志',
    description: '跳到最早记录，再回到最新记录。indexedRows.count 定义行数，onRangeChange 提供左闭右开的可见范围。只为这个范围生成日志，横向滚动时左侧流水号保持可见。',
};

const count = 1_000_000;
const columns = [
    { name: '$.code', title: '流水号', width: 145, fixed: 'left' as const },
    { name: '$.time', title: '操作时间（北京时间）', width: 200 },
    { name: '$.operator', title: '操作人', width: 110 },
    { name: '$.action', title: '操作', width: 150 },
    { name: '$.reference', title: '关联单据', width: 160 },
];

function eventAt(index: number) {
    const actions = ['提交采购单', '核对到货', '登记入库', '复核库存'];
    const step = 3 - index % 4;
    return { id: index + 1, dataRef: {
        code: 'LOG-' + String(index + 1).padStart(7, '0'),
        time: new Date(Date.UTC(2026, 5, 30, 18) - index * 3500).toISOString().slice(0, 19).replace('T', ' '),
        operator: ['陈妍', '何泽', '林青', '吴齐'][step],
        action: actions[step],
        reference: 'PO-' + (800000 - Math.floor(index / 4)),
    } };
}

function readRange({ startIndex, endIndex }: TableRowRange) {
    const rows = new Map<number, ReturnType<typeof eventAt>>();
    for (let i = startIndex; i < endIndex; i++) rows.set(i, eventAt(i));
    return rows;
}

export default function Demo() {
    const table = useRef<TableHandle>(null);
    const [rows, setRows] = useState(readRange({ startIndex: 0, endIndex: 20 }));
    async function locate(index: number) {
        try {
            await table.current?.scrollToRowIndex(index, { align: 'center' });
        } catch (error) {
            if (!(error instanceof Error && error.name === 'AbortError')) throw error;
        }
    }
    return <section style={{ width: '100%', minWidth: 0 }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button onClick={() => locate(0)}>最新记录</Button>
            <Button onClick={() => locate(499_999)}>第 50 万行</Button>
            <Button onClick={() => locate(count - 1)}>最早记录</Button>
        </div>
        <div style={{ height: '360px' }}>
            <AutoSizer>{({ width, height }) => <Table ref={table} width={width} height={height}
                columns={columns} aria-label="采购操作日志"
                indexedRows={{ count, rows, onRangeChange: range => setRows(readRange(range)) }} />}</AutoSizer>
        </div>
    </section>;
}
