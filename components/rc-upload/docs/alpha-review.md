# Upload 上传 · Alpha 验收

**Alpha，适合团队内部试用。** Codex 于 2026-12-19 UTC 根据[稳定性规范](../../../.website/docs/guides/stability.mdx)核对核心行为和工程验收。

## 工程验收

[PR #153](https://github.com/hotlif/crab-dev/pull/153) 的被测提交为 [0812160721b2521a36272385b4dbc50791190b80](https://github.com/hotlif/crab-dev/commit/0812160721b2521a36272385b4dbc50791190b80)。[GitHub Actions](https://github.com/hotlif/crab-dev/actions/runs/50544372967) 的 27 项作业全部通过，包括 Linux 与 Windows 的构建、测试和官网交互回归，以及性能对比、生命周期检测和最终质量门禁。

本次仅评估内部试用条件。未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。没有生产项目，项目标识和观察起止日期不适用。

## 核心行为

本地选择、拖放与粘贴，格式、数量和大小校验，受控列表、进度、暂停、移除、失败重试与取消。核对 Form 必填校验、附件字节数和重置。

独立消费者使用 Chromium 向本地回环服务发送 multipart 请求，检查成功、413 后重试、响应中断、取消与卸载。官网演示使用本地文件或模拟传输。检查卸载期间中止请求及图片预览 URL 清理。

## 本地复测

Codex 于 2026-12-19 UTC 核对源码提交 `04ac7a580ee240b137c752772f7e3a9945fb5f04`。环境为 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3、Chromium 156.0.8078.79。

[主测试套件](../../../stability-baseline.json)通过 15 项，行覆盖率 99.07%，分支覆盖率 73.33%。[组件交互回归](../../../test/ui-regression/evidence.json)通过 1 / 1 项。

[性能测试](../../../test/performance/history.json)每个交互预热后测量 5 次，表中为中位数。[生命周期检测](../../../.website/public/performance/lifecycle.json)对 2 个场景分别重挂载 10 轮，全部通过。

| 场景 | 指标 | 中位数 | 预算 |
| --- | --- | ---: | ---: |
| 添加并移除附件 | 交互耗时 | 71 ms | ≤ 350 ms |
| 添加并移除附件 | JS 堆占用 | 10 MiB | ≤ 180 MiB |
| 开始上传并显示传输进度 | 交互耗时 | 36 ms | ≤ 350 ms |
| 开始上传并显示传输进度 | JS 堆占用 | 10 MiB | ≤ 180 MiB |

## 限制

默认恢复时重新上传完整文件。分片续传与幂等处理由自定义请求和服务端负责。目录选择取决于宿主浏览器。

尚未完成多浏览器、完整视觉矩阵和人工读屏验收。
