# PdfEditor PDF 编辑器 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-pdf-editor` 涉及 [`components/rc-pdf-editor/src/drawing-surface.tsx`](../../../components/rc-pdf-editor/src/drawing-surface.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

本地 PDF 会话、打开与保存、只读限制、绘图操作、页面重排与跨页区域选择。

核对 Worker 会话、过期文档版本、保存失败保留修改和关闭守卫。修复无关指针取消事件误清空笔画、多选页拖动与跨页选区的问题，当前指针中断时仍取消操作。

核对用例包括 [session.test.ts](../src/__tests__/session.test.ts)、[pdf-editor.test.tsx](../src/__tests__/pdf-editor.test.tsx)、[drawing-surface.test.tsx](../src/__tests__/drawing-surface.test.tsx)、[page-selection.test.tsx](../src/__tests__/page-selection.test.tsx)、[region-selector.test.tsx](../src/__tests__/region-selector.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 110 项。Wake 已采集源码的行覆盖率为 95.7%，分支覆盖为 70.06%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 7 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [载入本地文档后首屏可以旋转](demos/basic.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 basic 执行 10 轮重挂载，通过全部检查点。

- 加载本地 PDF 并绘制首屏，文档打开耗时 750 ms，通过。
- 加载本地 PDF 并绘制首屏，JS 堆占用 12 MiB，通过。

## 限制

编辑文字需要配置适用字体，测试文件不能代表所有字体和复杂 PDF。业务文件往返保存与打印保真度仍需专项核实。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
