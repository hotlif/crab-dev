# Tooltip 文字提示 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-tooltip → rc-config-provider` 涉及 [`components/rc-config-provider/src/locale.ts`](../../../components/rc-config-provider/src/locale.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

触发器包裹与显式引用、悬停和聚焦叠加、延迟关闭、Esc、描述关联与模态挂载。

悬停和聚焦任一继续时应保持描述。测试覆盖两种交互次序、跨到提示层、原有 aria-describedby 保留、空标题、箭头及原生对话框内的挂载位置。

核对用例包括 [tooltip.test.tsx](../src/__tests__/tooltip.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 24 项。Wake 已采集源码的行覆盖率为 99.54%，分支覆盖为 67.12%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 4 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [鼠标移出时保留键盘提示与描述](demos/basic.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 basic 执行 10 轮重挂载，通过全部检查点。

- 悬停至提示可见（含延时），悬停至可见 234 ms，通过。
- 悬停至提示可见（含延时），JS 堆占用 8 MiB，通过。

## 限制

提示适用于补充说明。触屏设备没有稳定的悬停入口，关键操作不能只通过悬停提示传达。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
