import DataType, { type DataTypeItem } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
export const meta = {
    title: "DataType 自定义渲染 · 万笔订阅订单",
    description: "通过 DataType 为不同 dataType 注入自定义渲染器，实现状态标签、金额格式化和日期格式化等效果。",
};

import { css } from "@crab-dev/css";
import Tag from '@crab-dev/rc-tag';
import TablePro, { useTableDataSource } from "@crab-dev/rc-table-pro";
import type { ProtocolColumnType } from "@crab-dev/rc-table-pro";
import type { Row } from "@crab-dev/rc-table";

interface OrderRow extends Row {
    dataRef: {
        orderNo:     string;
        customer:    string;
        product:     string;
        amount:      number;
        status:      string;
        createdAt:   string;
    };
}

const COLUMNS: ProtocolColumnType[] = [
    { name: "$.orderNo",   title: "订单编号", dataType: "text",     width: 160, fixed: "left" },
    { name: "$.customer",  title: "客户名称", dataType: "text",     width: 160 },
    { name: "$.product",   title: "产品",    dataType: "text",     width: 200 },
    { name: "$.amount",    title: "金额",    dataType: "currency", width: 140, align: "right" },
    { name: "$.status",    title: "状态",    dataType: "status",   width: 110, align: "center" },
    { name: "$.createdAt", title: "下单日期", dataType: "date",     width: 140 },
];

const STATUSES = ["待确认", "处理中", "已完成", "已取消"];
const PRODUCTS = ["企业版 SaaS", "数据分析平台", "云存储套餐", "API 调用包", "技术支持服务"];
const CUSTOMERS = ["北京科技有限公司", "上海信息系统公司", "广州数字科技", "深圳创新集团", "杭州互联网有限公司"];

const ROWS: OrderRow[] = Array.from({ length: 10_000 }, (_, index) => ({
    id: String(index + 1),
    dataRef: {
        orderNo:   `ORD-2024-${String(index + 1).padStart(5, "0")}`,
        customer:  CUSTOMERS[Math.floor(index / 7) % CUSTOMERS.length],
        product:   PRODUCTS[index % PRODUCTS.length],
        amount:    [3600, 12500, 680, 1200, 2600][index % PRODUCTS.length] * (1 + index % 12),
        status:    STATUSES[index % STATUSES.length],
        createdAt: `2024-${String((index % 12) + 1).padStart(2, "0")}-${String((index % 28) + 1).padStart(2, "0")}`,
    },
}));

const loadColumns = (): Promise<ProtocolColumnType[]> =>
    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));

const loadRows = (): Promise<OrderRow[]> =>
    new Promise((resolve) => setTimeout(() => resolve(ROWS), 300));

const STATUS_COLOR_MAP: Record<string, string> = {
    "待确认": 'warning',
    "处理中": 'primary',
    "已完成": 'success',
    "已取消": 'error',
};

const dataTypes: DataTypeItem<OrderRow>[] = [
    {
        name: "status",
        editor: LineEdit,
        extensions: {
            table: {
                render: ({ row }) => {
                    const status = (row as OrderRow).dataRef.status;
                    return <Tag size="small" color={STATUS_COLOR_MAP[status] ?? 'default'}>{status}</Tag>;
                },
            },
        },
    },
    {
        name: "currency",
        editor: LineEdit,
        extensions: {
            table: {
                render: ({ row }) => {
                    const value: number = (row as OrderRow).dataRef.amount;
                    return (
                        <span>
                            {value.toLocaleString("zh-CN", { style: "currency", currency: "CNY", minimumFractionDigits: 2 })}
                        </span>
                    );
                },
            },
        },
    },
    {
        name: "date",
        editor: LineEdit,
        extensions: {
            table: {
                render: ({ row }) => {
                    const value: string = (row as OrderRow).dataRef.createdAt;
                    const date = new Date(value);
                    return (
                        <span>
                            {date.toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" })}
                        </span>
                    );
                },
            },
        },
    },
];

const containerStyle = css`
    width: 100%;
    height: 360px;
`;

const DataTypeDemo = () => {
    const dataSource = useTableDataSource(loadRows);
    return (
        <DataType types={dataTypes}>
            <TablePro<OrderRow>
                className={containerStyle}
                columns={loadColumns}
                dataSource={dataSource}
            />
        </DataType>
    );
};

export default DataTypeDemo;
