export const meta = {
    title: "基础表格 · 企业采购订单",
    description: "3,000 笔采购订单、24 列，覆盖客户、商品、折扣、收款、仓储和交付信息，订单金额与收款状态相互关联。",
};
import { useState } from "@crab-dev/aot-dom";
import Checkbox from "@crab-dev/rc-checkbox";
import Table from "../../src/index.js";
import { makeOrders } from "./_mock.js";
import { DemoFrame, orderColumns } from "./_shared.js";
const rows = makeOrders();
const columns = orderColumns();
export default function BasisDemo() {
    const [smoothWheel, setSmoothWheel] = useState(true);
    return <DemoFrame title="企业采购订单台账" rows={rows.length} columns={columns.length}
        hint="用滚轮上下浏览，按住 Shift 横向查看收款、物流和配送备注。订单号固定，空白物流单号表示尚未发货。"
        toolbar={<Checkbox checked={smoothWheel} onCheckedChange={setSmoothWheel}>平滑滚动</Checkbox>}>
        {(width, height) => <Table smoothWheel={smoothWheel} aria-label="企业采购订单台账" width={width} height={height} rows={rows} columns={columns} />}
    </DemoFrame>;
}
