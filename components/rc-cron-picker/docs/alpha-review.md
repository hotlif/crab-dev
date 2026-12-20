# CronPicker Cron 表达式选择器 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-cron-picker → rc-config-provider` 涉及 [`components/rc-config-provider/src/locale.ts`](../../../components/rc-config-provider/src/locale.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

五段表达式解析、规范化、周期和范围编辑、执行时间预览及只读输入。

非法草稿不能覆盖已提交的计划，Escape 依次关闭模式菜单和面板。受控预设示例可切换工作日与每月计划。解析用例覆盖闰日、日和星期并集以及不存在的执行日期。

核对用例包括 [cron.test.ts](../src/__tests__/cron.test.ts)、[cronPicker.test.tsx](../src/__tests__/cronPicker.test.tsx)、[cronPicker.test.tsx](../src/__tests__/browser/cronPicker.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 57 项。Wake 已采集源码的行覆盖率为 94.84%，分支覆盖为 73.77%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 5 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [输入与弹层展开状态 · basic](demos/basic.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 basic 执行 10 轮重挂载，通过全部检查点。

- 展开定时计划设置，复杂交互耗时 146 ms，通过。
- 展开定时计划设置，JS 堆占用 13 MiB，通过。

## 限制

预览适用于组件定义的五段语法，仍需结合业务时区复核夏令时切换及实际调度器差异。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
