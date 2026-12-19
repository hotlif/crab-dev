# Hooks 通用钩子 · Alpha 验收

评审结论为 Alpha，适合团队内部试用。审查范围包括16 个公开运行时入口的示例，受控与非受控切换、计时器、焦点和键盘、媒体查询、尺寸及动画订阅的清理。

- 被测提交为 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，对应 [PR #152](https://github.com/hotlif/crab-dev/pull/152) 的运行时代码与测试。
- 评审由 Codex 于 2026-12-19 UTC 执行，采用源码审查、自动化测试和浏览器实测。本次只评估内部试用条件。
- 对照[稳定性规范](../../../.website/docs/guides/stability.mdx)，本次确认工程检查和核心功能。按数据丢失、安全事故、核心功能不可用三类排查，已知未解决的 P0 为 0。
- 本次未使用生产项目，项目标识和观察起止日期不适用。

## 核心行为与缺陷

修复单次倒计时结束后暂停再恢复会重复触发，以及回调读到旧剩余时间的问题。结束前先归零，同一轮只通知一次，时长或重置标识改变可重启。

[倒计时](../src/__tests__/useCountdown.test.tsx) 覆盖到期、回调内同步重置、暂停恢复和卸载。[订阅](../src/__tests__/browser/subscriptions.test.tsx) 验证原生焦点顺序、替换观察目标和取消待执行帧。[受控值](../src/__tests__/useControllableValue.test.tsx) 核验拒绝变更后的状态。

触屏模拟中从开始等到五秒结束，检查按钮禁用后重置。官网交互另覆盖暂停、继续和中途重置。独立浏览器套件执行 14 个浮层相关用例和 8 个原生环境用例，计数不与主套件相加。

## 可复核的结果

- [GitHub CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 个作业全部通过。覆盖 Linux 和 Windows 的构建、类型、lint、依赖、令牌、公开导出、安装消费和官网回归。
- [覆盖基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)来自同一提交的主测试。主套件通过 86 项。已采集源码的行覆盖率为 96.88%，分支覆盖率为 82.92%。
- [官网交互](../../../test/ui-regression/core.mjs)在独立工作台和内嵌演示均通过，[专项记录](../../../test/ui-regression/evidence.json)为 1/1。另在 390 × 844 深色触屏模拟和 1280 × 900 浅色桌面逐个打开 16 个工作台演示，未发现页面脚本异常或整页横向溢出。可从[对应示例](demos/use-countdown.demo.tsx)复测。
- 本地使用 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79。执行全库测试、`yarn check:stability --live` 和 `yarn test:ui-regression --record`，CI 在官网构建后执行 `yarn test:ui-regression --built`。

## 性能与生命周期

[本次性能采样](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380515)与同一执行器上的基线 [bc2b49ef](https://github.com/hotlif/crab-dev/commit/bc2b49efc16a30cd8578a7096f1a9b6d11602bbf) 对照。

| 场景 | 指标 | 实测 | 预算 | 变化 |
| --- | --- | --- | --- | --- |
| 交替更新闭包并调用回调 20 次 | 批量操作耗时 | 204 ms | ≤ 1000 ms | 1% |
| 交替更新闭包并调用回调 20 次 | JS 堆占用 | 10 MiB | ≤ 180 MiB | 0% |

在 [use-event-callback 场景](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380496)中反复卸载并重挂载 10 轮，生命周期检查通过。

## 尚未验收

属于逻辑工具包，无独立视觉验收。后台标签页节流和跨浏览器焦点差异仍需后续验证。
