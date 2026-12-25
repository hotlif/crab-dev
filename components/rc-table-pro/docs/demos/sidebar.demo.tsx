import { employeeAt } from "./employees.js";
import DataType, { type DataTypeItem } from '@crab-dev/rc-data-type';
import LineEdit from "@crab-dev/rc-line-edit";
export const meta = {
    title: "列管理与筛选 · 人员调配",
    description: "在城市列输入杭州并按 Enter，从 10,000 份档案中筛选。打开侧栏隐藏月薪列，再拖动部门列调整顺序。",
};

import { useState, useEffect } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import TablePro, { useTableDataSource, type TableQuery } from "@crab-dev/rc-table-pro";
import type { ProtocolColumnType } from "@crab-dev/rc-table-pro";
import type { Row } from "@crab-dev/rc-table";

interface EmployeeRow extends Row {
    dataRef: {
        employeeNo: string;
        name: string;
        department: string;
        jobTitle: string;
        city: string;
        age: number;
        salary: number;
        hireDate: string;
    };
}

const COLUMNS: ProtocolColumnType[] = [
    { name: "$.employeeNo", title: "工号",       dataType: "text",   width: 140, fixed: "left" },
    { name: "$.name",       title: "姓名",       dataType: "text",   width: 120 },
    { name: "$.department", title: "部门", filterable: true,       dataType: "text",   width: 140 },
    { name: "$.jobTitle",   title: "职位",       dataType: "text",   width: 180 },
    { name: "$.city",       title: "城市", filterable: true,       dataType: "text",   width: 120 },
    { name: "$.age",        title: "年龄",       dataType: "number", width: 80,  align: "right" },
    { name: "$.salary",     title: "月薪（元）",  dataType: "number", width: 140, align: "right" },
    { name: "$.hireDate",   title: "入职日期",    dataType: "text",   width: 140 },
];

const TextFilter = ({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) => {
    const [local, setLocal] = useState(value);
    useEffect(() => { setLocal(value); });
    return (
        <LineEdit size="small" aria-label="筛选列值"  type="text" value={local}
            onValueChange={setLocal}
            onKeyDown={(e) => { if (e.key === "Enter") onValueChange(local); }}
            placeholder="回车确认…" />
    );
};

const NumberFilter = ({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) => {
    const [local, setLocal] = useState(value);
    useEffect(() => { setLocal(value); });
    return (
        <LineEdit size="small" aria-label="筛选列值"  type="number" value={local}
            onValueChange={setLocal}
            onKeyDown={(e) => { if (e.key === "Enter") onValueChange(local); }}
            placeholder="回车确认…" />
    );
};

const dataTypes: DataTypeItem<EmployeeRow>[] = [
    {
        name: "text",
        editor: LineEdit,
        extensions: {
            table: {
                filterEditor: ({ value, onValueChange }) => <TextFilter value={value} onValueChange={onValueChange} />,
            },
        },
    },
    {
        name: "number",
        editor: LineEdit,
        extensions: {
            table: {
                filterEditor: ({ value, onValueChange }) => <NumberFilter value={value} onValueChange={onValueChange} />,
            },
        },
    },
];

const loadColumns = (): Promise<ProtocolColumnType[]> =>
    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));

const ALL_ROWS: EmployeeRow[] = Array.from({ length: 10_000 }, (_, i) => employeeAt(i));

const loadRows = ({ filters }: TableQuery): Promise<EmployeeRow[]> =>
    new Promise((resolve) =>
        setTimeout(() => {
            const result = ALL_ROWS.filter((row) =>
                Object.entries(filters).every(([col, kw]) => {
                    if (!kw) return true;
                    const key = col.replace(/^\$\./, "") as keyof EmployeeRow["dataRef"];
                    return String(row.dataRef[key] ?? "").toLowerCase().includes(kw.toLowerCase());
                })
            );
            resolve(result);
        }, 200)
    );

const containerStyle = css`
    width: 100%;
    height: 440px;
`;

const SidebarDemo = () => {
    const dataSource = useTableDataSource(loadRows);
    return (
        <DataType types={dataTypes}>
            <TablePro<EmployeeRow>
                className={containerStyle}
                columns={loadColumns}
                dataSource={dataSource}
                sideBar
                defaultSideBarOpen
                filterBar
                resizable
            />
        </DataType>
    );
};

export default SidebarDemo;
