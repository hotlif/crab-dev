# 组件库文档与工作台

本工作区服务 Crab UI 的组件查阅、设计规范、可运行示例、迁移与维护。工程版本以 package.json 为准；工具职责和约束见根 AGENTS 与本目录 AGENTS。

## 编辑入口

在仓库根运行 `yarn ai:context <包名或相对路径>`，定位本次任务的规则、编辑来源、生成物及公开检查命令。`--json` 输出结构化数据；`--dependents` 列出直接使用方。查询只读，不执行列出的命令。

完整的“内容类型 → 编辑来源 → 生成物 → 验证命令”表统一维护于[贡献与维护：来源与生成](docs/guides/contributing.mdx#来源与生成)。组件 Demo 在包内维护，用于组件工作台；教学步骤代码在 `docs/examples/`，与 `content/` 的教学文字配对，不能把两类示例当作重复文件删除。

文档生成器派生六族导航、组件目录、覆盖矩阵、库存、聚合组件页、API 搜索数据和教程源码；示例数量按源文件统计，不固定阈值。根 README 的产品清单区域同样生成。禁止手改生成文件。

API 聚合使用 TypeScript API 读取真实类型源码。从 @crab-dev/aot-dom 继承的原生属性单独折叠，组件覆盖的属性继续常显。原始 docgen 和适配文件都由工具生成。生成入口只编排读取、类型提取、页面渲染与文件写入，具体模块位于 `scripts/generate/`。

主站示例统一单列展示。独立文档在 `docs/index.mdx` 的 `<Demos>` 上设置 `columns={1}`。各组件的 `docs/presentation.json` 可指定预览密度、首屏示例和分组。密度默认为 `regular`，引用的 Demo 必须存在且不能重复分组。

站点界面从 `docs/site/ui.tsx` 接入 Wake；首页区块维护在 `docs/site/home/`，通用样式维护在 `docs/site/styles/`，按基础、导航、内容、搜索、预览、响应式的顺序注册，再应用布局与阅读样式。保留入口文件负责组装，避免在入口堆积页面内容或互相覆盖的样式。

## 设计与运行边界

组件文档按「设计原型」「组件预览」「API」排列，默认展示组件预览。没有原型或 API 时省略对应页签。原型复用[独立设计页](docs/design/)导入的交互模块，生成器从已登记的设计页提取模块路径，首次打开页签时加载。API 保留 Wake 生成的属性索引和章节锚点。专属示例和顶部预览只登记差异，见[内容维护](content/README.md)。

设计、主题和预览配置的公共约定见 [设计体系](docs/guides/design-styles.mdx)和[站点规则](AGENTS.md)。站点样式使用公共令牌，不覆盖 Wake 私有类或真实示例的控件样式。

## 开发与检查

仓库根 yarn docs:dev 先构建库，再启动增量文档；产品清单、正文、Demo、真实类型源码、教学文字和运行文件变化时重新生成。修改 UI 或加载配置后重启开发服务。

组件页版本号与复制安装命令之间的体积由 scripts/generate/component-sizes.mjs 在站点启动和构建时计算。每个包的 esm/**/*.mjs 按路径排序、用换行连接后 gzip，再加上公开导出的 css/index.css 单独 gzip 后的大小（1 KB = 1000 字节）。不含外部依赖、Worker、WASM 等额外资源，未模拟应用的按需打包。结果写入 docs/_build/，无需提交。修改组件后重跑根 yarn docs:dev 或 yarn docs:build 刷新。

在本工作区运行 generate:docs、check:docs、test:generator、test:dev、lint、typecheck、test、build。test:dev 检查开发监听来源与生产预览的 HTTP 行为，test:generator 检查内容派生契约，二者都由 test 执行。构建成功后 preview 在本机 4173 提供生产预览。子路径使用 DOCS_PREVIEW_DIR、DOCS_PREVIEW_BASE、DOCS_PREVIEW_PORT 配置，并遵循当前 shell 语法。

组件的浏览器行为及无障碍检查按包登记的必跑项执行。全库截图基线回归不再作为统一检查或发布条件。

查阅 [Crab UI 逐包视觉与交互审查](review/crab-ui-component-review.md) 了解典型任务、问题与修正。早期的[三主题审查记录](review/component-theme-audit.md)保留作历史参考。

## 组件实时预览

开发和生产都调用 Wake 的 `buildFederation`，仅构建组件 Demo 的远程模块。构建目录 `.tmp/demo-remote` 不包含宿主入口、页面 HTML 或 `public` 中的上一版演示。发布时先写入清单列出的资源，再切换同源加载锁。

组件页优先加载页首预览和已进入视口的交互演示。页首预览加载完成或失败后，离视口 300 像素以内的演示可以提前加载。主题、尺寸和其他配置更新到同一个演示实例。生产站通过 HTTPS 加载同源 Manifest，并校验构建 ID 和资源完整性。依赖页面导航、重载或工作台静态资源的演示可通过各组件的独立工作台入口运行。

文档站使用与根工作区同版本的 Wake Federation DOM 入口。组件示例挂载一次，配置更新通过 AOT DOM 绑定送入同一实例，卸载时回收挂载作用域。生产 HTTPS 预览启用 assetPreflight 的 verified-get 策略，Wake 并行校验首屏资源，并在多个演示之间复用预检结果。资源继续核对类型、大小和 SHA-384，最终由浏览器执行 SRI。开发预览沿用 Wake 默认预检策略。
