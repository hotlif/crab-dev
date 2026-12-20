# Notification 通知提醒 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-notification → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

六个通知位置、任务键更新、任务切换、关闭句柄、堆叠与焦点暂停。

相同任务键复用已有通知。各方向独立计时，前台通知可操作，被覆盖的通知暂停交互。测试核对键盘聚焦时暂停、关闭回调只执行一次与剩余任务接替。

核对用例包括 [useNotification.test.tsx](../src/__tests__/useNotification.test.tsx)、[notification.test.tsx](../src/__tests__/notification.test.tsx)、[close-role.test.tsx](../src/__tests__/browser/close-role.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 28 项。Wake 已采集源码的行覆盖率为 99.49%，分支覆盖为 45%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 5 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [重试同一任务原位更新并可关闭通知](demos/tasks.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 stack 执行 10 轮重挂载，通过全部检查点。

- 连续发送三条通知，复杂交互耗时 56 ms，通过。
- 连续发送三条通知，JS 堆占用 10 MiB，通过。

## 限制

依赖原生 Popover 和有效的触发元素。跨窗口、触发元素卸载后的焦点路径以及真机辅助技术播报仍需额外核验。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
