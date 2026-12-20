# Flex 弹性布局 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-flex` 涉及 [`components/rc-flex/src/virtual-flex.tsx`](../../../components/rc-flex/src/virtual-flex.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

普通布局、动态间距、原生属性与焦点，等高虚拟列表、卡片换列及键盘翻页。

在含 40px 上下内边距的容器中复现 Page Down 漏掉第 4 行。翻页改用 AutoSizer 实测高度后，120px 和 80px 视口均逐页连续。另验证百万项首尾定位与缩量、RTL 卡片换列、保留编辑草稿、按键取消和异常高度恢复。未发现未解决的 P0。

核对用例包括 [flex.test.tsx](../src/__tests__/flex.test.tsx)、[flex-behavior.test.tsx](../src/__tests__/flex-behavior.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 9 项。Wake 已采集源码的行覆盖率为 98.76%，分支覆盖为 83.33%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 7 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [万条档案按可见高度翻页并可到达首尾](demos/virtual-list.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 virtual-list 执行 10 轮重挂载，通过全部检查点。

- 切换虚拟列表行高，复杂交互耗时 44 ms，通过。
- 切换虚拟列表行高，JS 堆占用 10 MiB，通过。

## 限制

默认主套件使用 Chromium，源码用例核对状态和挂载窗口，几何用例加载构建后的 ESM 和 CSS。尚未验证真机触控、其他浏览器和真实读屏。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
