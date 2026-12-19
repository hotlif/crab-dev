# Spin 加载中 · Alpha 验收

评审结论为 Alpha，适合团队内部试用。审查范围包括独立与包裹模式、提示与自定义指示器、延时取消、重复加载、卸载、遮罩和减弱动画。

- 被测提交为 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，对应 [PR #152](https://github.com/hotlif/crab-dev/pull/152) 的运行时代码与测试。
- 评审由 Codex 于 2026-12-19 UTC 执行，采用源码审查、自动化测试和浏览器实测。本次只评估内部试用条件。
- 对照[稳定性规范](../../../.website/docs/guides/stability.mdx)，本次确认工程检查和核心功能。按数据丢失、安全事故、核心功能不可用三类排查，已知未解决的 P0 为 0。
- 本次未使用生产项目，项目标识和观察起止日期不适用。

## 核心行为与缺陷

修复可见提示没有成为 status 无障碍名称的问题。非空提示用实例独立的 ID 关联，空提示沿用自定义名称或语言包。

[延时和隔离](../src/__tests__/spin-lifecycle.test.tsx) 覆盖请求中断、延迟变更、定时器释放和并存的遮罩。[状态命名](../src/__tests__/spin.test.tsx) 核对富文本、空值、数字及更新。

320px 宽度下，Chromium 无障碍树中 status 的名称由空值变为“正在保存”，保留 polite。Tab 与鼠标均不能进入加载中的草稿区，遮罩移除后节点及状态保留，区域边界未变。独立消费的浅色和深色减弱动画检查通过。

## 可复核的结果

- [GitHub CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 个作业全部通过。覆盖 Linux 和 Windows 的构建、类型、lint、依赖、令牌、公开导出、安装消费和官网回归。
- [覆盖基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)来自同一提交的主测试。主套件通过 27 项。已采集源码的行覆盖率为 100%，分支覆盖率为 32%。
- [官网交互](../../../test/ui-regression/core.mjs)在独立工作台和内嵌演示均通过，[专项记录](../../../test/ui-regression/evidence.json)为 1/1。另在 390 × 844 深色触屏模拟和 1280 × 900 浅色桌面逐个打开 8 个工作台演示，未发现页面脚本异常或整页横向溢出。可从[对应示例](demos/wrapper.demo.tsx)复测。
- 本地使用 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79。执行全库测试、`yarn check:stability --live` 和 `yarn test:ui-regression --record`，CI 在官网构建后执行 `yarn test:ui-regression --built`。

## 性能与生命周期

[本次性能采样](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380515)与同一执行器上的基线 [bc2b49ef](https://github.com/hotlif/crab-dev/commit/bc2b49efc16a30cd8578a7096f1a9b6d11602bbf) 对照。

| 场景 | 指标 | 实测 | 预算 | 变化 |
| --- | --- | --- | --- | --- |
| 解除加载遮罩 | 交互耗时 | 52 ms | ≤ 350 ms | 2% |
| 解除加载遮罩 | JS 堆占用 | 8 MiB | ≤ 180 MiB | 0% |

在 [wrapper 场景](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380496)中反复卸载并重挂载 10 轮，生命周期检查通过。

## 尚未验收

浏览器无障碍树无法证明读屏软件的实际播报顺序。仍需跨引擎及真实读屏验证。
