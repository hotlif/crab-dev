# Icon 图标 · Alpha 验收

**Alpha，适合团队内部试用。** Codex 于 2026-12-19 UTC 根据[稳定性规范](../../../.website/docs/guides/stability.mdx)核对核心行为和工程验收。

## 工程验收

[PR #153](https://github.com/hotlif/crab-dev/pull/153) 的被测提交为 [0812160721b2521a36272385b4dbc50791190b80](https://github.com/hotlif/crab-dev/commit/0812160721b2521a36272385b4dbc50791190b80)。[GitHub Actions](https://github.com/hotlif/crab-dev/actions/runs/50544372967) 的 27 项作业全部通过，包括 Linux 与 Windows 的构建、测试和官网交互回归，以及性能对比、生命周期检测和最终质量门禁。

本次仅评估内部试用条件。未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。没有生产项目，项目标识和观察起止日期不适用。

## 核心行为

按名称导入内置图标并在目录中搜索。独立图标通过 label 提供名称，按钮内的装饰图标从读屏顺序中隐藏。自定义路径、尺寸、颜色、描边和卸载时的 ref 清理均有用例。

核对 40 个图标的边界以及 CSS 延迟时的 SVG 填充。将公共状态图标用于 Alert 和 Message 后，独立的 Alert 工作台只包含其实际使用的 5 个图标路径。

## 本地复测

Codex 于 2026-12-19 UTC 核对源码提交 `04ac7a580ee240b137c752772f7e3a9945fb5f04`。环境为 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3、Chromium 156.0.8078.79。

[主测试套件](../../../stability-baseline.json)通过 8 项，行覆盖率 100%，分支覆盖率 26.78%。[组件交互回归](../../../test/ui-regression/evidence.json)通过 1 / 1 项。

[性能测试](../../../test/performance/history.json)每个交互预热后测量 5 次，表中为中位数。[生命周期检测](../../../.website/public/performance/lifecycle.json)对 1 个场景分别重挂载 10 轮，全部通过。

| 场景 | 指标 | 中位数 | 预算 |
| --- | --- | ---: | ---: |
| 按名称筛选图标 | 交互耗时 | 31 ms | ≤ 350 ms |
| 按名称筛选图标 | JS 堆占用 | 9 MiB | ≤ 180 MiB |

## 限制

图标目录按需加载全部图形。业务入口应只导入用到的具名图标。

尚未完成多浏览器、完整视觉矩阵和人工读屏验收。
