---
name: library-inventory
description: 增删或弃用组件包，调整产品清单和设计覆盖证据，追查构建依赖环及 turbo.json 漂移。
---

# 清单与构建依赖

| 任务 | 核对顺序 |
| --- | --- |
| 新增包 | 对齐[清单](../../../library.manifest.json)的名称、路径与包声明。按[组件规则](../../../components/AGENTS.md)先写用例，补齐包内文档、[教学与目录数据](../../../.website/content/README.md)和站点依赖 |
| 弃用或移除 | 弃用时填写 `deprecation` 和迁移去向。删除前用 `yarn ai:context <包名> --dependents` 找直接使用方，另查测试、站点和配置中的引用 |
| 更新设计覆盖 | 标记 `verified` 前按[证据校验器](../../../scripts/design-verification.mjs)核对源码标识、产物指纹、覆盖范围和证据路径。证据不足保留 `partial` |
| 构建顺序异常 | 沿[依赖图](../../../scripts/library-graph.mjs)核对生产依赖、源码导入和令牌引用。仅供 Demo 使用的依赖放入 `devDependencies` 并登记 `crab.docsDependencies`。仅测试缺少上游构建时查测试导入 |

若改变校验或拓扑算法，先在[架构测试](../../../scripts/library-contract.test.mjs)用最小包关系复现，运行 `yarn test:architecture` 确认失败后再改实现。

修改来源后运行 `yarn generate:architecture` 刷新设计注册信息和任务拓扑，重跑 `yarn test:architecture` 与 `yarn check:architecture`。导航、依赖页、覆盖矩阵和根 README 库存区由[站点生成](../../../.website/AGENTS.md#交付检查)更新。
