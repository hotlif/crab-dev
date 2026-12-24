# @crab-dev/rc-theme

## 4.0.0-experimental.2

### Patch Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374) Thanks [@hotlif](https://github.com/hotlif)! - 精简按钮、输入框、富文本和明暗主题的样式，保留嵌套主题和富文本退出区域。骨架屏扫光改用位移动画，虚拟列表单轴滚动时省去另一轴的间距写入。
- Updated dependencies [[`60fe7b7`](https://github.com/hotlif/crab-dev/commit/60fe7b73cf4ea487d0525d0248ecb1cba3a43158)]:
  - @crab-dev/rc-token-semantic@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#158](https://github.com/hotlif/crab-dev/pull/158) [`6bba188`](https://github.com/hotlif/crab-dev/commit/6bba188e6df6fd35586aa6225453d964c20065b6) Thanks [@hotlif](https://github.com/hotlif)! - 随 Crab UI 4.0 首轮预发布统一主版本。迁移时请按官网迁移指南检查配套组件和主题依赖，使用 `@experimental` 安装。本次版本对齐保留已有组件评级。

### Patch Changes

- [#154](https://github.com/hotlif/crab-dev/pull/154) [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086) Thanks [@hotlif](https://github.com/hotlif)! - 提高浅色模式下链接文字在较暗表面和工作区的对比度，同步更新自定义品牌与独立使用组件时的回退色。主按钮和深色模式的配色保持不变。

- [#145](https://github.com/hotlif/crab-dev/pull/145) [`1d4065b`](https://github.com/hotlif/crab-dev/commit/1d4065b73871d954da2742b2c71c50d967430508) Thanks [@hotlif](https://github.com/hotlif)! - 修复调整列宽后表头背景与列宽不同步的问题，确保外部更新列宽时可恢复默认值，减淡表头底色和分隔线，提高标题文字对比度。

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。
- Updated dependencies [[`6bba188`](https://github.com/hotlif/crab-dev/commit/6bba188e6df6fd35586aa6225453d964c20065b6), [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-token-global@4.0.0-experimental.1
  - @crab-dev/rc-token-semantic@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Minor Changes

- [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a) Thanks [@hotlif](https://github.com/hotlif)! - 按钮的继承尺寸改为 32、40、48px，与单行字段对齐。升级时请检查固定高度的工具栏和图标按钮。显式五档尺寸保留原规格。按钮加载时维持标签与图标占位，输入框显示校验说明时保留光标与草稿。
  
  日期和时间选择器打开后，动态增加或移除标签、说明和校验提示时会重新定位弹层，保留输入焦点。
  
  基础表面采用低比例品牌色，正文和反馈色保持独立。细分复选框、标签、选项和菜单圆角，并缩短常用控件的颜色反馈和短距离位移动效。

- [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2) Thanks [@hotlif](https://github.com/hotlif)! - 统一 Crab UI 字段的上置标签、连续边框、轻填充与焦点样式。新增 warningText，错误、警告和帮助共用下方反馈区，计数单独对齐。Form 按严重程度显示首条提示，校验接口保留全部结果。时间面板复用字段和范围提示。移除浮动标签与轮廓缺口专用令牌，迁移方式见文档站迁移指南。

### Patch Changes

- [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a) Thanks [@hotlif](https://github.com/hotlif)! - 暗色画布与内容区改为纯黑，浮层使用中性灰。切换品牌色时深色背景不再染色。
  
  分段控件改用内嵌高亮，文字居中，选中后保留原图标。小号与中号高度为 32px 和 40px，大号高度调整到 44px，保留 48px 触控命中区。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - 纯黑背景上，悬停、按下和反馈提示有更清楚的明度差。图表默认调色板区分八组数据，分栏面板显示拖动柄。徽标优化中性底色，在支持 contrast-color() 的浏览器中根据自定义底色选择数字前景色。
  
  卡片标题区保留持续存在的操作容器，展开和收起详情时可保留键盘焦点。

- [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727) Thanks [@hotlif](https://github.com/hotlif)! - 窄容器中的分页箭头保持在同一行，页码可独立滚动。SplitPane 的拖动和键盘操作匹配从右到左的布局。useDragResize 在尺寸边界变化后从可见位置继续拖动，超出范围的受控值也会按上下限显示。
  
  降低状态标签和提示框边框的颜色强度。提示操作在空间不足时移到说明下方，避免长消息挤压操作区。
  
  直接点击日期、时间或选择框上可见的展开图标时保留已有值，避免在点击期间切换为清除操作。对话框的关闭图标使用独立的本地化名称，与底部取消操作区分。
  
  修正自适应柱状图在首次测量、容器缩放及数据变化后可能仍然绘制旧位置的问题，使图形与点击区域对齐。
  
  TablePro 的批量选择和导出按钮在窄容器内自动换行，保留完整的操作范围说明。

- [#128](https://github.com/hotlif/crab-dev/pull/128) [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6) Thanks [@hotlif](https://github.com/hotlif)! - 默认操作区使用品牌色实心确认按钮和中性色文字取消按钮，关闭图标也使用中性色。自定义 footer 的样式保持不变。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - 主题和令牌包的 `@crab-dev/css` 依赖升级至 0.2.0，与组件库使用的 Wake 版本保持一致。单独使用这些包时仍无需安装 AOT DOM。
- Updated dependencies [[`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03)]:
  - @crab-dev/rc-token-semantic@3.0.1
  - @crab-dev/rc-token-global@3.0.1

## 1.0.0

### Major Changes

- [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9) Thanks [@hotlif](https://github.com/hotlif)! - 将 apple 设计体系更名为 macos，并固定以 macOS Tahoe 26 Liquid Glass 为基准。更新桌面控件轮廓、导航与浮层材质、浅深色高光和背景模糊，内容区域保持实色。提供减少透明度、高对比度和不支持滤镜的退化。
  
  迁移：将 designSystem、data-crab-design 与 iframe 配置中的 apple 改为 macos；appleColorContract 导出改为 macosColorContract。旧浏览器偏好自动迁移，公共接口不保留旧别名。
  
  macOS Button 使用独立 push/tint/glass/plain 样式与反馈，xs/s/m 保持圆角矩形、l/xl 为胶囊；共享 API 不再意味着复用 Material 状态层。
  
  macOS Switch 和 Slider 在交互时使用玻璃滑块，Slider 采用连续圆头轨道，并保留键盘、拖动和辅助显示设置下的反馈。

### Patch Changes

- [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9) Thanks [@hotlif](https://github.com/hotlif)! - 校准 macOS Tahoe 桌面工作区的公共视觉尺度：正文采用 13px 系统字体，单行字段改为 28/32/36px，控件统一 8px 轮廓；标题和数据表头降低字重。表格默认保留水平分隔，减少正文纵向网格。调整结构分隔线、字段内阴影、按钮高光和导航/浮层玻璃材质，避免固定斜向高光和厚重的灰色面板。
  
  这些规则通过公共主题与令牌应用到相关组件及组合控件。字段公开尺寸档位的实际高度会变小；使用显式 TokenVars 定制几何的消费方需重新核对自己的布局。粗指针目标、焦点、系统高对比度以及尺寸和密度的独立契约保持有效。
  
  Table 新增 `rowSelection.showColumn`，允许专业列表隐藏内置选择列、保留选中行语义，并通过现有行点击和 Enter 入口更新受控选择。默认仍显示选择列。

- [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9) Thanks [@hotlif](https://github.com/hotlif)! - 继续修正 macOS Tahoe 26 控件独立设计：移除 Tabs、Segmented、Checkbox、Radio、Card 和可选标签残留的 Material 状态遮罩、光圈与形变；补充桌面选择边缘、上下数字步进器、单选菜单前置勾选与活动行、浮动侧栏和分组玻璃工具栏。工作区账户及标签页菜单应用独立玻璃材质；内联 Alert 保持中性正文，Dialog 和日期时间浮层使用桌面主次操作，PDF 缩略图以边框标记选中。
  
  深色主操作与实色状态使用饱和底色配白字；今天日期、排序序号与站点强调文字使用独立文字颜色角色。各设计边界实际应用自己的字体，避免字段、菜单或 Tabs 继承浏览器默认衬线字体。
  
  macOS TimePicker 默认使用数字输入；需要旧表盘扩展时显式传入 `panelProps={{ defaultMode: 'dial' }}`。已进入编辑的模式、焦点及未完成输入在切换设计体系时保持。
  
  修复 Tabs 默认只保留面板容器、却卸载其内容的问题。工程工作台切换任务后保留未保存的编辑草稿；显式开启 `destroyInactiveTabPane` 时仍销毁内容。
- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9)]:
  - @crab-dev/rc-token-global@0.2.0
  - @crab-dev/rc-token-semantic@2.0.0

## 0.1.2

### Patch Changes

- [`9802769`](https://github.com/hotlif/crab-dev/commit/9802769d96fe5cfb8de892dce00471b5e86d796a) Thanks [@hotlif](https://github.com/hotlif)! - MD3 默认采用紧凑桌面几何与上置标签：继承尺寸的按钮为 32/36/40px，单行字段为 32/40/48px，Tab 为 32/36/40px。显式 Button Expressive 五档保持不变；多行内容仍由 rows/autoSize 决定高度，触控目标至少 48px，并在粗指针布局中预留空间以避免相邻操作重叠。
  
  修正三主题字段标签宽度和 MD3 桌面 Switch 留白。公共 props、值与事件语义保持一致；依赖旧浮动标签、轮廓缺口或固定高度的自定义 CSS 需按迁移指南调整。
- Updated dependencies [[`9802769`](https://github.com/hotlif/crab-dev/commit/9802769d96fe5cfb8de892dce00471b5e86d796a)]:
  - @crab-dev/rc-token-semantic@1.1.0

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Keep the system Highlight and HighlightText pair visible in theme and semantic-token examples under forced colors. Limit the backplate adjustment to the affected sample blocks and preserve the user's system palette.
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-token-semantic@1.0.1

## 0.1.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

### Patch Changes

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild Button geometry around explicit design-system action roles. MD3 Expressive
  now uses 32/40/56/96/136px heights, size-specific typography, icon spacing and
  pressed/selected corners. Apple uses a compact desktop scale; shadcn preserves
  its 32/36/40px reference scale and documents the larger Crab extensions.
  
  The default MD3 button grows from 36px to 40px. Existing explicit m/l/xl MD3
  buttons also grow; check fixed toolbars and action rows, and use xs/s for dense
  desktop actions. Props and Provider size mappings stay the same. Density remains
  independent. Nested MD3 boundaries restore their own roles inside other designs.
  
  Complete native visual interactions for every standard action appearance and
  both field surfaces, including clear actions, touch targets, retained drafts and
  long-value keyboard access. Keep legitimate empty values after clearing the
  filled field Demo. Public component props remain unchanged.
  
  Keep Button base and appearance declarations in one ordered style module and
  remove the competing base radius. Source workbenches and published ESM now use
  the same default shape, outlined border and surface regardless of bundle order.

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 集中维护设计身份、几何、形状、排版与动效合同，Theme 负责边界映射。数据行的 compact / standard / comfortable 默认高度调整为 28 / 36 / 44px，表头调整为 32 / 36 / 44px。尺寸仍独立于密度；粗指针下自动行高的 48px 下限及显式行高覆盖保留。依赖旧默认几何的界面应显式指定行高或按迁移指南核对布局，因此语义令牌按不兼容变更发布。
  
  输入字段共用无障碍关联逻辑；Table 拆分公共类型、静态样式、扩展行、虚拟占位与测量和焦点恢复，交互所有权按 Document 隔离。保留现有包入口和公共 Props。
  
  修复 Tree 真实编辑示例缺少 CSS 变量回退时焦点环向外溢出的情况，并继续遵循宿主的令牌覆盖。
  
  开发类型检查统一到官方 TypeScript 6.0.2，移除自构建编译器及 Go 准备流程；编辑器使用 Yarn SDK。文档通过官方类型 API 提取继承、泛型与联合类型，展示配置回到各组件的 docs/presentation.json。

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Keep the noninteractive brand-color example readable with a paired system canvas foreground and background in forced-colors mode.

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Restore focus after an accepted keyboard tab close, position Select popups outside their own supporting text, preserve design-specific disabled placeholders, and keep menu focus and color trigger feedback visible. Fix the appointment dialog example to retain Form's grid layout.
  
  Register dropdown Escape layers when delayed Portal elements actually mount, and preserve explicit close reasons and native events through consumer dispatch.
  
  Use the date placeholder for the appointment form's empty state instead of presenting a fake selected value.

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - Add one semantic time-input geometry contract for the MD3 baseline and compact Apple/shadcn Web extensions, with explicit nested-boundary resets. Add localized screen-color-picker action copy. Keep control sizes, collection density and drawing coordinates independent.
  
  Introduce package-owned Playwright visual matrices and explicit cross-engine subsets. Local candidate captures, automated geometry checks, manual review and canonical Linux pixel baselines remain separate evidence stages.
  
  Exercise nearest-boundary configuration, real stylesheet installation and retained drafts across same-origin iframe and open Shadow DOM previews. Keep environment screenshots aligned with their declared configuration after retention exercises.
- Updated dependencies [[`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-token-global@0.1.0
  - @crab-dev/rc-token-semantic@1.0.0

## 0.0.2

### Patch Changes

- Updated dependencies [[`7b3b40e`](https://github.com/hotlif/crab-dev/commit/7b3b40e6318be339f5ea5e16fe85e9be76477696)]:
  - @crab-dev/rc-token-semantic@0.0.4
