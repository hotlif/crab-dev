import { css } from "@crab-dev/css";
import AutoSizer from "@crab-dev/rc-auto-sizer";
import Table, { type ColumnType, type Row } from "@crab-dev/rc-table";

export const meta = {
    title: "基础表格 · 近期订单",
    description: "点击金额列标题切换排序，勾选订单后再排序，观察选择如何跟随订单。",
};

interface Order extends Row {
    dataRef: { name: string; status: string; amount: number };
}

const rows: Order[] = [
    { id: "1", dataRef: { name: "年度订阅", status: "已完成", amount: 1280 } },
    { id: "2", dataRef: { name: "设计审核", status: "处理中", amount: 640 } },
    { id: "3", dataRef: { name: "团队席位", status: "待确认", amount: 320 } },
    { id: "4", dataRef: { name: "存储扩容", status: "已完成", amount: 960 } },
];
const columns: ColumnType<Order>[] = [
    { name: "$.name", title: "项目", width: 180 },
    { name: "$.status", title: "状态", width: 130 },
    { name: "$.amount", title: "金额（元）", width: 140, align: "right", sortable: true },
];
const frame = css`width: min(100%, 31rem); height: 13.5rem; margin-inline: auto;`;

export default function RecentOrders() {
    return <div className={frame}>
        <AutoSizer>{({ width, height }) => width > 0 && height > 0
            ? <Table aria-label="近期订单" width={width} height={height} columns={columns} rows={rows}
                rowSelection={{ type: "checkbox", defaultSelectedRowIds: new Set(["2"]) }} />
            : null}</AutoSizer>
    </div>;
}
