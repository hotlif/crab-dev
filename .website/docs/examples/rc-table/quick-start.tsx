import Table from "@crab-dev/rc-table";

const rows = [
    { id: "1", dataRef: { product: "年度订阅", amount: 1280 } },
    { id: "2", dataRef: { product: "团队席位", amount: 320 } },
];
const columns = [
    { name: "$.product", title: "项目", width: 160 },
    { name: "$.amount", title: "金额", width: 120, sortable: true },
];

export default function Example() {
    return <Table aria-label="订单" rows={rows} columns={columns} width={300} height={160} />;
}
