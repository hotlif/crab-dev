# 版本变更说明

本目录保存 Changesets 变更记录。每条记录的 frontmatter 指定受影响的包和版本变化级别，正文说明用户可感知的变化。

修复用 `patch`，向后兼容的新增能力用 `minor`，不兼容变更用 `major`。正文写明解决的问题和修改后的行为。涉及不兼容变化时，补充受影响的用法与迁移步骤。

## 独立计版

组件评级保存在 `library.manifest.json`，已开放的最高渠道由 [releaseCeiling](../scripts/component-versions.mjs) 控制。发布渠道取两者中较低的一档。当前只开放 experimental，4.0 首批全部组件使用 `4.0.0-experimental.1`，包括评级已达 Alpha 的组件。调整开放范围必须通过代码评审，并验证相应的发布计划和安装命令。每个包独立计算 patch、minor、major。依赖使用 `workspace:*`，Changesets 会跟进需要更新精确版本的运行时使用方。不要启用 fixed、linked 或全局 pre 模式。用 `yarn changeset:plan` 查看版本计划。修改变更记录后运行 `yarn workspace @crab-dev/website generate:docs` 同步官网计划版本。

| 长期分支 | npm 标签 | 示例 |
| --- | --- | --- |
| experimental | experimental | 4.0.0-experimental.1 |
| alpha | alpha | 4.0.0-alpha.1 |
| beta | beta | 4.0.0-beta.1 |
| rc | rc | 4.0.0-rc.1 |
| stable | latest | 4.0.0 |

同一预发布版本每次递增末位序号。变更要求更高的基础版本或实际发布渠道切换时，序号从 1 重新开始。Stable 去掉预发布后缀。不要用 SemVer 字符串排序推断评级顺序。Deprecated 停止发布。既有 npm 标签不会被删除或重定向。

## 发布流程

1. 向 experimental 提交 PR，在清单中登记经过验收的评级。Test 校验变更记录和稳定性证据。在其工作流摘要中核对组件名、版本、发布分支和 npm 标签。只有实际发布渠道发生变化时，CI 才需要补充渠道转换记录。
2. 通过质量门槛后，[发布工作流](../.github/workflows/release.yml) 仅在 experimental 生成版本 PR。核对版本、依赖和日志。使用默认令牌时可能需要维护者批准工作流。不要合并旧的固定组版本 PR。
3. 待下一渠道开放后，按表中顺序从相邻分支提晋级 PR，选择合并提交，保留来源和相同代码树。版本 PR 与各分支推送分别执行完整验证。合并分支不会自动提高组件评级。
4. 发布前核对分支最新 HEAD、GitHub SHA、成功质量检查的提交和包版本。只发布归属当前开放渠道且 npm 缺失的版本，显式传入标签。跨渠道依赖的精确版本暂缺时，摘要列出等待的包。依赖所在渠道发布新版本后，[重试工作流](../.github/workflows/resume-releases.yml) 仅重跑其他分支上仍位于分支头、通过 Test 且标记为等待的发布任务。没有新增版本时停止。重试需要 Actions 写权限。若仍有等待项，先确认依赖所在渠道已完成合并和发布，再重跑原分支最新的 Test。禁止本地发布。

工程预设独立计版，未弃用的公开预设在 stable 渠道开放后才可使用 latest 发布。
