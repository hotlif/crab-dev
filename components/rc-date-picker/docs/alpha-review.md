# DatePicker 日期选择器 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-date-picker` 涉及 [`components/rc-date-picker/src/panels/timePickerDial.tsx`](../../../components/rc-date-picker/src/panels/timePickerDial.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

日期范围、时间与日期时间、时区及精度、表盘与数字输入、清除和焦点恢复。

时间表盘原先会被其他触点取消或丢失捕获打断，导致未接收原触点松开时选中的小时。两个回归用例复现后改为按指针标识结束拖动。另有日期范围、窄屏切换、输入法组合和受控清除测试。

核对用例包括 [timePickerPanel.test.tsx](../src/__tests__/timePickerPanel.test.tsx)、[datePickerPanel.test.tsx](../src/__tests__/datePickerPanel.test.tsx)、[temporal.test.ts](../src/__tests__/temporal.test.ts)、[viewport-fallback.test.ts](../src/__tests__/browser/viewport-fallback.test.ts)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](../../../stability-baseline.json)通过 124 项。Wake 已采集源码的行覆盖率为 93.52%，分支覆盖为 53.61%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 12 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](../../../test/ui-regression/evidence.json)通过 4 项。

- [输入与弹层展开状态 · datePicker](demos/datePicker.demo.tsx)
- [输入与弹层展开状态 · dateTimePicker](demos/dateTimePicker.demo.tsx)
- [输入与弹层展开状态 · timePicker](demos/timePicker.demo.tsx)
- [短屏确认按钮首开可见](demos/dateTimePicker.demo.tsx)

[性能采样](../../../test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](../../../.website/public/performance/lifecycle.json)对 datePicker 执行 10 轮重挂载，通过全部检查点。

- 展开日历面板，复杂交互耗时 76 ms，通过。
- 展开日历面板，JS 堆占用 14 MiB，通过。

## 限制

宿主须提供 Temporal。多指中断使用合成事件，真机手势及更多时区日历组合仍待验证。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
