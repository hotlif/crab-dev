# Card 卡片 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-card → rc-config-provider` 涉及 [`components/rc-config-provider/src/locale.ts`](../../../components/rc-config-provider/src/locale.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

整卡激活、标题与操作区、组合插槽、禁用和加载占位。

审查鼠标和键盘事件边界。测试覆盖次级操作移除自身后仍不触发整卡、加载中阻断主操作、内容恢复和两轮切换时各占位位置。

核对用例包括 [card.test.tsx](../src/__tests__/card.test.tsx)、[demo-focus.test.tsx](../src/__tests__/demo-focus.test.tsx)、[loading-layout.test.tsx](../src/__tests__/browser/loading-layout.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 25 项。Wake 已采集源码的行覆盖率为 99.28%，分支覆盖为 40.37%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 9 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 3 项。

- [编辑与整卡动作隔离 · click](demos/clickable.demo.tsx)
- [编辑与整卡动作隔离 · Enter](demos/clickable.demo.tsx)
- [编辑与整卡动作隔离 · Space](demos/clickable.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 composition 执行 10 轮重挂载，通过全部检查点。

- 确认卡片操作并更新反馈，交互耗时 32 ms，通过。
- 确认卡片操作并更新反馈，JS 堆占用 8 MiB，通过。

## 限制

自定义加载插槽需自行匹配真实内容尺寸，动态媒体和长译文仍需在业务容器检查。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
