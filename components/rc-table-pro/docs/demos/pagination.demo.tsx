import { employeeAt } from "./employees.js";
export const meta = {
    title: "服务端分页 · 百万人事档案",
    description: "跳至第 50,000 页，核对最后一位员工的工号。切换每页条数时，接口根据 page 和 pageSize 只生成当前页，total 保持 100 万。",
};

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
    { name: "$.employeeNo", title: "工号",       dataType: "text",   width: 140, fixed: "left", align: ["center", "left"] },
    { name: "$.name",       title: "姓名",       dataType: "text",   width: 120, align: ["center", "left"] },
    { name: "$.department", title: "部门",       dataType: "text",   width: 140, align: ["center", "left"] },
    { name: "$.jobTitle",   title: "职位",       dataType: "text",   width: 180, align: ["center", "left"] },
    { name: "$.city",       title: "城市",       dataType: "text",   width: 120, align: ["center", "left"] },
    { name: "$.age",        title: "年龄",       dataType: "number", width: 80,  align: ["center", "right"] },
    { name: "$.salary",     title: "月薪（元）",  dataType: "number", width: 140, align: ["center", "right"] },
    { name: "$.hireDate",   title: "入职日期",    dataType: "text",   width: 140, align: ["center", "left"] },
];

const loadColumns = (): Promise<ProtocolColumnType[]> =>
    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));

const total = 1_000_000;
async function loadRows({ page, pageSize, signal }: TableQuery) {
    const start = (page - 1) * pageSize;
    await new Promise(resolve => setTimeout(resolve, 180));
    signal.throwIfAborted();
    const rows = [];
    for (let i = start; i < Math.min(start + pageSize, total); i++) rows.push(employeeAt(i));
    return { rows, total };
}

const containerStyle = css`
    width: 100%;
    height: 400px;
`;

const PaginationDemo = () => {
    const dataSource = useTableDataSource(loadRows);
    return (
        <TablePro<EmployeeRow>
            className={containerStyle}
            columns={loadColumns}
            dataSource={dataSource}
            sideBar={false}
            pagination={{
                defaultPageSize: 20,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: true,
                size: "small",
            }}
        />
    );
};

export default PaginationDemo;
