# FlowDiagram 流程图 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-flow-diagram → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

节点布局、端口连接与重连、手动改线、视口换算及中断和撤销。

连线预览不写入历史，松手按最终端口仅提交一次。用例区分失焦、切换文档、只读和停用时的取消，核对不同缩放倍率下的命中和 400 个节点场景中未受影响路径的复用。

核对用例包括 [connections.test.tsx](../src/__tests__/connections.test.tsx)、[interaction.test.tsx](../src/__tests__/interaction.test.tsx)、[incremental-routing.test.ts](../src/__tests__/incremental-routing.test.ts)、[layout-control.test.tsx](../src/__tests__/layout-control.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 33 项。Wake 已采集源码的行覆盖率为 89.52%，分支覆盖为 79.71%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 8 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [改接连线可以撤销，切换只读后拒绝再次提交](demos/editing.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 editing 执行 10 轮重挂载，通过全部检查点。

- 改接连线并提交路由，复杂交互耗时 55 ms，通过。
- 改接连线并提交路由，JS 堆占用 10 MiB，通过。

## 限制

路径复用断言只量化重算范围，复杂业务图的整帧耗时和真实触控精度仍需单独验收。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
