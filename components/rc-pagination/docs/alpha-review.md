# Pagination 分页 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-pagination` 涉及 [`components/rc-pagination/src/pagination.tsx`](../../../components/rc-pagination/src/pagination.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

受控与非受控翻页、每页条数、快速跳转、禁用、窄屏和双向文字导航。

复现并修复了跳转框有焦点时禁用触发失焦翻页的缺陷，核对页码保持不变且无回调。多个分页器现在保留独立的导航名称。测试另覆盖调整每页条数后保留首项、首尾边界、快速跳转与点击优先级和键盘焦点转移。

核对用例包括 [pagination.test.tsx](../src/__tests__/pagination.test.tsx)、[disabled-current.test.tsx](../src/__tests__/browser/disabled-current.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 24 项。Wake 已采集源码的行覆盖率为 97.79%，分支覆盖为 27.84%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 9 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 3 项。

- [待提交的跳转页码不会覆盖数字按钮](demos/quick-jumper.demo.tsx)
- [待提交的跳转页码不会覆盖下一页](demos/quick-jumper.demo.tsx)
- [跳转省略号消失后焦点移到当前页](demos/many-pages.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 many-pages 执行 10 轮重挂载，通过全部检查点。

- 大页数切换到下一页，交互耗时 52 ms，通过。
- 大页数切换到下一页，JS 堆占用 10 MiB，通过。

## 限制

分页器不负责远程结果同步。业务侧须处理翻页期间总量变化、请求失败和迟到结果，另需真机核对软键盘及读屏导航。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
