# NumberEdit 数字输入框 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-number-edit → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

数字草稿确认、上下限和精度、科学计数法、键盘和滚轮步进、清除与原生表单提交。

确认时执行解析、限幅和舍入，在 Enter 触发原生提交前同步实际输入值。阈值示例可对照调整反馈与表单提交值。测试另覆盖连续失焦只确认一次、只读和禁用、步进按钮与后缀焦点。

核对用例包括 [numberEdit.test.tsx](../src/__tests__/numberEdit.test.tsx)、[format.test.ts](../src/__tests__/format.test.ts)、[suffix-focus.test.tsx](../src/__tests__/browser/suffix-focus.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 60 项。Wake 已采集源码的行覆盖率为 94.01%，分支覆盖为 72.27%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 7 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [按回车提交越界阈值时表单获取修正后的数值](demos/commit.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 range 执行 10 轮重挂载，通过全部检查点。

- 按步长增加数值，交互耗时 47 ms，通过。
- 按步长增加数值，JS 堆占用 9 MiB，通过。

## 限制

需在实际移动键盘与更多本地化分隔符组合中核实编辑体验。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
