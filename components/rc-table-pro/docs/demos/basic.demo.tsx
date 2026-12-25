import { employeeAt } from "./employees.js";
export const meta = {
    title: "静态列与异步加载 · 员工花名册",
    description: "用 columns 声明固定工号列，useTableDataSource 异步加载 10,000 份员工档案。横向滚动核对部门、职位和入职日期。",
};

import { css } from "@crab-dev/css";
import TablePro, { useTableDataSource } from "@crab-dev/rc-table-pro";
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
    { name: "$.employeeNo", title: "工号",    dataType: "text",   width: 140, fixed: "left" },
    { name: "$.name",       title: "姓名",    dataType: "text",   width: 120 },
    { name: "$.department", title: "部门",    dataType: "text",   width: 140 },
    { name: "$.jobTitle",   title: "职位",    dataType: "text",   width: 180 },
    { name: "$.city",       title: "城市",    dataType: "text",   width: 120 },
    { name: "$.age",        title: "年龄",    dataType: "number", width: 80,  align: "right" },
    { name: "$.salary",     title: "月薪（元）", dataType: "number", width: 140, align: "right" },
    { name: "$.hireDate",   title: "入职日期", dataType: "text",   width: 140 },
];

const ROWS: EmployeeRow[] = Array.from({ length: 10_000 }, (_, i) => employeeAt(i));

const loadRows = (): Promise<EmployeeRow[]> =>
    new Promise((resolve) => setTimeout(() => resolve(ROWS), 400));

const containerStyle = css`
    width: 100%;
    height: 360px;
`;

const BasicDemo = () => {
    const dataSource = useTableDataSource(loadRows);
    return (
        <TablePro<EmployeeRow>
            className={containerStyle}
            columns={COLUMNS}
            dataSource={dataSource}
        />
    );
};

export default BasicDemo;
