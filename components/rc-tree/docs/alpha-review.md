# Tree 树形控件 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-tree` 涉及 [`components/rc-tree/src/tree.tsx`](../../../components/rc-tree/src/tree.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

层级展开、异步加载、虚拟窗口、勾选与编辑、拖拽限制和键盘活动项。

数字 1 和字符串“1”作为不同节点标识时曾生成相同 DOM ID，现按标识类型区分，测试核对当前活动项与选中状态。另检查懒加载取消、禁止落入子树、拖拽卸载清理和节点离开虚拟窗口时移除失效焦点引用。

核对用例包括 [tree.test.tsx](../src/__tests__/tree.test.tsx)、[util.test.ts](../src/__tests__/util.test.ts)、[tree.test.tsx](../src/__tests__/browser/tree.test.tsx)、[custom-editor.test.tsx](../src/__tests__/custom-editor-browser/custom-editor.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 129 项。Wake 已采集源码的行覆盖率为 86.13%，分支覆盖为 60.71%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 12 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 4 项。

- [取消选择后保留键盘位置](demos/keyboard.demo.tsx)
- [虚拟滚动不遗留失效活动项](demos/expand-all.demo.tsx)
- [键盘导航按键对比度](demos/keyboard.demo.tsx)
- [编辑操作按键对比度](demos/inline-edit.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 collapse、expand 执行 10 轮重挂载，通过全部检查点。

- 展开全部节点，响应耗时 55 ms，通过。
- 折叠全部节点，退场耗时 319 ms，通过。

## 限制

业务端仍需提供稳定且唯一的节点标识。自定义编辑器的提交取消及焦点交接、超深层树的筛选和高延迟后端加载需要进一步验证。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
