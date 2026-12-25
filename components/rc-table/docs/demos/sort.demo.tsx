export const meta = {
    title: "单列与多列排序 · 年度薪酬",
    description: "10,000 名员工、22 列。可切换排序动效或只看 10 人。年度总薪酬＝月基本工资×12＋年度奖金＋年度股权折算。",
};
import { useState } from "@crab-dev/aot-dom";
import Checkbox from "@crab-dev/rc-checkbox";
import type { SortColumn } from "../../src/types.js";
import Table from "../../src/index.js";
import { employeeRows } from "./_mock.js";
import { DemoFrame, employeeColumns, noteStyle } from "./_shared.js";
const rows = employeeRows();
const sample = rows.slice(0, 10);
const performanceOrder = ["S", "A", "B", "C", "待评估"];
const columns = employeeColumns().map(column => ({
    ...column, sortable: true,
    ...(column.name === "$.performance" ? {
        sorter: (a: typeof rows[number], b: typeof rows[number]) =>
            performanceOrder.indexOf(a.dataRef.performance) - performanceOrder.indexOf(b.dataRef.performance),
    } : {}),
}));
export default function SortDemo() {
    const [sortColumns, setSortColumns] = useState<SortColumn[]>([{ columnName: "$.totalComp", direction: "desc" }]);
    const [animateSort, setAnimateSort] = useState(true);
    const [sampleOnly, setSampleOnly] = useState(false);
    const people = sampleOnly ? sample : rows;
    return <DemoFrame title="年度人员薪酬核对" rows={people.length} columns={columns.length}
        hint="默认按年度总薪酬降序。点击列头切换排序，按住 Shift 追加条件。勾选「仅看 10 人」后连续点击「工号」，观察同一批员工换位。"
        toolbar={<>
            <Checkbox checked={animateSort} onCheckedChange={setAnimateSort}>排序动效</Checkbox>
            <Checkbox checked={sampleOnly} onCheckedChange={setSampleOnly}>仅看 10 人</Checkbox>
        </>}
        footer={<p className={noteStyle} role="status">当前排序：{sortColumns.map(sort =>
            columns.find(col => col.name === sort.columnName)?.title + (sort.direction === "asc" ? " 升序" : " 降序")).join(" → ") || "原始顺序"}</p>}>
        {(width, height) => <Table aria-label="年度人员薪酬核对" width={width} height={height} rows={people} columns={columns}
            animateSort={animateSort}
            sortColumns={sortColumns} onSortColumnsChange={setSortColumns} />}
    </DemoFrame>;
}
