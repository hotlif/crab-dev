# Dialog 对话框 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-dialog` 涉及 [`components/rc-dialog/src/dialog.tsx`](../../../components/rc-dialog/src/dialog.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

原生模态对话框、表单确认、取消、嵌套焦点和命令式 useConfirm。

受控关闭后再打开时，旧确认结果曾关闭新的对话框。现按打开周期隔离操作，旧结果不能移除新操作的忙碌状态。修复了原生 close 延迟送达时误关新窗口的问题，保留强制关闭同步。另查验异步期间重入、Esc 取消、滚动锁和卸载。

核对用例包括 [dialog.test.tsx](../src/__tests__/dialog.test.tsx)、[dialog-size.test.tsx](../src/__tests__/browser/dialog-size.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 33 项。Wake 已采集源码的行覆盖率为 97.75%，分支覆盖为 41.96%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 4 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 2 项。

- [异步确认时显示旋转指示环](demos/visual-matrix.demo.tsx)
- [异步取消时显示旋转指示环](demos/visual-matrix.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 dismiss、open 执行 10 轮重挂载，通过全部检查点。

- 打开确认对话框，响应耗时 67 ms，通过。
- 按 Esc 关闭，退场耗时 310 ms，通过。

## 限制

关闭会使旧结果失效，已发出的业务请求仍由调用方负责取消。自定义标题和操作区需自行提供可访问名称与关闭入口。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
