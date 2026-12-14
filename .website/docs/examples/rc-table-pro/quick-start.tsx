import { css } from "@crab-dev/css";
import TablePro, { type ProtocolColumnType } from "@crab-dev/rc-table-pro";

const frame = css`height: 320px;`;
const columns: ProtocolColumnType[] = [
    { name: "$.name", title: "姓名", dataType: "text", width: 120 },
    { name: "$.team", title: "团队", dataType: "text", width: 120 },
];
const rows = [
    { id: "1", dataRef: { name: "林晓", team: "设计" } },
    { id: "2", dataRef: { name: "周宁", team: "研发" } },
];

export default function Example() {
    return <TablePro className={frame} fetchColumns={async () => columns}
        fetchData={async () => rows} />;
}
