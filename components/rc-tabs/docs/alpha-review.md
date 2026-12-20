# Tabs 标签页 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-tabs → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

受控与默认选项、键盘导航和关闭、滚动可见性、指示器与面板保留。

关闭当前编辑器时优先转到下一个可用标签。拒绝或延后删除不会在后续更新时夺取焦点。核对 RTL 导航、隐藏面板销毁、容器缩放后的可见性和减少动效切换。

核对用例包括 [tabs.test.tsx](../src/__tests__/tabs.test.tsx)、[closable-demo.test.tsx](../src/__tests__/closable-demo.test.tsx)、[overflow.test.tsx](../src/__tests__/overflow.test.tsx)、[keyboard-close.test.tsx](../src/__tests__/browser/keyboard-close.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 26 项。Wake 已采集源码的行覆盖率为 99.09%，分支覆盖为 51.31%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 9 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [关闭中间标签后焦点与面板一致](demos/closable.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 basic 执行 10 轮重挂载，通过全部检查点。

- 切换日志面板，交互耗时 37 ms，通过。
- 切换日志面板，JS 堆占用 8 MiB，通过。

## 限制

受控模式需要调用方同步更新标签数组和选中值。示例覆盖中间及末尾标签删除，业务仍需自行决定清空全部标签后的焦点去向。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
