# Skeleton 骨架屏 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-skeleton` 涉及 [`components/rc-skeleton/src/skeleton.tsx`](../../../components/rc-skeleton/src/skeleton.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

文本行、块状和圆形占位、加载切换及尺寸推导。

复现并修复计算行数为 NaN 时文本占位消失的问题，非有限行数统一回退为一行。新增用例依次切换 NaN、无穷大和 3.5，核对行数为 1、1、3。另查验圆形单轴尺寸和重新加载焦点用例。

核对用例包括 [skeleton.test.tsx](../src/__tests__/skeleton.test.tsx)、[demo-focus.test.tsx](../src/__tests__/demo-focus.test.tsx)、[circle-geometry.test.tsx](../src/__tests__/browser/circle-geometry.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 11 项。Wake 已采集源码的行覆盖率为 98.85%，分支覆盖为 39.39%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 6 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 2 项。

- [长文本下的窄屏布局](demos/visual-matrix.demo.tsx)
- [重新加载时按钮显示旋转指示环](demos/loaded.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 loaded 执行 10 轮重挂载，通过全部检查点。

- 切换至骨架占位，交互耗时 39 ms，通过。
- 切换至骨架占位，JS 堆占用 8 MiB，通过。

## 限制

页面仍需根据真实内容设置占位尺寸，并为读屏用户单独提供加载进度说明。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
