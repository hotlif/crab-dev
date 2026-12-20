# LineEdit 单行输入框 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-line-edit → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

单行输入、清除、计数、密码可见性、禁用与只读、焦点和选区。

可清除示例同时包含有值、空值和禁用字段。清除时先返回输入框再更新值，受控方拒绝时恢复原值。测试覆盖操作按钮本地化和设计边界变化时保留草稿与选区。

核对用例包括 [lineEdit.test.tsx](../src/__tests__/lineEdit.test.tsx)、[placeholder.test.tsx](../src/__tests__/browser/placeholder.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 43 项。Wake 已采集源码的行覆盖率为 100%，分支覆盖为 31.81%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 10 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [清除搜索词后恢复焦点，禁用字段保持原值](demos/allow-clear.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 show-count 执行 10 轮重挂载，通过全部检查点。

- 连续输入 20 个字符，批量操作耗时 81 ms，通过。
- 连续输入 20 个字符，JS 堆占用 9 MiB，通过。

## 限制

仍需在移动输入法和密码管理器自动填充环境中复核选区与焦点。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
