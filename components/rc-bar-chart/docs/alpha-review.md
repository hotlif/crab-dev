# BarChart 柱状图 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-bar-chart → rc-auto-sizer → rc-hooks` 涉及 [`components/rc-hooks/src/useResizeObserver.ts`](../../../components/rc-hooks/src/useResizeObserver.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

分组和堆叠、横纵布局、动态图表、图例显隐、键盘读取和无障碍数据表。

在销售额示例中用方向键从华东移动到华南，切换数据集后核对华东由 820 更新到 620，柱体标签与数据表一致。包内测试覆盖缓动中切换减少动效、重挂载、参考线和调色板。

核对用例包括 [barChart.test.tsx](../src/__tests__/barChart.test.tsx)、[layout.test.ts](../src/__tests__/layout.test.ts)、[motionPolicy.test.tsx](../src/__tests__/motionPolicy.test.tsx)、[palette-pixels.test.tsx](../src/__tests__/browser/palette-pixels.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 85 项。Wake 已采集源码的行覆盖率为 90.16%，分支覆盖为 69.65%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 9 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [切换数据集后柱体和数据表同步更新](demos/live-update.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 live-update 执行 10 轮重挂载，通过全部检查点。

- 更新五组柱状图数据，复杂交互耗时 102 ms，通过。
- 更新五组柱状图数据，JS 堆占用 9 MiB，通过。

## 限制

当前最多展示八个系列。高频实时数据、多种图形设备的实际绘制成本和真实读屏体验仍需补充验收。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
