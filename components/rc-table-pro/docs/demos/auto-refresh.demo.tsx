import { useCell, useEffect, useRef } from "@crab-dev/aot-dom";
import DataType, { type DataTypeItem } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
export const meta = {
    title: "静默刷新 · 服务实例监控",
    description: "示例可见时，每 3 秒在后台更新 1,000 个实例的监控指标。刷新时可以继续滚动、选择行或操作侧栏。点击「立即刷新」可手动获取最新数据。",
};

import { css } from "@crab-dev/css";
import token from '@crab-dev/rc-token-semantic';
import TablePro, { useTableDataSource } from "@crab-dev/rc-table-pro";
import type { ProtocolColumnType } from "@crab-dev/rc-table-pro";
import type { Row } from "@crab-dev/rc-table";

interface MetricRow extends Row {
    dataRef: {
        service:    string;
        instance:   string;
        cpuPct:     number;
        memPct:     number;
        qps:        number;
        latencyMs:  number;
        status:     "healthy" | "warning" | "critical";
        updatedAt:  string;
    };
}

const SERVICES  = ["auth-service", "user-service", "order-service", "payment-service", "notify-service"];
const INSTANCES = Array.from({ length: 200 }, (_, i) => "inst-" + String(i + 1).padStart(3, "0"));
const STATUSES: MetricRow["dataRef"]["status"][] = ["healthy", "warning", "critical"];

const warningStyle = css`color: ${token.color.feedback.warning.text};`;
const criticalStyle = css`color: ${token.color.feedback.error.text};`;
const STATUS_STYLE: Record<string, string> = {
    healthy: css`color: ${token.color.feedback.success.text};`,
    warning: warningStyle,
    critical: criticalStyle,
};

function generateRows(): MetricRow[] {
    const now = new Date().toLocaleTimeString("zh-CN");
    return SERVICES.flatMap((svc, si) =>
        INSTANCES.map((inst, ii) => {
            const idx = (si * 3 + ii * 7) % 12;
            // 每次调用时引入随机抖动，模拟实时监控数据波动
            const cpu  = Math.min(99, 15 + idx * 7 + Math.round(Math.random() * 20));
            const mem  = Math.min(99, 30 + idx * 5 + Math.round(Math.random() * 15));
            const qps  = 100 + idx * 50 + Math.round(Math.random() * 80);
            const lat  = 5  + idx * 3  + Math.round(Math.random() * 20);
            const statusIdx = cpu > 80 ? 2 : cpu > 60 ? 1 : 0;
            return {
                id: `${si}-${ii}`,
                dataRef: {
                    service:   svc,
                    instance:  inst,
                    cpuPct:    cpu,
                    memPct:    mem,
                    qps,
                    latencyMs: lat,
                    status:    STATUSES[statusIdx],
                    updatedAt: now,
                },
            };
        })
    );
}

const COLUMNS: ProtocolColumnType[] = [
    { name: "$.service",   title: "服务",        dataType: "text",    width: 160, fixed: "left" },
    { name: "$.instance",  title: "实例",        dataType: "text",    width: 100 },
    { name: "$.cpuPct",   title: "CPU %",      dataType: "percent", width: 90,  align: "right" },
    { name: "$.memPct",   title: "内存 %",      dataType: "percent", width: 90,  align: "right" },
    { name: "$.qps",      title: "QPS",         dataType: "number",  width: 90,  align: "right" },
    { name: "$.latencyMs",title: "延迟（ms）",   dataType: "number",  width: 100, align: "right" },
    { name: "$.status",   title: "状态",         dataType: "status",  width: 90 },
    { name: "$.updatedAt",title: "更新时间",     dataType: "text",    width: 120 },
];

function Metric({ value, tone }: { value: string; tone?: string }) {
    return <span className={tone}>{value}</span>;
}

const dataTypes: DataTypeItem<MetricRow>[] = [
    {
        name: "percent",
        editor: LineEdit,
        extensions: {
            table: {
                render: ({ value }) => {
                    const n = Number(value ?? 0);
                    const className = n > 80 ? criticalStyle : n > 60 ? warningStyle : undefined;
                    return <Metric key={n} value={n + "%"} tone={className} />;
                },
            },
        },
    },
    {
        name: "status",
        editor: LineEdit,
        extensions: {
            table: {
                render: ({ value }) => {
                    const s = String(value ?? "");
                    const LABEL: Record<string, string> = { healthy: "正常", warning: "告警", critical: "严重" };
                    return (
                        <Metric key={s} tone={STATUS_STYLE[s]} value={LABEL[s] ?? s} />
                    );
                },
            },
        },
    },
];

const loadColumns = (): Promise<ProtocolColumnType[]> =>
    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 100));

const loadRows = (): Promise<MetricRow[]> =>
    new Promise((resolve) => setTimeout(() => resolve(generateRows()), 200));

const containerStyle = css`
    width: 100%;
    height: 420px;
`;

const AutoRefreshDemo = () => {
    const container = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useCell(false);
    useEffect(() => {
        const element = container.current;
        if (!element) return;
        let inView = typeof IntersectionObserver === "undefined";
        const sync = () => setVisible(inView && !document.hidden);
        const observer = inView ? null : new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
        });
        observer?.observe(element);
        document.addEventListener("visibilitychange", sync);
        sync();
        return () => {
            observer?.disconnect();
            document.removeEventListener("visibilitychange", sync);
        };
    }, []);
    const dataSource = useTableDataSource(loadRows);
    return (
        <div ref={container} className={containerStyle}>
            <DataType types={dataTypes}>
                <TablePro<MetricRow>
                    className={containerStyle}
                    columns={loadColumns}
                    dataSource={dataSource}
                    showRowNumber={false}
                    rowSelection={{ type: "checkbox" }}
                    sideBar
                    autoRefreshInterval={visible() ? 3000 : 0}
                />
            </DataType>
        </div>
    );
};

export default AutoRefreshDemo;
