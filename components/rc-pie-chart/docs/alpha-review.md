# PieChart 饼图 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-pie-chart → rc-auto-sizer → rc-hooks` 涉及 [`components/rc-hooks/src/useResizeObserver.ts`](../../../components/rc-hooks/src/useResizeObserver.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

扇区闭合、圆环命中、图例过滤和占比、键盘选取与原始下标映射。

工单示例隐藏商品咨询后，物流进度占比由 30% 变为 60%。键盘激活该扇区仍对应配送组的 18 件工单。测试另覆盖无正值的空态恢复、类别重排和环形空心区不可命中。

核对用例包括 [pieChart.test.tsx](../src/__tests__/pieChart.test.tsx)、[layout.test.ts](../src/__tests__/layout.test.ts)、[pie-chart.test.tsx](../src/__tests__/browser/pie-chart.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 12 项。Wake 已采集源码的行覆盖率为 93.53%，分支覆盖为 49.59%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 3 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [筛选图例后扇区占比更新并保留原始工单下标](demos/requests.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 storage 执行 10 轮重挂载，通过全部检查点。

- 隐藏应用扇区，复杂交互耗时 58 ms，通过。
- 隐藏应用扇区，JS 堆占用 9 MiB，通过。

## 限制

比例只按可见且有效的正数计算。大量极小扇区的真机点按、图例拥挤及读屏软件的百分比播报仍需补充验收。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
