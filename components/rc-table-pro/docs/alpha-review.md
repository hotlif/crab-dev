# TablePro 高级表格 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-table-pro → rc-auto-sizer → rc-hooks` 涉及 [`components/rc-hooks/src/useResizeObserver.ts`](../../../components/rc-hooks/src/useResizeObserver.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

分页与服务端排序、刷新请求、侧栏焦点、远程分块和百万行跳转。

检查了请求取消、缓存淘汰和异步结果归属。远程分块示例跳至第 900,015 行后返回首行。测试覆盖跨块跳转合并、迟到响应丢弃、失败块单独重试、刷新失败保留旧数据及结果缩小时重新定位。

核对用例包括 [blockCache.test.ts](../src/__tests__/blockCache.test.ts)、[useTableData.test.tsx](../src/__tests__/useTableData.test.tsx)、[remote-blocks.test.tsx](../src/__tests__/browser/remote-blocks.test.tsx)、[refresh.test.tsx](../src/__tests__/browser/refresh.test.tsx)、[sidebar-stacking.test.tsx](../src/__tests__/browser/sidebar-stacking.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 57 项。Wake 已采集源码的行覆盖率为 84.51%，分支覆盖为 52.87%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 15 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 2 项。

- [订单表调宽手柄同步实际列宽](demos/order-operations.demo.tsx)
- [快速调宽时手柄避开垂直滚动条](demos/order-operations.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 pagination 执行 10 轮重挂载，通过全部检查点。

- 打开员工表列设置，复杂交互耗时 118 ms，通过。
- 打开员工表列设置，JS 堆占用 20 MiB，通过。

## 限制

示例使用模拟请求。真实服务端的排序稳定性、翻页期间总数变化和大批量导出仍需结合业务接口验收。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
