# AutoSizer 自适应容器 · Alpha 验收

评审结论为 Alpha，适合团队内部试用。审查范围包括挂载默认值、内容区测量、四舍五入、动态禁用及恢复单轴或双轴、隐藏、去重与卸载。

- 被测提交为 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，对应 [PR #152](https://github.com/hotlif/crab-dev/pull/152) 的运行时代码与测试。
- 评审由 Codex 于 2026-12-19 UTC 执行，采用源码审查、自动化测试和浏览器实测。本次只评估内部试用条件。
- 对照[稳定性规范](../../../.website/docs/guides/stability.mdx)，本次确认工程检查和核心功能。按数据丢失、安全事故、核心功能不可用三类排查，已知未解决的 P0 为 0。
- 本次未使用生产项目，项目标识和观察起止日期不适用。

## 核心行为与缺陷

修复容器未缩放时切换轴或更新默认值不生效的问题。保留最近两轴的原始测量结果，区分尚未测量与实际测得 0。首次测量前或缺少 ResizeObserver 时使用最新默认值。

[测量行为](../src/__tests__/auto-sizer.test.tsx) 覆盖真实零值、重复回调、最新回调、切换测量轴、缺失观察器、首次通知前恢复及断开观察。DOM 和浏览器各执行同一组测试，主套件只计一次。

原生 ResizeObserver 实测布局含边框、内边距及缩放，禁用宽度、隐藏、恢复测量、重新显示依次得到 227×151 → 100×151 → 100×0 → 0×0 → 227×151。共通知 5 次，卸载后无新增通知。官网示例改变视口并复原，子内容尺寸与容器可用宽度一致。

## 可复核的结果

- [GitHub CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 个作业全部通过。覆盖 Linux 和 Windows 的构建、类型、lint、依赖、令牌、公开导出、安装消费和官网回归。
- [覆盖基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)来自同一提交的主测试。主套件通过 18 项。已采集源码的行覆盖率为 100%，分支覆盖率为 100%。
- [官网交互](../../../test/ui-regression/core.mjs)在独立工作台和内嵌演示均通过，[专项记录](../../../test/ui-regression/evidence.json)为 1/1。另在 390 × 844 深色触屏模拟和 1280 × 900 浅色桌面逐个打开 2 个工作台演示，未发现页面脚本异常或整页横向溢出。可从[对应示例](demos/basic.demo.tsx)复测。
- 本地使用 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79。执行全库测试、`yarn check:stability --live` 和 `yarn test:ui-regression --record`，CI 在官网构建后执行 `yarn test:ui-regression --built`。

## 性能与生命周期

[本次性能采样](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380515)与同一执行器上的基线 [bc2b49ef](https://github.com/hotlif/crab-dev/commit/bc2b49efc16a30cd8578a7096f1a9b6d11602bbf) 对照。

| 场景 | 指标 | 实测 | 预算 | 变化 |
| --- | --- | --- | --- | --- |
| 缩小视口并重新测量 | 交互耗时 | 32 ms | ≤ 350 ms | 3.2% |
| 缩小视口并重新测量 | JS 堆占用 | 7 MiB | ≤ 180 MiB | 0% |

在 [with-virtual 场景](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380496)中反复卸载并重挂载 10 轮，生命周期检查通过。

## 尚未验收

无独立视觉样式。仍需在其他浏览器中验证缩放和 ResizeObserver 调度时序。
