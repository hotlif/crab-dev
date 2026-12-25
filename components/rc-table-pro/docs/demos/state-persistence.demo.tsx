import { employeeAt } from "./employees.js";
export const meta = {
    title: "视图持久化 · 人事档案",
    description: "按姓名或城市排序，调整列宽、页码或每页条数，刷新后恢复上次浏览的视图。旧快照可继续使用。",
};

import { useRef, useState } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import TablePro, { useTableDataSource, type TableQuery } from "@crab-dev/rc-table-pro";
import token from "@crab-dev/rc-token-semantic";
import Button from "@crab-dev/rc-button";
import type { ProtocolColumnType, ProtocolTableState } from "@crab-dev/rc-table-pro";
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

const STORAGE_KEY = "rc-table-pro-demo-state";

function loadState(): ProtocolTableState | undefined {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as ProtocolTableState) : undefined;
    } catch {
        return undefined;
    }
}

function saveState(state: ProtocolTableState) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore */ }
}

const COLUMNS: ProtocolColumnType[] = [
    { name: "$.employeeNo", title: "工号",       dataType: "text",   width: 140, fixed: "left" },
    { name: "$.name",       title: "姓名",       dataType: "text",   width: 120, sortable: true },
    { name: "$.department", title: "部门",       dataType: "text",   width: 140 },
    { name: "$.jobTitle",   title: "职位",       dataType: "text",   width: 180 },
    { name: "$.city",       title: "城市",       dataType: "text",   width: 120, sortable: true },
    { name: "$.age",        title: "年龄",       dataType: "number", width: 80,  align: "right" },
    { name: "$.salary",     title: "月薪（元）",  dataType: "number", width: 140, align: "right" },
    { name: "$.hireDate",   title: "入职日期",    dataType: "text",   width: 140 },
];



const loadColumns = (): Promise<ProtocolColumnType[]> =>
    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));

const ALL_ROWS: EmployeeRow[] = Array.from({ length: 10_000 }, (_, i) => employeeAt(i));

const collator = new Intl.Collator("zh-CN");
const loadRows = async ({ page, pageSize, sort }: TableQuery) => {
    const rows = sort.length ? ALL_ROWS.slice().sort((a, b) => {
        for (const { columnName, direction } of sort) {
            const key = columnName === "$.city" ? "city" : "name";
            const delta = collator.compare(a.dataRef[key], b.dataRef[key]);
            if (delta) return direction === "asc" ? delta : -delta;
        }
        return 0;
    }) : ALL_ROWS;
    return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length };
};

const containerStyle = css`
    width: 100%;
    height: 420px;
`;

const toolbarStyle = css`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0 6px;
    font-size: 12px;
    color: ${token.color.text.secondary};
`;

const StatePersistenceDemo = () => {
    // 从 localStorage 读取初始状态（仅首次渲染时执行）
    const initialStateRef = useRef(loadState());
    const [saveCount, setSaveCount] = useState(0);

    const handleStateChange = (state: ProtocolTableState) => {
        saveState(state);
        setSaveCount(c => c + 1);
    };

    const handleReset = () => {
        localStorage.removeItem(STORAGE_KEY);
        // 重新挂载组件以应用空初始状态（开发演示用途）
        window.location.reload();
    };

    const dataSource = useTableDataSource(loadRows);
    return (
        <div>
            <div className={toolbarStyle}>
                <span>
                    状态已保存 <strong>{saveCount}</strong> 次到 localStorage（key: <code>{STORAGE_KEY}</code>）
                </span>
                <Button size="xs" danger onClick={handleReset}>
                    清除并刷新
                </Button>
            </div>
            <TablePro<EmployeeRow>
                className={containerStyle}
                columns={loadColumns} sortMode="server"
                dataSource={dataSource}
                showSearchBar
                pagination={{ defaultPageSize: 10, showSizeChanger: true }}
                sideBar
                defaultSideBarOpen
                resizable
                initialState={initialStateRef.current}
                onStateChange={handleStateChange}
            />
        </div>
    );
};

export default StatePersistenceDemo;
