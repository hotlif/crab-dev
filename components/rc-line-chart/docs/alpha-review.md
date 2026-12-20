# LineChart 折线图 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-line-chart → rc-auto-sizer → rc-hooks` 涉及 [`components/rc-hooks/src/useResizeObserver.ts`](../../../components/rc-hooks/src/useResizeObserver.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

缺测与零值、单点和极端数值、参考线、多系列图例、键盘导航与触控命中。

气温示例中 04:00 的零值仍可聚焦，向右键跳过 06:00 缺测点到达 08:00，向左返回零值。缺测时间仍保留在数据表中。布局测试核对空缺处断线及有限坐标，浏览器测试检查孤立点触控与缩放后焦点。

核对用例包括 [lineChart.test.tsx](../src/__tests__/lineChart.test.tsx)、[layout.test.ts](../src/__tests__/layout.test.ts)、[line-chart.test.tsx](../src/__tests__/browser/line-chart.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 12 项。Wake 已采集源码的行覆盖率为 87.17%，分支覆盖为 58.66%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 3 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [方向键保留零值，跳过缺测点](demos/missing-data.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 daily-range 执行 10 轮重挂载，通过全部检查点。

- 切换最高气温曲线，复杂交互耗时 61 ms，通过。
- 切换最高气温曲线，JS 堆占用 10 MiB，通过。

## 限制

类目轴按输入顺序等距排布。超密时间序列、真机触摸及长文本多语言标签仍需按实际数据规模验证。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
