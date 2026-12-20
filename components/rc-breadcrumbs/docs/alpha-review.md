# Breadcrumbs 面包屑导航 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-breadcrumbs` 涉及 [`components/rc-breadcrumbs/src/breadcrumbs.tsx`](../../../components/rc-breadcrumbs/src/breadcrumbs.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

层级链接、动作和禁用项、当前位置、路径折叠及焦点恢复。

复现并修复 Shadow DOM 中 Escape 关闭路径后丢失焦点的问题。原实现读取宿主文档，现从路径所在根节点判断焦点。用例还检查 maxCount 为 2 时保留当前页、Tab 顺序及语言变化。

核对用例包括 [breadcrumbs.test.tsx](../src/__tests__/breadcrumbs.test.tsx)、[token-vars.test.ts](../src/__tests__/token-vars.test.ts)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 13 项。Wake 已采集源码的行覆盖率为 98.19%，分支覆盖为 41.53%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 6 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [展开路径后跳过禁用项并用 Escape 返回展开按钮](demos/collapsed-path.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 collapsed-path 执行 10 轮重挂载，通过全部检查点。

- 打开折叠路径，交互耗时 44 ms，通过。
- 打开折叠路径，JS 堆占用 8 MiB，通过。

## 限制

异步路由跳转后目标页的焦点管理仍由接入方负责。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
