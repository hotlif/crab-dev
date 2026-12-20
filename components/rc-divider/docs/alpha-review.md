# Divider 分割线 · Alpha 验收

**Alpha，限内部试用。** 工程验收对应被测提交 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)。[该版本 CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 项作业全部通过，包括 Linux 与 Windows 的构建、类型、lint、令牌、公开导出、独立安装和测试。

逐包比较全库基线提交 `344cb37c` 与 CI 被测提交，核对了 Git 目录对象 `930f3bbe446534adce8b6e350f745c83f5934bb0`。包内源码、测试、文档、依赖声明及令牌文件均与被测提交相同，包的运行时不依赖其他 Crab UI 组件。[当时的基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)记录主套件 12 项通过、行覆盖 100%。本地另行复跑了该包的浏览器套件及下列场景。此后本包仅更新文档中的评级并添加本验收记录。新增的全库检查尚未运行远端 CI。

## 核心行为

水平与垂直分隔、装饰线、文字标题、偏移与点线绘制。

审查装饰线退出可访问树、文字分隔用标题提供名称及竖线方向。像素用例在倍率 1 和 2 下分别检查横线、竖线和标题两侧的点间留白。

核对用例包括 [divider.test.tsx](../src/__tests__/divider.test.tsx)、[dotted-pixels.test.tsx](../src/__tests__/browser/dotted-pixels.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 12 项。Wake 已采集源码的行覆盖率为 100%，分支覆盖为 49.15%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 7 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 1 项。

- [长文本下的窄屏布局](demos/visual-matrix.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 visual-matrix 执行 10 轮重挂载，通过全部检查点。

- 分隔线组合重挂载 5 次，批量操作耗时 108 ms，通过。
- 分隔线组合重挂载 5 次，JS 堆占用 11 MiB，通过。

## 限制

非整数缩放倍率及不同显示器上的栅格化效果仍需视觉对照。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
