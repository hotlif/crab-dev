# DatePicker 日期选择器 · Alpha 验收

**Alpha，适合团队内部试用。** Codex 于 2026-12-19 UTC 根据[稳定性规范](../../../.website/docs/guides/stability.mdx)核对核心行为和工程验收。

## 工程验收

[PR #153](https://github.com/hotlif/crab-dev/pull/153) 的被测提交为 [0812160721b2521a36272385b4dbc50791190b80](https://github.com/hotlif/crab-dev/commit/0812160721b2521a36272385b4dbc50791190b80)。[GitHub Actions](https://github.com/hotlif/crab-dev/actions/runs/50544372967) 的 27 项作业全部通过，包括 Linux 与 Windows 的构建、测试和官网交互回归，以及性能对比、生命周期检测和最终质量门禁。

本次仅评估内部试用条件。未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。没有生产项目，项目标识和观察起止日期不适用。

本轮合入时间表盘的多指拖动修复。[回归用例](../src/__tests__/timePickerPanel.test.tsx)检查其他触点取消或丢失捕获后，原触点仍能完成选择。#153 的验收记录仅适用于上述被测提交，本轮修复由新增的 PR 检查覆盖。

## 核心行为

新增 RangePicker，在既有单日期、日期时间、时间选择与表盘回归外检查跨年、反向选择、时区、夏令时、快捷区间、日期时间精度、取消、清除及焦点归还。Table Pro 结算日示例检查确认前后和清除时的查询结果。

曾复现窄屏相邻日期的点击范围重叠、嵌套文档选错日历列数及短视口确认按钮被截断。已使用触发器所在视口和实际单元格宽度，单独滚动日历。真实浏览器补测 320px 视口和双月布局。

## 本地复测

Codex 于 2026-12-19 UTC 核对源码提交 `04ac7a580ee240b137c752772f7e3a9945fb5f04`。环境为 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3、Chromium 156.0.8078.79。

[主测试套件](../../../stability-baseline.json)通过 132 项，行覆盖率 94.17%，分支覆盖率 56.29%。[组件交互回归](../../../test/ui-regression/evidence.json)通过 5 / 5 项。

[性能测试](../../../test/performance/history.json)每个交互预热后测量 5 次，表中为中位数。[生命周期检测](../../../.website/public/performance/lifecycle.json)对 2 个场景分别重挂载 10 轮，全部通过。

| 场景 | 指标 | 中位数 | 预算 |
| --- | --- | ---: | ---: |
| 展开日历面板 | 复杂交互耗时 | 90 ms | ≤ 600 ms |
| 展开日历面板 | JS 堆占用 | 14 MiB | ≤ 180 MiB |
| 打开双日历并确认近 7 天 | 复杂交互耗时 | 426 ms | ≤ 600 ms |
| 打开双日历并确认近 7 天 | JS 堆占用 | 18 MiB | ≤ 180 MiB |

## 限制

宿主须提供 Temporal。触控采用浏览器模拟，未覆盖全部真机和时区。

尚未完成多浏览器、完整视觉矩阵和人工读屏验收。
