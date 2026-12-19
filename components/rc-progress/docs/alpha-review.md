# Progress 进度条 · Alpha 验收

**Alpha，适合团队内部试用。** Codex 于 2026-12-19 UTC 根据[稳定性规范](../../../.website/docs/guides/stability.mdx)核对核心行为和工程验收。

## 工程验收

[PR #153](https://github.com/hotlif/crab-dev/pull/153) 的被测提交为 [0812160721b2521a36272385b4dbc50791190b80](https://github.com/hotlif/crab-dev/commit/0812160721b2521a36272385b4dbc50791190b80)。[GitHub Actions](https://github.com/hotlif/crab-dev/actions/runs/50544372967) 的 27 项作业全部通过，包括 Linux 与 Windows 的构建、测试和官网交互回归，以及性能对比、生命周期检测和最终质量门禁。

本次仅评估内部试用条件。未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。没有生产项目，项目标识和观察起止日期不适用。

## 核心行为

线形、环形、分段、任务状态、数值边界和未知进度。检查数值与无障碍属性同步，键盘点击示例操作后可重置。

曾复现 CSS 到达前的环形黑色填充和 RTL 未知进度越界。已通过原生 SVG 绘制属性和方向修正解决。发布样式测试检查几何、动效与可访问性。

## 本地复测

Codex 于 2026-12-19 UTC 核对源码提交 `04ac7a580ee240b137c752772f7e3a9945fb5f04`。环境为 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3、Chromium 156.0.8078.79。

[主测试套件](../../../stability-baseline.json)通过 9 项，行覆盖率 100%，分支覆盖率 56.33%。[组件交互回归](../../../test/ui-regression/evidence.json)通过 2 / 2 项。

[性能测试](../../../test/performance/history.json)每个交互预热后测量 5 次，表中为中位数。[生命周期检测](../../../.website/public/performance/lifecycle.json)对 1 个场景分别重挂载 10 轮，全部通过。

| 场景 | 指标 | 中位数 | 预算 |
| --- | --- | ---: | ---: |
| 更新发布进度 | 交互耗时 | 37 ms | ≤ 350 ms |
| 更新发布进度 | JS 堆占用 | 7 MiB | ≤ 180 MiB |

## 限制

任务完成由应用确认。成功、失败和等待还应由文字说明，避免只依赖颜色。

尚未完成多浏览器、完整视觉矩阵和人工读屏验收。
