# crab-dev 开发约定

本仓库交付 AOT DOM 组件库、设计基础、可选集成和文档工具，不扩展为应用开发平台。**组件、工程脚本和站点代码都采用测试驱动开发（TDD），单元测试优先。**

## 开始任务

1. 先运行 `yarn ai:context <包名或仓库相对路径>`。用 `.` 查看全局导航，`--dependents` 查看直接使用方，`--json` 获取结构化结果。查询只列出路径、来源和命令，不执行检查。
2. 从根到目标目录依次读适用的 `AGENTS.md`，只加载本次任务需要的指南和技能。子级规则补充本目录约束，不能放宽公共契约。技能提供操作步骤，与规则冲突时以规则为准并修正技能。
3. 查看 `git status`、相关调用方和已有测试，明确本次要改变和要保留的行为。保留用户已有改动，只修改任务所需内容。

| 任务 | 按需查阅 |
| --- | --- |
| 组件行为、类型、样式 | [组件规则](components/AGENTS.md)及包内适用规则 |
| 布局测量、滚动、浮层定位与溢出排查 | [布局、尺寸与滚动](.agents/skills/layout-geometry/SKILL.md) |
| 工程脚本、命令契约 | [脚本规则](scripts/AGENTS.md) |
| 站点、生成器、文档与示例 | [网站规则](.website/AGENTS.md)、[来源与生成导航](.website/README.md) |
| 跨层令牌、增删包与依赖关系 | [追溯令牌](.agents/skills/token-change/SKILL.md)、[清单与构建依赖](.agents/skills/library-inventory/SKILL.md) |

用户明确要求优先于仓库约定。默认用中文沟通，标识符和提交信息使用项目语言。

## 测试驱动开发

新增功能、改变行为或修复缺陷时，**先写单元测试，确认它因预期原因失败，再改实现**。每轮只验证一个行为。断言应描述给定输入或操作产生的可观察结果，避免绑定内部实现细节。

1. **红**　写出并运行最小用例，确认它暴露了缺失或错误的行为。已有失败用例能复现就直接用。环境故障和无关报错不算复现。
2. **绿**　做满足该行为的最小改动，重跑同一用例。保留回归测试，不靠跳过测试、放宽断言或模拟被测逻辑换取通过。
3. **重构**　测试通过后再整理实现和测试，每一步重跑相关用例。行为稳定后进入下一轮。

| 场景 | 如何处理 |
| --- | --- |
| 新用例在改实现前就通过 | 核对输入、断言和实际调用路径。若已满足需求，保留有价值的测试即可，无需改动实现 |
| 只重构，保持行为不变 | 先跑相关测试。覆盖不足时，先补能在当前实现上通过的用例，锁定现有行为 |
| 单元测试无法观察目标结果 | 先写能验证该行为的类型用例、CLI 契约测试或真实浏览器测试。可独立验证的逻辑仍优先写单元测试 |
| 只改文档措辞或 Markdown 排版 | 核对内容、链接和适用的生成检查，无需为措辞编写单元测试 |

## 性能约束

组件、站点和工程脚本都应让局部操作的工作量随实际变化范围增长。不得以漏处理数据、改变事件语义、破坏可访问性或跳过必要检查换取速度。

- 修改高频操作、启动流程或大批量处理前，先沿调用方确认触发频率、数据规模和真正受影响的范围。区分一次性初始化与每次操作的成本。
- 先消除无效和重复工作，再改进算法、缩小更新范围，最后优化单次执行成本。静态内容优先在构建期处理，重型功能按需加载。脚本批量处理多个包时，复用同一次运行中未变化的清单和依赖图。
- 引入缓存或索引前，确认重复计算或查找的成本，明确复用范围、失效条件和释放时机。避免每次查找都重建索引、在高频操作中反复分配大型临时对象或使用无界缓存。
- 修复性能回归时，先按 TDD 复现。能观察工作量时，同时断言结果正确和多余工作被消除。涉及规模增长时，保持操作相同，增大数据量验证工作量的变化。
- 声称耗时、帧率或内存改善前，在相同环境、数据和操作下重复对比改动前后，报告指标与结果。单元测试不设随机器负载波动的耗时阈值。只验证了工作量时，只报告工作量变化。

## 实现边界与唯一来源

- 按契约直接实现，只为明确要求或实际可达的失败场景加防护。不可信输入在边界校验，内部不重复检查。内部传值有误就修调用方，别用静默兜底掩盖错误，也不为假想用法加兼容层。
- 产品名称、六个能力族、用途分类、生命周期和设计覆盖只维护于 [产品清单](library.manifest.json)。工程版本、依赖与导出只维护于各包 `package.json`。文档和生成器不得写死包数或 Demo 数。
- 公共配置为 `designSystem`、`colorMode`、`brandColor`、`size`、`density`、`locale`、`direction` 与继承最近边界的 `nonce`。根默认 `crab / light / medium / standard / zh-CN / ltr`，nonce 未提供。设计标识仅 `crab`。忽略旧设计偏好，不提供旧 ID 兼容层。
- 修改来源后用公开脚本生成产物，源与产物一起交付和提交。不得手改生成文件，不将 `.tmp/`、`.cache/`、`.turbo/`、`.wake/`、`coverage/`、`esm/`、`cjs/`、`declarations/`、`css/` 当作源码。
- 公共规则变化同步实现、类型、文档、测试与迁移说明。例外就近说明理由、范围、兼容影响、验证和退出条件。

规范按需查阅[库架构](.website/docs/guides/library-architecture.mdx)、[公共 API](.website/docs/guides/public-api.mdx)、[设计体系](.website/docs/guides/design-styles.mdx)、[尺寸与密度](.website/docs/guides/component-sizing.mdx)、[贡献维护](.website/docs/guides/contributing.mdx)和[迁移指南](.website/docs/guides/migration.mdx)。[里程碑](MILESTONE.md)和 `.reports/` 仅供追溯历史。

## 工程基线

- Windows 使用 PowerShell 7+，Linux / macOS 使用匹配的 POSIX shell，不混用变量、重定向和文件操作语法。搜索优先 `rg`，跨平台脚本使用 Node 文件 API。
- Node.js ≥ 22，Corepack 使用根 `packageManager` 指定的 Yarn 4 PnP，不得创建或依赖 `node_modules`。依赖变化后刷新安装产物，运行 `yarn install --immutable`，提交 PnP 运行时与 lockfile。无法从 zip 加载的 ESM 依赖按需标记 unplugged。
- 全仓 ESM，包声明 `type: module`，相对 TS/TSX 导入写 `.js`，组件库内的 `@crab-dev/rc-*` 依赖使用 `workspace:*` 锁定同版，工程预设使用 `workspace:^`。直接或传递使用 `@crab-dev/aot-dom` 的公开包显式声明对应 `peerDependencies` 并保留开发依赖，独立消费不能依赖隐式 peer。
- Wake 与 Crab CSS 使用根 `package.json` 中 Wake 的精确版本。Wake 负责 lint、构建、令牌、docgen、测试和文档。Turbo 只编排真实包拓扑。
- 包内 `yarn typecheck` 使用官方 TypeScript 7.0.2，通过原生编译器的文件系统接口读取 Yarn PnP 依赖，继承共享严格预设。文档生成器和编辑器 SDK 使用 6.0.2 的 JavaScript API。升级同步依赖、lockfile、PnP 运行时和 SDK。

## 交付与发布

目标用例通过后，按影响范围合并以下检查。用 `yarn check --list` 查看全库计划，`yarn test:required --list` 查看包内登记项。

| 影响范围 | 交付前检查 |
| --- | --- |
| 组件源码、类型或测试 | 包内 `check`，覆盖 `lint`、`typecheck`、`test` 和 `crab.requiredChecks` 登记项。根 `yarn test:required` 也可运行登记项 |
| 根脚本、命令契约或任务导航 | `yarn lint:tools`、`yarn check:architecture` |
| 令牌 | 包内 `generate:token`、`yarn check:tokens` 和受影响包的 `check` |
| 依赖、构建或导出 | `yarn build:library`、`yarn check:exports`、`yarn check:consumer` |
| 文档来源或站点 | 生成、漂移检查、生成器测试和站点构建。运行界面变化另做站点检查与实际浏览器验收 |
| 全库整理 | 根 `yarn check` 和同一提交的 CI 结果 |

- 报告实际执行的命令、结果和未验证范围。行为变更说明哪个用例先因何失败、改后是否通过。未能运行时说明阻碍，不推断结果。
- 测试、构建、截图和人工评审不能互相替代。设计覆盖按证据记录，未核对的范围保持 `partial`。统一检查不要求全库截图基线回归。
- 提交使用英文 Conventional Commits，不添加 `Co-Authored-By`。公开变更提供 [Changeset](.changeset/README.md)，由 CI 创建版本 PR、验证同一提交并发布。禁止手动升版或本地 publish。
