# 组件库文档约定

继承[根规则](../AGENTS.md)。本工作区提供组件库查阅、设计规范、可运行示例和贡献维护文档，不承担应用开发平台职责。

## 先验证行为

站点代码与工程脚本遵循[测试驱动开发](../AGENTS.md#测试驱动开发)。先用最小输入测试可独立验证的逻辑。下列命令在 `@crab-dev/website` 工作区运行。

- 改文档生成器时，先用最小样例断言生成结果或错误，运行 `yarn test:generator`。改构建绑定检查器时用 `yarn test:build`，改开发监听与预览服务时用 `yarn test:dev`。
- 站点交互先测状态和事件。依赖真实布局、焦点或跨页面通信时，先在浏览器复现场景。
- 仅改文案时核对来源与渲染结果，按下方要求执行文档检查。

## 编辑来源

- [规范目录](docs/guides/)是库架构、公共 API、设计、尺寸密度、迁移和维护规范的唯一正文；规则变化同步类型、实现、示例、测试和 AGENTS 索引。
- 产品元数据只维护根[产品清单](../library.manifest.json)，通过[共享读取器](../scripts/library-manifest.mjs)读取。导航、覆盖矩阵、目录和数量由生成器派生。
- “设计”维护[设计规范](docs/guides/design-styles.mdx)、[原型页面](docs/design/)和[交互实现](docs/site/design/)。参数从令牌或实际组件读取。组件页只链接已有原型。
- “组件”共用一份用途、用法与无障碍说明，来源见[内容维护](content/README.md)。包内 `docs/index.mdx` 保留技术说明与 API 标记，可选的 `## 使用注意事项` 同步进入组件页，运行示例来自 `docs/demos/`。教学文字来自 `content/`，教学代码来自 `docs/examples/`。
- 示例统一使用 Crab UI，按单列展示。只在包内 `docs/presentation.json` 声明预览密度、分组和顶部预览。切换明暗保留示例状态。工程验收矩阵只在工作台运行。
- 不手改 `docs/components/`、`docs/_generated*/`、生成的学习地图、`docs/navigation.toml` 和覆盖矩阵。修改来源后运行 `generate:docs`。

## 示例与站点运行

- 示例使用公开包入口，独立可复制，不依赖组件 src、相邻示例或隐藏辅助文件；复用已有控件。
- 使用公共 registry 和 Provider，只使用 Crab UI。明暗、尺寸、密度独立。Wake 外部 theme 协议仅在适配边界保留，应用 API 用新字段。
- 旧 material/apple 只在浏览器历史偏好迁移函数接受；新接口、CSS 值、iframe 消息和示例不兼容旧 ID。保留存储 key 并写回新值。
- 主站使用 Wake Federation 挂载组件实时演示，接收最近配置边界的八项配置。站点边界解析 system，代码高亮独立跟随站点明暗，配置变更保留演示实例和草稿。依赖独立导航、页面重载或工作台资源的演示使用工作台入口。
- 样式只作用于站点自有结构并使用公共令牌，不覆盖 Wake 私有类或污染真实组件演示。
- 组件目录的桌面侧栏和移动端导航抽屉都禁止在左侧添加层级竖线或选中项竖杆。用缩进和展开箭头表示层级，用底色和字重标识当前页，保留键盘焦点轮廓。浅色、深色和强制颜色模式均遵守此约定。
- 排查示例布局时，按[布局几何技能](../.agents/skills/layout-geometry/SKILL.md)对照独立消费环境，确认站点的盒模型重置和滚动条预留没有掩盖组件缺陷。

## 交付检查

文档来源变更运行站点 `generate:docs`、`check:docs`、`test:generator` 和根 `yarn docs:build`。运行代码另跑站点 `lint`、`typecheck`、`test`、`build`。界面变化按范围在真实浏览器核对三体系、浅深色、窄屏、键盘、焦点、强制颜色和减少动画。
