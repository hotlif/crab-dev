# Theme 主题样式 · Alpha 验收

评审结论为 Alpha，适合团队内部试用。审查范围包括Crab 主题入口、公开 CSS 变量引用、嵌套明暗边界、品牌覆盖重置、强制颜色、文字及动效规则。

- 被测提交为 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，对应 [PR #152](https://github.com/hotlif/crab-dev/pull/152) 的运行时代码与测试。
- 评审由 Codex 于 2026-12-19 UTC 执行，采用源码审查、自动化测试和浏览器实测。本次只评估内部试用条件。
- 对照[稳定性规范](../../../.website/docs/guides/stability.mdx)，本次确认工程检查和核心功能。按数据丢失、安全事故、核心功能不可用三类排查，已知未解决的 P0 为 0。
- 本次未使用生产项目，项目标识和观察起止日期不适用。

## 核心行为与缺陷

修正包描述中的旧设计体系数量。补充主题入口引用的变量和品牌覆盖键检查，未发现未知变量。

[主题契约](../src/__tests__/theme.test.ts) 和 [排版动效](../src/__tests__/type-motion.test.ts) 检查选择器、明暗覆盖、公开变量及缩放规则。产物中 716 个声明或引用的变量名均可解析，23 个品牌覆盖键在明暗边界均有重置。

四种父子明暗组合、局部基元覆盖、启用和退出强制颜色均通过。切换后输入值、焦点和选区保持。官网浅深面板背景不同，实际可测文字样本满足对比度要求。

## 可复核的结果

- [GitHub CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 个作业全部通过。覆盖 Linux 和 Windows 的构建、类型、lint、依赖、令牌、公开导出、安装消费和官网回归。
- [覆盖基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)来自同一提交的主测试。主套件通过 22 项。已采集源码的行覆盖率为 100%，本轮没有可统计的分支。
- [官网交互](../../../test/ui-regression/core.mjs)在独立工作台和内嵌演示均通过，[专项记录](../../../test/ui-regression/evidence.json)为 1/1。另在 390 × 844 深色触屏模拟和 1280 × 900 浅色桌面逐个打开 2 个工作台演示，未发现页面脚本异常或整页横向溢出。可从[对应示例](demos/light-dark.demo.tsx)复测。
- 本地使用 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79。执行全库测试、`yarn check:stability --live` 和 `yarn test:ui-regression --record`，CI 在官网构建后执行 `yarn test:ui-regression --built`。

## 性能与生命周期

[本次性能采样](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380515)与同一执行器上的基线 [bc2b49ef](https://github.com/hotlif/crab-dev/commit/bc2b49efc16a30cd8578a7096f1a9b6d11602bbf) 对照。

| 场景 | 指标 | 实测 | 预算 | 变化 |
| --- | --- | --- | --- | --- |
| 亮暗主题重挂载 5 次 | 批量操作耗时 | 68 ms | ≤ 1000 ms | 0% |
| 亮暗主题重挂载 5 次 | JS 堆占用 | 11 MiB | ≤ 180 MiB | 0% |

在 [light-dark 场景](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380496)中反复卸载并重挂载 10 轮，生命周期检查通过。

## 尚未验收

行覆盖只包含 Wake 采集到的两行入口代码，无法代表 CSS 的视觉覆盖。未将全量视觉矩阵标为通过。
