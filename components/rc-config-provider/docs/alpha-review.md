# ConfigProvider 全局配置 · Alpha 验收

评审结论为 Alpha，适合团队内部试用。审查范围包括全局默认值、局部继承与清除、语言、方向、尺寸、密度、品牌色、Portal 边界和多个根的生命周期。

- 被测提交为 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，对应 [PR #152](https://github.com/hotlif/crab-dev/pull/152) 的运行时代码与测试。
- 评审由 Codex 于 2026-12-19 UTC 执行，采用源码审查、自动化测试和浏览器实测。本次只评估内部试用条件。
- 对照[稳定性规范](../../../.website/docs/guides/stability.mdx)，本次确认工程检查和核心功能。按数据丢失、安全事故、核心功能不可用三类排查，已知未解决的 P0 为 0。
- 本次未使用生产项目，项目标识和观察起止日期不适用。

## 核心行为与缺陷

未发现需要更改运行时的缺陷。补齐语言与格式化计数更新、品牌切换保留草稿及焦点、多个根的样式独立性和乱序卸载测试。

[配置边界](../src/__tests__/config-provider.test.tsx) 验证中英文无障碍名称、兄弟节点覆盖、透明品牌色拒绝、Portal 节点与选区保持、CSP nonce 和最后一个使用方卸载时的清理。

官网嵌套示例逐项比较四个边界的序列化配置。外层为 dark、en-US、large 和 compact，内层分别只改明暗和尺寸，最后一个同级节点仍与外层一致。

## 可复核的结果

- [GitHub CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 个作业全部通过。覆盖 Linux 和 Windows 的构建、类型、lint、依赖、令牌、公开导出、安装消费和官网回归。
- [覆盖基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)来自同一提交的主测试。主套件通过 28 项。已采集源码的行覆盖率为 99.44%，分支覆盖率为 83.33%。
- [官网交互](../../../test/ui-regression/core.mjs)在独立工作台和内嵌演示均通过，[专项记录](../../../test/ui-regression/evidence.json)为 1/1。另在 390 × 844 深色触屏模拟和 1280 × 900 浅色桌面逐个打开 3 个工作台演示，未发现页面脚本异常或整页横向溢出。可从[对应示例](demos/nested.demo.tsx)复测。
- 本地使用 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79。执行全库测试、`yarn check:stability --live` 和 `yarn test:ui-regression --record`，CI 在官网构建后执行 `yarn test:ui-regression --built`。

## 性能与生命周期

[本次性能采样](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380515)与同一执行器上的基线 [bc2b49ef](https://github.com/hotlif/crab-dev/commit/bc2b49efc16a30cd8578a7096f1a9b6d11602bbf) 对照。

| 场景 | 指标 | 实测 | 预算 | 变化 |
| --- | --- | --- | --- | --- |
| 嵌套配置重挂载 5 次 | 批量操作耗时 | 71 ms | ≤ 1000 ms | -5.3% |
| 嵌套配置重挂载 5 次 | JS 堆占用 | 12 MiB | ≤ 180 MiB | 0% |

在 [nested 场景](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380496)中反复卸载并重挂载 10 轮，生命周期检查通过。

## 尚未验收

验证了 nonce 属性和样式边界，尚未覆盖生产环境的完整 CSP 响应头、跨浏览器和读屏组合。
