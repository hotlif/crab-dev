# TextEdit 多行文本输入框 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-text-edit → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

多行输入、自动尺寸、字符计数、清除、禁用及校验说明。

清除操作在更新文本前恢复文本域焦点，禁用和只读时不展示清除操作。示例可清空多行内容并继续输入。测试覆盖拒绝受控清除、非受控计数、错误说明和尺寸。

核对用例包括 [textEdit.test.tsx](../src/__tests__/textEdit.test.tsx)、[sizing.test.tsx](../src/__tests__/browser/sizing.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 37 项。Wake 已采集源码的行覆盖率为 100%，分支覆盖为 24.06%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 10 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [键盘清空多行草稿后可继续输入](demos/allow-clear.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 auto-size 执行 10 轮重挂载，通过全部检查点。

- 多行输入并自动增高，批量操作耗时 54 ms，通过。
- 多行输入并自动增高，JS 堆占用 10 MiB，通过。

## 限制

还需核对多语言长文本、软键盘与缩放共同作用下的自动高度和光标可见性。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
