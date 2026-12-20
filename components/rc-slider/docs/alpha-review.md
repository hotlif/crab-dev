# Slider 滑块 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-slider` 涉及 [`components/rc-slider/src/slider.tsx`](../../../components/rc-slider/src/slider.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

拖动、键盘边界与步进、滚轮手势、RTL、动态范围和指针中断。

发现第二个触点会改变数值或中断拖动，丢失捕获后悬停仍可改值。两个回归用例先复现，改为仅跟踪起始指针并在失去捕获时结束，保留调用方事件。角度示例可双向核对滑块和数字框。

核对用例包括 [slider.test.tsx](../src/__tests__/slider.test.tsx)、[token-vars.test.ts](../src/__tests__/token-vars.test.ts)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 38 项。Wake 已采集源码的行覆盖率为 100%，分支覆盖为 26.49%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 4 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [数值输入与滑块双向同步并限制上界](demos/base.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 base 执行 10 轮重挂载，通过全部检查点。

- 键盘调整滑块数值，交互耗时 27 ms，通过。
- 键盘调整滑块数值，JS 堆占用 7 MiB，通过。

## 限制

多指交错通过合成指针事件复现，仍需在实体触控屏核实系统手势抢占。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
