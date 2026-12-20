# ColorPicker 颜色选择器 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，运行时依赖有变更。例如 `rc-color-picker → rc-button` 涉及 [`components/rc-button/src/button.styles.ts`](../../../components/rc-button/src/button.styles.ts)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

色板与滑块、透明度、格式选择和输入校验、预览与确认、预设和取色器。

颜色草稿独立于已提交值。校验示例可输入非法颜色并修正，检查预览与提交结果。测试覆盖嵌套选择器不误关、取消编辑、外部值替换、取色被拒绝及卸载后迟到结果。

核对用例包括 [colorPickerPanel.test.tsx](../src/__tests__/colorPickerPanel.test.tsx)、[colorPickerSelectNesting.test.tsx](../src/__tests__/colorPickerSelectNesting.test.tsx)、[colorInput.eye-dropper.test.tsx](../src/__tests__/colorInput.eye-dropper.test.tsx)、[color-picker.test.tsx](../src/__tests__/browser/color-picker.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 71 项。Wake 已采集源码的行覆盖率为 95.02%，分支覆盖为 56.47%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 4 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 3 项。

- [键盘打开后面板焦点环与归焦](demos/colorPicker.demo.tsx)
- [已确认颜色完整换行](demos/visual-matrix.demo.tsx)
- [窄屏尺寸示例保持一组](demos/colorPicker.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 colorPicker 执行 10 轮重挂载，通过全部检查点。

- 打开主题色面板，复杂交互耗时 95 ms，通过。
- 打开主题色面板，JS 堆占用 12 MiB，通过。

## 限制

取色器依赖宿主能力及权限。还需在真实屏幕和广色域设备上复核颜色转换。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
