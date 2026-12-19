# Semantic Tokens 语义令牌 · Alpha 验收

评审结论为 Alpha，适合团队内部试用。审查范围包括语义角色、全局引用与嵌套回退、数值及连字符键、明暗品牌变量、主入口与 provider 子入口。

- 被测提交为 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，对应 [PR #152](https://github.com/hotlif/crab-dev/pull/152) 的运行时代码与测试。
- 评审由 Codex 于 2026-12-19 UTC 执行，采用源码审查、自动化测试和浏览器实测。本次只评估内部试用条件。
- 对照[稳定性规范](../../../.website/docs/guides/stability.mdx)，本次确认工程检查和核心功能。按数据丢失、安全事故、核心功能不可用三类排查，已知未解决的 P0 为 0。
- 本次未使用生产项目，项目标识和观察起止日期不适用。

## 核心行为与缺陷

修正旧设计体系和间距示例。检查语义令牌到全局基元的映射，未发现公开变量遗漏或运行时偏差。

[公开契约](../src/__tests__/public-contract.test.ts) 覆盖 768 个语义变量与全局回退、独立子入口及明暗输出。[品牌生成](../src/__tests__/brand-theme.test.ts) 覆盖动态品牌输入。单独核对 provider 的 37 个变量和公开模块两种导出格式。

工作台验证浅色、深色、恢复浅色后表面、文字和边框颜色可恢复。官网示例实测有色背景、1px 边框、8px 控件圆角及可测文字对比度。

## 可复核的结果

- [GitHub CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 个作业全部通过。覆盖 Linux 和 Windows 的构建、类型、lint、依赖、令牌、公开导出、安装消费和官网回归。
- [覆盖基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)来自同一提交的主测试。主套件通过 32 项。已采集源码的行覆盖率为 100%，分支覆盖率为 8.7%。
- [官网交互](../../../test/ui-regression/core.mjs)在独立工作台和内嵌演示均通过，[专项记录](../../../test/ui-regression/evidence.json)为 1/1。另在 390 × 844 深色触屏模拟和 1280 × 900 浅色桌面逐个打开 2 个工作台演示，未发现页面脚本异常或整页横向溢出。可从[对应示例](demos/base.demo.tsx)复测。
- 本地使用 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79。执行全库测试、`yarn check:stability --live` 和 `yarn test:ui-regression --record`，CI 在官网构建后执行 `yarn test:ui-regression --built`。

## 性能与生命周期

[本次性能采样](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380515)与同一执行器上的基线 [bc2b49ef](https://github.com/hotlif/crab-dev/commit/bc2b49efc16a30cd8578a7096f1a9b6d11602bbf) 对照。

| 场景 | 指标 | 实测 | 预算 | 变化 |
| --- | --- | --- | --- | --- |
| 发布产物体积 | 语义令牌 ESM | 185116 B | ≤ 204800 B | 0% |

本包无运行时挂载实例，不适用卸载检查。

## 尚未验收

生成文件的行覆盖无法代替分支和完整视觉矩阵。
