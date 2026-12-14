# 工程脚本维护入口

继承[根规则](../AGENTS.md)。从根 `package.json` 的公开脚本进入，不在任务说明中另造执行链。

## 先写脚本测试

遵循[测试驱动开发](../AGENTS.md#测试驱动开发)。改脚本行为前，先在对应的 `*.test.mjs` 中写用例，按下表选择测试命令。新增测试文件时，确认公开脚本确实执行了新用例。

- 解析、校验、依赖计算和执行计划优先测函数。用最小输入断言输出或具体错误，契约变动覆盖正反案例。沿用现有 `node:test` 和 `node:assert/strict` 测试方式。
- 文件读写用临时目录和最小样例，验证写入内容或只读约束，测试结束后清理。不要用真实工作区里的用户文件做写入试验。
- 涉及 CLI 行为时，从公共入口验证参数、退出码、标准输出和错误输出。例如 `ai:context` 带 `--json` 查询有效路径时应输出可解析的 JSON，查询未知路径时应以非零退出码结束，并在标准错误中说明原因。

| 改动 | 先运行 |
| --- | --- |
| AI 路径查询、规则继承、导航 | `yarn test:ai-context` |
| 包关系、检查计划、发布样式、视觉测试工具 | `yarn test:architecture` |
| lint 诊断规则 | `yarn test:lint` |

## 复用现有实现

| 职责 | 复用入口 |
| --- | --- |
| 产品清单和包定位 | [library-manifest.mjs](library-manifest.mjs) |
| 源码引用、生产/文档/令牌依赖 | [library-graph.mjs](library-graph.mjs) |
| 工作区脚本与附加检查 | [check-commands.mjs](check-commands.mjs)、[check-package.mjs](check-package.mjs) |
| Yarn 运行入口 | [package-manager.mjs](package-manager.mjs) |
| AI 路径查询 | [ai-context.mjs](ai-context.mjs) |

- 查询模块保持只读，不导入会立即执行生成、安装或检查的模块；命令只从真实 scripts 派生，不复制包清单或依赖图。
- AI 查询入口由 `ai-context.mjs` 保留 CLI 和公共导出；`ai-context/` 内分别维护路径、生成来源、上下文组装和文本输出，契约测试仍从公共入口导入。
- 入口脚本与可测试函数分开；脚本内路径使用 Node 文件 API，子进程遵循现有跨平台调用方式。
- 文档生成器在 `.website/scripts/` 维护，按[站点规则](../.website/AGENTS.md#先验证行为)选择测试。

## 交付检查

运行 `yarn lint:tools` 做静态检查并执行上表三组测试，再用 `yarn check:architecture` 核对当前仓库的产品清单、命令契约与任务拓扑。
