# SplitPane 分栏面板 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-split-pane` 涉及 [`components/rc-split-pane/src/__tests__/splitPane.test.tsx`](../../../components/rc-split-pane/src/__tests__/splitPane.test.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

水平与垂直分栏、双向布局、尺寸约束与记忆、键盘复位、受控和禁用状态。

复现第二个触点使 280 像素面板误增至 330 像素。修复后仅发起拖动的指针可改变尺寸或结束手势，失去捕获或窗口失焦时释放光标和文本选择锁。检查方向键步进、复位和重挂载恢复尺寸。

核对用例包括 [splitPane.test.tsx](../src/__tests__/splitPane.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 13 项。Wake 已采集源码的行覆盖率为 97.56%，分支覆盖为 69.13%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 5 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [分隔条键盘调整和复位时读屏值与面板宽度一致](demos/basic.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 basic 执行 10 轮重挂载，通过全部检查点。

- 连续拖动分隔条 20 步，拖动全程 382 ms，通过。
- 连续拖动分隔条 20 步，JS 堆占用 11 MiB，通过。

## 限制

每个文档同一时刻接受一个分栏拖动，尺寸记忆依赖浏览器存储可用。仍需实体触摸屏和触控笔验证。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
