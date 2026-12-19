import { audit, readBaseline } from "../../../scripts/stability.mjs";
import { GENERATED_MARKER } from "./format.mjs";

const labels = { experimental: "Experimental", alpha: "Alpha", beta: "Beta", rc: "RC", stable: "Stable", deprecated: "Deprecated" };
const percent = value => value == null ? "待测" : value + "%";

export async function createStabilityReport(manifest) {
    const baseline = await readBaseline();
    const rows = await audit(manifest.packages, baseline);
    return { report: renderReport(manifest, baseline, rows), details: stabilityDetails(manifest, baseline, rows) };
}

export function regressionSummary(regression) {
    if (!regression) return "—";
    return regression.passed === regression.total ? regression.passed + " / " + regression.total : "待复测";
}

function renderReport(manifest, baseline, rows) {
    const totals = Object.entries(labels).map(([key, label]) => label + " " + rows.filter(row => row.status === key).length).join(" · ");
    const measured = rows.filter(row => row.coverage);
    const target = measured.filter(({ coverage }) => coverage.lines >= 90 && coverage.branches >= 85);
    const visual = { partial: "部分覆盖", verified: "已验收", "not-applicable": "无独立视觉" };
    const table = rows.map((row, i) => {
        const { slug, title, status, coverage, unit, browser, demos } = row;
        const metrics = slug === "rc-token-global" ? "令牌契约 | —" : percent(coverage?.lines) + " | " + percent(coverage?.branches);
        return `| [${title}](/components/${slug}) | ${labels[status]} | ${metrics} | ${unit} / ${browser} | ${demos} | ${regressionSummary(row.regression)} | ${visual[manifest.packages[i].designCoverage.crab]} |`;
    });
    return `+++
title = "组件稳定性审计"
description = "逐包查看生命周期、源码覆盖率、演示与视觉验收情况。"
kind = "guide"
status = "experimental"
+++

{/* ${GENERATED_MARKER} */}

# 组件稳定性审计

${rows.length} 个包 · ${totals}

[查看晋级标准与验收流程](/guides/stability) · [组件性能报告](/guides/performance-report)

## 覆盖基线

基线提交 [${baseline.revision.slice(0, 8)}](https://github.com/hotlif/crab-dev/commit/${baseline.revision})。有 ${measured.length} 个包提供了源码行覆盖数据，${target.length} 个同时达到行覆盖率 90% 和分支覆盖率 85% 的目标。通过这两项仍需审查功能、兼容性和生产记录。

表中的覆盖率来自该次 Wake 测试报告。待测表示未取得可计算的分母。测试列为当前源码中的测试文件总数和其中按浏览器目录组织的文件数，演示列为示例文件数。文件数量不能证明测试通过。查看[视觉验收依据](/guides/design-coverage)。

交互回归列记录官网生产演示的通过数和登记数。待复测表示场景未全部通过、证据缺失或相关源码已变化。破折号表示尚未登记专项场景。详见[回归测试与晋级条件](/guides/stability#官网交互回归)。

## 逐包结果

| 包 | 阶段 | 行 | 分支 | 测试 / 浏览器目录 | 演示 | 交互回归 | 视觉 |
| --- | --- | --- | --- | --- | --- | --- | --- |
${table.join("\n")}
`;
}

const checkNames = {
    engineering: "工程检查", behavior: "核心功能验收", browsers: "浏览器兼容性",
    docs: "文档验收", accessibility: "无障碍验收", visual: "视觉验收",
    performance: "性能验收", compatibility: "升级兼容性", "组件测试": "已编写组件测试",
};

export function stabilityDetails(manifest, baseline, rows) {
    return Object.fromEntries(rows.map(({ slug, coverage, next, checks }, i) => [slug, {
        lines: coverage?.lines ?? null,
        branches: coverage?.branches ?? null,
        passed: baseline.packages[slug]?.passed ?? null,
        visual: manifest.packages[i].designCoverage.crab,
        next: labels[next] ?? null,
        checks: checks.map(([key, met]) => [checkNames[key] ?? key, met]),
    }]));
}
