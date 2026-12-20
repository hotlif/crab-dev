# Realm 远程模块 · Alpha 验收

**保留 Experimental。** 已在本地核对核心功能。相比[已通过 CI 的版本](https://github.com/hotlif/crab-dev/commit/af69e5d5b50ac33d6680df33f04c16a8231f8749)，包内有变更。例如 `rc-realm` 涉及 [`components/rc-realm/docs/demos/script-entry.demo.tsx`](../../../components/rc-realm/docs/demos/script-entry.demo.tsx)。需在包含相关变更的提交上通过完整 CI 后再复核工程验收。

## 核心行为

Wake Federation 地址挂载、共享依赖诊断、实例隔离、属性更新、超时、重试与卸载。

修复真实脚本演示使用站点根路径导致入口返回 404 的问题。复测脚本渲染宿主消息，两种远程入口更新属性时保留草稿。用例另查超时清理、依赖协商失败、同一地址的双实例与逐个卸载。

核对用例包括 [url.test.tsx](../src/__tests__/url.test.tsx)、[remote.test.tsx](../src/__tests__/remote.test.tsx)、[loader.test.ts](../src/__tests__/loader.test.ts)、[realm.test.tsx](../src/__tests__/realm.test.tsx)。审查范围内未发现尚未解决的数据丢失、安全事故或核心功能不可用问题。已知 P0 为 0。

## 本地复测

Codex 于 2026-12-19 UTC 在 Debian 13、Node.js 26.15.0、Yarn 4.18.0、Wake 0.4.3 和 Chromium 156.0.8078.79 上复测。本轮源码版本为 `344cb37cab8e8dabe0fd6d57f85860efcb7bb0b9`，仅检查内部试用条件，无生产项目或连续观察记录。

[主套件](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/stability-baseline.json)通过 62 项。Wake 已采集源码的行覆盖率为 92.24%，分支覆盖为 74.43%。在 390 × 844 深色触摸模拟与 1280 × 900 浅色桌面逐一加载 7 个演示，核对挂载、页面脚本错误和文档水平溢出。[官网专项回归](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/ui-regression/evidence.json)通过 3 项。

- [更新宿主消息时保留远程组件的计数](demos/basic.demo.tsx)
- [独立工作台按部署目录加载脚本并渲染宿主消息](demos/script-entry.demo.tsx)
- [两种远程入口更新属性时保留 Shadow DOM 草稿，卸载时清除实例](demos/network-web-component.demo.tsx)

[性能采样](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/test/performance/history.json)按场景预热后测量五次，下列为中位数。[生命周期检查](https://github.com/hotlif/crab-dev/blob/9f5db2c2069c0b1f35f19ed4d5a462d65af65c98/.website/public/performance/lifecycle.json)对 basic 执行 10 轮重挂载，通过全部检查点。

- 更新远程组件宿主属性，复杂交互耗时 70 ms，通过。
- 更新远程组件宿主属性，JS 堆占用 8 MiB，通过。

## 限制

工作台的预注册容器与模拟网络失败无法验证生产域名、缓存及跨域策略。仅接入受信任的远程模块。

按[稳定性规范](../../../.website/docs/guides/stability.mdx)复查时，需同时核实后续源码变更及相关依赖。上述结果不覆盖完整的跨浏览器、人工视觉、读屏或生产项目验收。
