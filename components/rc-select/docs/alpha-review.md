# Select 选择器 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-select → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

单选与多选、搜索、清除、禁用、加载中操作、浮层定位与焦点。

禁用项和组标题不可选。清除示例以真实选择值判断操作是否可用。交互测试覆盖输入法候选、搜索唯一匹配、键盘确认、受控拒绝关闭和多选标签删除，浏览器测试区分字段与辅助文字的定位边界。

核对用例包括 [select.test.tsx](../src/__tests__/select.test.tsx)、[select.critical-bugs.test.tsx](../src/__tests__/select.critical-bugs.test.tsx)、[field-position.test.tsx](../src/__tests__/browser/field-position.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 57 项。Wake 已采集源码的行覆盖率为 97.23%，分支覆盖为 47.56%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 12 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [输入法组合期间保留候选](demos/searchable.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 searchable 执行 10 轮重挂载，通过全部检查点。

- 打开并筛选城市选项，复杂交互耗时 81 ms，通过。
- 打开并筛选城市选项，JS 堆占用 11 MiB，通过。

## 限制

还需核对原生输入法、读屏软件和触屏软键盘共同作用下的组合框焦点。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
