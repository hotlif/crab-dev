# Table 表格 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-table` 涉及 [`components/rc-table/src/token.ts`](../../../components/rc-table/src/token.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

双向虚拟滚动、固定列与分组表头、排序动效、列宽调整、单元格选区和整行编辑。

核对固定列与列窗口的占位补偿、受控列宽回写和编辑提交的异步保护。测试检查滚动时保留单元格不重复渲染、窗口失焦撤销调宽预览、排序与减少动效设置、键盘框选粘贴及撤销。库存复核示例区分保存和取消。

核对用例包括 [performance.test.tsx](../src/__tests__/performance.test.tsx)、[table.test.tsx](../src/__tests__/browser/table.test.tsx)、[composite-keyboard.test.tsx](../src/__tests__/browser/composite-keyboard.test.tsx)、[sort-motion.test.tsx](../src/__tests__/browser/sort-motion.test.tsx)、[table.test.tsx](../src/__tests__/table.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 155 项。Wake 已采集源码的行覆盖率为 80.26%，分支覆盖为 64.01%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 25 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [窄屏固定列旁的调宽手柄可见且同步宽度](demos/columnResize.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 x、y 执行 10 轮重挂载，通过全部检查点。

- 千行千列 · 横向滚动，帧率 55 FPS，通过。
- 千行千列 · 横向滚动，P95 帧间隔 35 ms，通过。
- 千行千列 · 横向滚动，长任务 0 次，通过。
- 千行千列 · 横向滚动，挂载行数 15 行，通过。
- 千行千列 · 横向滚动，JS 堆占用 23 MiB，通过。
- 千行千列 · 纵向滚动，帧率 53 FPS，通过。
- 千行千列 · 纵向滚动，P95 帧间隔 33 ms，通过。
- 千行千列 · 纵向滚动，长任务 0 次，通过。
- 千行千列 · 纵向滚动，挂载行数 18 行，通过。
- 千行千列 · 纵向滚动，JS 堆占用 29 MiB，通过。

## 限制

百万单元格示例覆盖双向窗口，不能据此推断自定义单元格、动态行高与跨列合并同时启用时的帧耗时。业务方仍须验证后端保存失败的恢复流程。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
