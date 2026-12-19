# Button 按钮 · Alpha 验收

评审结论为 Alpha，适合团队内部试用。审查范围包括原生按钮和链接、按钮组与图标、尺寸和选中态、加载与禁用、异步点击和中断。

- 被测提交为 [af69e5d5b50ac33d6680df33f04c16a8231f8749](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，对应 [PR #152](https://github.com/hotlif/crab-dev/pull/152) 的运行时代码与测试。
- 评审由 Codex 于 2026-12-19 UTC 执行，采用源码审查、自动化测试和浏览器实测。本次只评估内部试用条件。
- 对照[稳定性规范](../../../.website/docs/guides/stability.mdx)，本次确认工程检查和核心功能。按数据丢失、安全事故、核心功能不可用三类排查，已知未解决的 P0 为 0。
- 本次未使用生产项目，项目标识和观察起止日期不适用。

## 核心行为与缺陷

修复异步回调未结束时重复触发原生提交、链接跳转和祖先点击的问题。捕获阶段拦截新事件，同一次激活仍保留默认行为。同步修正教程中的尺寸枚举与默认尺寸说明。

[异步激活](../src/__tests__/button-interruption.test.tsx) 覆盖首次提交、阻断复按、解锁、链接、加载和卸载。[按压反馈](../src/__tests__/button-press.test.tsx) 与 [几何约束](../src/__tests__/button-geometry.test.ts) 覆盖按键、目标区域和尺寸。

在 Chromium 原生表单上绑定同一点击处理器，按 Enter、触摸、鼠标和空格连续激活。修复前提交 4 次，修复后提交 1 次，解锁后可再次提交。工作台和官网示例用空格与指针切换视图，选中状态始终互斥。另查验五种加载环的尺寸、颜色和旋转。

## 可复核的结果

- [GitHub CI](https://github.com/hotlif/crab-dev/actions/runs/50523698803) 的 27 个作业全部通过。覆盖 Linux 和 Windows 的构建、类型、lint、依赖、令牌、公开导出、安装消费和官网回归。
- [覆盖基线](https://github.com/hotlif/crab-dev/blob/c6f618a1c6f4557add18ee32a5faba01d68bd767/stability-baseline.json)来自同一提交的主测试。主套件通过 54 项。已采集源码的行覆盖率为 100%，分支覆盖率为 29.53%。
- [官网交互](../../../test/ui-regression/core.mjs)在独立工作台和内嵌演示均通过，[专项记录](../../../test/ui-regression/evidence.json)为 5/5。另在 390 × 844 深色触屏模拟和 1280 × 900 浅色桌面逐个打开 15 个工作台演示，未发现页面脚本异常或整页横向溢出。可从[对应示例](demos/selected.demo.tsx)复测。
- 本地使用 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79。执行全库测试、`yarn check:stability --live` 和 `yarn test:ui-regression --record`，CI 在官网构建后执行 `yarn test:ui-regression --built`。

## 性能与生命周期

[本次性能采样](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380515)与同一执行器上的基线 [bc2b49ef](https://github.com/hotlif/crab-dev/commit/bc2b49efc16a30cd8578a7096f1a9b6d11602bbf) 对照。

| 场景 | 指标 | 实测 | 预算 | 变化 |
| --- | --- | --- | --- | --- |
| 连续切换对齐方式 20 次 | 批量操作耗时 | 151 ms | ≤ 1000 ms | 0.7% |
| 连续切换对齐方式 20 次 | JS 堆占用 | 12 MiB | ≤ 180 MiB | 0% |

在 [selected 场景](https://github.com/hotlif/crab-dev/actions/runs/50523698803/job/155895380496)中反复卸载并重挂载 10 轮，生命周期检查通过。

## 尚未验收

分支覆盖仍低，后续优先补充多状态组合、真实触控设备和读屏路径。
