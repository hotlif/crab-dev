# Prose 长文本排版 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-prose` 涉及 [`components/rc-prose/src/token.ts`](../../../components/rc-prose/src/token.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

语义容器、正文样式隔离、反色、长代码及宽表的局部滚动。

审查带名称滚动区与焦点保留。测试覆盖宿主样式重置、not-prose 退出范围、宽表与代码独立滚动、方向切换及反色对比度。

核对用例包括 [prose.test.tsx](../src/__tests__/prose.test.tsx)、[prose.test.tsx](../src/__tests__/browser/prose.test.tsx)、[token-contrast.test.ts](../src/__tests__/token-contrast.test.ts)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 17 项。Wake 已采集源码的行覆盖率为 100%，分支覆盖为 6.66%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 8 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 3 项。

- [正文链接默认可辨认](demos/basic.demo.tsx)
- [尺寸标签对比度](demos/size.demo.tsx)
- [语义标签对比度](demos/semantic-tag.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 table 执行 10 轮重挂载，通过全部检查点。

- 富文本表格重挂载 5 次，批量操作耗时 109 ms，通过。
- 富文本表格重挂载 5 次，JS 堆占用 11 MiB，通过。

## 限制

第三方富文本和自定义宿主重置仍需对照检查，尤其是嵌套控件的焦点轮廓。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
