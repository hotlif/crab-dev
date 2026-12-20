# DropdownContainer 下拉容器 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-dropdown-container → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

输入控件锚定、浮层测宽、焦点进出、嵌套 Portal 与 Esc 逐层关闭。

定位引用与字段外层分离。焦点转向子浮层时父层保留，只有离开当前分支才请求关闭。受控拒绝、原生 Tab 路径、焦点返回、跨文档监听释放均有针对性断言。

核对用例包括 [dropdownContainer.focus.test.tsx](../src/__tests__/dropdownContainer.focus.test.tsx)、[dropdownContainer.nested.test.tsx](../src/__tests__/dropdownContainer.nested.test.tsx)、[native-focus.test.tsx](../src/__tests__/published/native-focus.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 30 项。Wake 已采集源码的行覆盖率为 97.64%，分支覆盖为 67.94%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 2 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [键盘收起与重新展开浮层时保留输入焦点和内容](demos/base.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 base 执行 10 轮重挂载，通过全部检查点。

- 聚焦触发器并显示浮层，交互耗时 49 ms，通过。
- 聚焦触发器并显示浮层，JS 堆占用 8 MiB，通过。

## 限制

失焦关闭由 closeOnFocusOut 显式开启。自定义触发器仍需提供正确的控件引用，字段布局取决于消费组件。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
