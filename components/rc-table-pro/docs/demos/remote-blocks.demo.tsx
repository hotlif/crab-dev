export const meta = {
    title: '远程分块与排序 · 千万笔配送订单',
    description: '点击订单编号切换全量排序，再定位末单。输入 ORD-810027 精确查询，清空后恢复全部订单。每块 100 行，金额按件数和单价计算。',
};

import { useRef, useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import TablePro, { useTableDataSource, type ProtocolColumnType, type TableBlockQuery, type TableProHandle } from '@crab-dev/rc-table-pro';

const totalOrders = 10_000_000;
const columns: ProtocolColumnType[] = [
    { name: '$.order', title: '订单编号', dataType: 'text', width: 160, fixed: 'left', sortable: true },
    { name: '$.warehouse', title: '仓库', dataType: 'text' },
    { name: '$.product', title: '商品', dataType: 'text', width: 160 },
    { name: '$.price', title: '单价（元）', dataType: 'number', align: 'right', width: 110 },
    { name: '$.amount', title: '金额（元）', dataType: 'number', align: 'right', width: 125 },
    { name: '$.items', title: '商品件数', dataType: 'number', align: 'right', width: 120 },
];

const catalog = [
    { product: '工业交换机', price: 1280 },
    { product: '光纤模块', price: 186 },
    { product: '导轨式电源', price: 325 },
    { product: '屏蔽网线', price: 39 },
];

function RemoteBlocksDemo() {
    const table = useRef<TableProHandle>(null);
    const [requests, setRequests] = useState(0);

    async function request({ startIndex, endIndex, sort, keyword, signal }: TableBlockQuery) {
        setRequests(count => count + 1);
        await new Promise<void>((resolve, reject) => {
            signal.throwIfAborted();
            const abort = () => {
                clearTimeout(timer);
                reject(signal.reason);
            };
            const timer = setTimeout(() => {
                signal.removeEventListener('abort', abort);
                resolve();
            }, 200);
            signal.addEventListener('abort', abort, { once: true });
        });
        const term = keyword?.trim();
        const matchingId = term ? Number(term.replace(/^ORD-/, '')) : undefined;
        const total = matchingId === undefined
            ? totalOrders
            : Number(Number.isInteger(matchingId) && matchingId >= 1 && matchingId <= totalOrders);
        const rows = Array.from({ length: Math.max(0, Math.min(endIndex, total) - startIndex) }, (_, offset) => {
            const index = startIndex + offset;
            const id = matchingId ?? (sort[0]?.direction === 'desc' ? totalOrders - index : index + 1);
            const product = catalog[(id * 7) % catalog.length];
            const items = (id * 13) % 31 + 1;
            const warehouse = ['杭州余杭仓', '上海嘉定仓', '南京江宁仓'][id % 3];
            return {
                id,
                dataRef: { order: `ORD-${id}`, warehouse, ...product, items, amount: items * product.price },
            };
        });
        return { total, rows };
    }

    function jump(index: number) {
        void table.current?.scrollToRowIndex(index, { align: 'center' }).catch(error => {
            if (error instanceof Error && error.name === 'AbortError') return;
            throw error;
        });
    }

    const dataSource = useTableDataSource({ blocks: { request, blockSize: 100, maxCachedBlocks: 6 } });
    return <section style={{ width: '100%', minWidth: 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
        <Button onClick={() => jump(0)}>回到首行</Button>
        <Button onClick={() => jump(totalOrders - 1)}>定位末单</Button>
        <Button onClick={() => jump(4_999_999)}>第 500 万行</Button>
        <span>已发出 {requests} 次请求</span>
        </div>
        <TablePro ref={table} columns={columns} style={{ width: '100%', height: '340px' }}
            showSearchBar rowSelection={{ type: 'checkbox' }}
            dataSource={dataSource} />
    </section>;
}

export default RemoteBlocksDemo;
