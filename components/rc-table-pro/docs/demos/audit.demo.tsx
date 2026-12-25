import { useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import TablePro, { useTableDataSource, type ProtocolColumnType, type TableBlockQuery, type TableProHandle } from '@crab-dev/rc-table-pro';

export const meta = {
    title: '跨区定位 · 一亿条审计日志',
    description: '在首行、中间和末行之间往返，核对流水号。模拟接口按索引生成 100 条一块的等高记录，最多缓存 8 块。实际接入时请确保服务端在同一查询内保持稳定顺序。',
};

const total = 100_000_000;
const columns: ProtocolColumnType[] = [
    { name: 'code', title: '审计流水', dataType: 'text', fixed: 'left', width: 160 },
    { name: 'time', title: '请求时间（UTC）', dataType: 'text', width: 215 },
    { name: 'route', title: '访问资源', dataType: 'text', width: 185 },
    { name: 'client', title: '客户端', dataType: 'text', width: 145 },
    { name: 'result', title: '鉴权结果', dataType: 'text', width: 130 },
];

async function request({ startIndex, endIndex, signal }: TableBlockQuery) {
    await new Promise(resolve => setTimeout(resolve, 120));
    signal.throwIfAborted();
    const rows = [];
    for (let i = startIndex; i < Math.min(total, endIndex); i++) {
        const denied = i % 137 === 19;
        rows.push({ id: i + 1, dataRef: {
            code: 'AU-' + String(i + 1).padStart(9, '0'),
            time: new Date(Date.UTC(2026, 5, 30) - i * 125).toISOString().slice(0, 23).replace('T', ' '),
            route: ['GET /orders', 'POST /refunds', 'GET /settlements', 'GET /stock'][i % 4],
            client: ['运营后台', '商户工作台', '移动端'][Math.floor(i / 7) % 3],
            result: denied ? '拒绝 · 令牌过期' : '通过',
        } });
    }
    return { rows, total };
}

export default function Demo() {
    const table = useRef<TableProHandle>(null);
    const source = useTableDataSource({ blocks: { request, blockSize: 100, maxCachedBlocks: 8 } });
    async function jump(row: number) {
        try {
            await table.current?.scrollToRowIndex(row - 1, { align: 'center' });
        } catch (error) {
            if (!(error instanceof Error && error.name === 'AbortError')) throw error;
        }
    }
    return <section style={{ width: '100%', minWidth: 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <Button onClick={() => jump(1)}>首行</Button>
            <Button onClick={() => jump(50_000_000)}>第 5,000 万行</Button>
            <Button onClick={() => jump(total)}>第 1 亿行</Button>
        </div>
        <TablePro ref={table} columns={columns} dataSource={source} sideBar={false}
            style={{ width: '100%', height: '360px' }} />
    </section>;
}
