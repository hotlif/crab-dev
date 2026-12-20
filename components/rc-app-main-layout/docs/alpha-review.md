# AppMainLayout 布局 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-app-main-layout` 涉及 [`components/rc-app-main-layout/src/tabBar.tsx`](../../../components/rc-app-main-layout/src/tabBar.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

在全库基线之后，针对标签页按下未达到拖拽阈值时被移除或换位的情况补充了两条用例。修复前这两种情况下下一次拖动都会失效。修复提交 `d70481b3681b222262326912e0ff146e241c68c3` 的主套件 45 项、浏览器 6 项均通过。已在该版本复跑布局演示、官网交互、性能和 10 轮重挂载。下列全库覆盖率、测试数、性能和生命周期数据仍按原被测提交列出。

## 核心行为

侧栏与移动抽屉的选中项、标签页切换与重载、拖动排序和键盘焦点。

切换标签保留草稿，重载只替换目标页，关闭当前页后选中邻居。修复其他指针移动会触发标签重排的问题，拖动失去捕获时撤销预览。回归覆盖触摸滚动、减少动效和从右到左的排序。

核对用例包括 [layout.test.tsx](../src/__tests__/layout.test.tsx)、[tabBar.test.tsx](../src/__tests__/tabBar.test.tsx)、[sidebar-selection.test.tsx](../src/__tests__/browser/sidebar-selection.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 43 项。Wake 已采集源码的行覆盖率为 94.68%，分支覆盖为 42.78%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 3 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [从侧栏打开页面并在标签切换后保留备注](demos/base.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 base 执行 10 轮重挂载，通过全部检查点。

- 折叠工作台侧栏，交互耗时 66 ms，通过。
- 折叠工作台侧栏，JS 堆占用 10 MiB，通过。

## 限制

菜单与业务页面的键值对应关系由宿主决定，仍需用实际账号、权限和路由核对跳转。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
