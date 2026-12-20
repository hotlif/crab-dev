import { lifecycleFacts } from "../../../test/performance/lifecycle-policy.mjs";
import { metricsFor } from "../../../test/performance/policy.mjs";
import { samples } from "../../../test/performance/config.mjs";
import { GENERATED_MARKER } from "./format.mjs";

const page = (title, description, body, hidden = false) => `+++
title = "${title}"
description = "${description}"
kind = "guide"
status = "experimental"
${hidden ? "hidden = true" : ""}
+++

{/* ${GENERATED_MARKER} */}

# ${title}

${body}
`;
const revision = sha => `[${sha.slice(0, 8)}](https://github.com/hotlif/crab-dev/commit/${sha})`;
const limit = metric => (metric.min == null ? "≤ " + metric.max : "≥ " + metric.min) + " " + metric.unit;
const result = metric => metric.regression ? "回退" : metric.pass ? "达标" : "超限";
const change = metric => metric.change == null ? "—" : (metric.change > 0 ? "+" : "") + metric.change + "%";

// Compare only matching scenarios. A new demo must not erase an existing demo's history.
function historyFor(slug, history, metrics) {
    const scenarios = [...new Set(metrics.map(metric => metric.scenario))];
    const comparable = history.filter(run => run.environment === history.at(-1).environment)
        .map(run => ({ revision: run.revision, metrics: scenarios.flatMap(scenario => metricsFor(slug, run, [scenario])) }))
        .filter(run => run.metrics.length);
    const trend = metrics.map(({ scenario, key, label, unit }) => {
        const values = comparable.flatMap(run => run.metrics.filter(m => m.scenario === scenario && m.key === key).map(m => m.value));
        const name = `${scenario.name} · ${label}（${unit}）`;
        if (values.length < 2) return name + "仅有一次同环境记录，暂不计算趋势。";
        const low = Math.min(...values);
        const range = Math.max(...values) - low;
        const chart = values.map(v => "▁▂▃▄▅▆▇█"[Math.round((v - low) * 7 / (range || 1))]).join("");
        return `${name} ${chart}　${values.join(" → ")}`;
    });
    return { trend, revisions: comparable.map(run => run.revision) };
}

export function buildPerformancePages(packages, history, lifecycle) {
    const latest = history.at(-1);
    const summary = {};
    const details = {};
    const measured = [];
    const missing = [];
    const context = latest ? `${latest.date.slice(0, 16).replace("T", " ")} UTC · 提交 ${revision(latest.revision)} · ${latest.environment}` : "暂无数据";
    for (const { slug, title } of packages) {
        const metrics = metricsFor(slug, latest);
        const url = "/components/" + slug;
        if (!metrics.length) {
            missing.push(`[${title}](${url})`);
            continue;
        }
        const passed = metrics.filter(m => m.pass).length;
        const regressions = metrics.filter(m => m.regression).length;
        const baselineCount = metrics.filter(m => m.baseline !== null).length;
        const count = new Set(metrics.map(m => m.scenario.id)).size;
        const status = passed === metrics.length ? "全部达标" : regressions ? "存在回退" : "存在超限";
        const memory = lifecycleFacts(slug, lifecycle);
        const lifecycleLabel = memory.results.length && lifecycle
            ? memory.label + " · " + lifecycle.rounds + " 轮" : memory.label;
        measured.push(`| [${title}](/guides/performance-detail#${slug}) | ${count} | ${passed} / ${metrics.length} | ${status} | ${lifecycleLabel} |`);
        const core = metrics.filter(m => m.key === m.scenario.metrics[0] || !m.pass);
        summary[slug] = {
            lifecycle: lifecycleLabel,
            passed, total: metrics.length, count, regressions, baselineCount, date: latest.date.slice(0, 10),
            rows: core.map(m => ({ label: m.scenario.name + " · " + m.label, value: m.value + " " + m.unit,
                limit: limit(m), result: result(m), change: change(m) })),
        };
        const sections = [...new Set(metrics.map(m => m.scenario))].map(scenario => {
            const rows = metrics.filter(m => m.scenario === scenario).map(m =>
                [m.label, m.value + " " + m.unit, limit(m), String(m.baseline ?? "—"), change(m), result(m)]);
            const matrix = scenario.demo === "visual-matrix";
            const href = scenario.static ? "" : matrix
                ? `https://github.com/hotlif/crab-dev/blob/${latest.revision}${url}/docs/demos/${scenario.demo}.demo.tsx`
                : `${url}#demo-${scenario.demo}`;
            const method = scenario.static
                ? "静态检查 · 发布目录内全部 ESM 模块的未压缩字节数 · 每次构建测量一次"
                : `${scenario.stress ? "压力场景" : "核心交互"} · ${samples} 次采样`;
            return { name: scenario.name, href, link: matrix ? "验收示例源码" : "打开演示", method, rows };
        });
        if (lifecycle && memory.results.length) {
            const rows = memory.results.flatMap(({ points, name, label }) => {
                if (!points?.length) return [[name, "—", "—", "—", "—", label]];
                const start = points[0];
                const end = points.at(-1);
                return [
                    [name + " · 旧根存活", String(end.roots), "0", String(start.roots), String(end.roots - start.roots), label],
                    ["事件监听", String(end.listeners), "无持续增长", String(start.listeners), String(end.listeners - start.listeners), label],
                    ["DOM 节点", String(end.nodes), "趋势观察", String(start.nodes), String(end.nodes - start.nodes), "观察"],
                    ["GC 后 JS 堆 (KiB)", String(end.heap), "趋势观察", String(start.heap), String(end.heap - start.heap), "观察"],
                ];
            });
            sections.push({ name: "生命周期与内存", href: "/performance/lifecycle.json", link: "原始记录",
                method: lifecycleLabel + " · " + lifecycle.date.slice(0, 10) + " · Chromium " + lifecycle.browser + " · 同页重挂载" + (lifecycle.dirty ? " · 本地工作区" : ""), rows });
        }
        details[slug] = { title, status, passed, total: metrics.length, sections,
            base: baselineCount ? latest.base : null, ...historyFor(slug, history, metrics) };
    }
    const detailPage = page("组件性能详情", "按场景对比当前指标、预算和历史变化。", `import Report from "../site/performanceReport.js";

<Report />`, true);
    // Preserve the four original bookmarks without adding a route per new package.
    const bookmarks = new Map();
    for (const slug of ["rc-dialog", "rc-table", "rc-tree", "rc-virtual"]) {
        if (details[slug]) bookmarks.set(slug, page(details[slug].title + " · 性能报告", "按场景对比当前指标、预算和历史变化。",
            `import Report from "../../site/performanceReport.js";

<Report name="${slug}" />`, true));
    }
    const overview = page("组件性能报告", `${measured.length} / ${packages.length} 个包已有实测记录，未测包不计入达标率。`, `${context}

[测试规范与晋级门槛](/guides/performance) · [组件稳定性审计](/guides/stability-report) · [原始样本 JSON](/performance/samples.json)

生命周期检测独立采样。静态令牌包不涉及挂载。${lifecycle ? "[查看生命周期记录](/performance/lifecycle.json) · " + lifecycle.date.slice(0, 10) + (lifecycle.dirty ? " · 本地工作区" : "") : ""}

## 已测试组件

| 组件 | 场景 | 达标指标 | 结果 | 生命周期 |
| --- | --- | --- | --- | --- |
${measured.join("\n")}${missing.length ? "\n\n## 暂无数据\n\n" + missing.join(" · ") : ""}`);
    return { overview, details, detailPage, summary, bookmarks };
}
