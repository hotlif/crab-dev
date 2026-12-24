import DataType, { type DataTypeItem } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
export const meta = {
    title: "按日期区间筛选结算记录",
    description: "在结算日列选择近 7 天并确认，查看实际匹配的记录。清除筛选后恢复最近 30 天的数据。",
};

import { useState } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import { RangePicker, type RangePickerValue } from "@crab-dev/rc-date-picker";
import type { Row } from "@crab-dev/rc-table";
import TablePro, { useTableDataSource, type ProtocolColumnType, type TableDataRequest } from "@crab-dev/rc-table-pro";

interface Settlement extends Row {
    dataRef: { date: string; count: number; amount: string };
}

const zone = "Asia/Shanghai";
const columns: ProtocolColumnType[] = [
    { name: "$.date", title: "结算日", dataType: "dateRange", width: 268, filterable: true },
    { name: "$.count", title: "订单数", dataType: "number", width: 108, align: "right", filterable: false },
    { name: "$.amount", title: "入账金额（元）", dataType: "text", width: 160, align: "right", filterable: false },
];

function decodeRange(value: string): RangePickerValue | null {
    if (!value) return null;
    const [start, end] = value.split("/");
    return [Temporal.PlainDate.from(start).toZonedDateTime(zone), Temporal.PlainDate.from(end).toZonedDateTime(zone)];
}

const dataTypes: DataTypeItem<Settlement>[] = [
    {
        name: "dateRange",
        editor: LineEdit,
        extensions: {
            table: {
                filterEditor: ({ value, onValueChange }) => (
                <RangePicker
                    aria-label="筛选结算日"
                    size="small"
                    timeZone={zone}
                    value={decodeRange(value)}
                    onValueChange={range => onValueChange(range?.map(day => day.toPlainDate().toString()).join("/") ?? "")}
                />
    ),
            },
        },
    },
];

const tableStyle = css`
    width: 100%;
    height: 360px;
`;

export default function SettlementTable() {
    const today = Temporal.Now.plainDateISO(zone);
    const records: Settlement[] = Array.from({ length: 30 }, (_, index) => {
        const date = today.subtract({ days: index }).toString();
        const count = 72 + (index * 17) % 61;
        return { id: date, dataRef: { date, count, amount: (count * 89.5).toFixed(2) } };
    });
    const [total, setTotal] = useState(0);
    const request: TableDataRequest<Settlement> = async ({ filters }) => {
        // 业务接口接收两个包含端点的 ISO 日历日期，不经 UTC 时间戳转换。
        const [start, end] = filters["$.date"]?.split("/") ?? [];
        const rows = start && end
            ? records.filter(({ dataRef }) => dataRef.date >= start && dataRef.date <= end)
            : records;
        setTotal(rows.length);
        return { rows, total: rows.length };
    };
    const dataSource = useTableDataSource(request);
    return (
        <>
            <DataType types={dataTypes}>
                <TablePro<Settlement>
                    className={tableStyle}
                    columns={columns}
                    dataSource={dataSource}
                    pagination={false}
                    filterBar
                    showRowNumber={false}
                />
            </DataType>
            <output aria-live="polite">共 {total} 个结算日</output>
        </>
    );
}
