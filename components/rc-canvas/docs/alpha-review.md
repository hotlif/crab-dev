# Canvas WebGL 画布 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-canvas` 涉及 [`components/rc-canvas/src/shapes/minimap.tsx`](../../../components/rc-canvas/src/shapes/minimap.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

WebGL 2 绘制、画布尺寸与像素比、视口和小地图、图元拖动、文字编辑及资源释放。

核查受控重绘期间的拖拽、上下文恢复和纹理释放。修复第二个指针可改变或中止小地图拖动的问题。新增浏览器用例检查失去捕获后退出拖动，下一次手势可正常开始和取消。

核对用例包括 [canvas.test.tsx](../src/__tests__/canvas.test.tsx)、[minimap-pixels.test.ts](../src/__tests__/browser/minimap-pixels.test.ts)、[text-editing.test.tsx](../src/__tests__/text-editing.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 153 项。Wake 已采集源码的行覆盖率为 86.77%，分支覆盖为 72.34%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 17 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [拖动卡片后原位置释放命中区域](demos/draggable.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 draggable 执行 10 轮重挂载，通过全部检查点。

- 连续拖动卡片 20 步，拖动全程 409 ms，通过。
- 连续拖动卡片 20 步，JS 堆占用 13 MiB，通过。

## 限制

小地图测试模拟指针捕获，仍需在触控设备和多种显卡上核实手势与文字像素表现。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
