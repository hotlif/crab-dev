# @crab-dev/rc-tree

## 4.0.0-experimental.2

### Patch Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`0433946`](https://github.com/hotlif/crab-dev/commit/0433946022d428df1dfce98881f51036d227a506) Thanks [@hotlif](https://github.com/hotlif)! - 新增 TreePro、useTreePro 和 useTreeDataSource，支持按需加载、服务端搜索和拖拽排序。Tree 改用子节点索引迭代展开深层目录。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - 表格按选区建立行索引，复用未修改的计算行。表单按字段通知已挂载的编辑器。树按需渲染自定义标题，滚动时复用窗口内重叠的节点。公共 API 不变。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09) Thanks [@hotlif](https://github.com/hotlif)! - 虚拟滚动按尺寸分布自动选择固定、连续或分块索引，密集跳转时根据缓存命中、计算和通信耗时自动判断是否使用 Worker 预计算。优化表格、表单与树的虚拟布局和重复数据处理，保留原有调用方式。
- Updated dependencies [[`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`60fe7b7`](https://github.com/hotlif/crab-dev/commit/60fe7b73cf4ea487d0525d0248ecb1cba3a43158), [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09)]:
  - @crab-dev/rc-line-edit@4.0.0-experimental.2
  - @crab-dev/rc-virtual@4.0.0-experimental.2
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.2
  - @crab-dev/rc-checkbox@4.0.0-experimental.2
  - @crab-dev/rc-spin@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Minor Changes

- [#149](https://github.com/hotlif/crab-dev/pull/149) [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b) Thanks [@hotlif](https://github.com/hotlif)! - Allow Tree to recover from failed lazy loads, report errors and cancel obsolete requests. Bound column and color caches and redraw the Canvas minimap only after changes.

- [#143](https://github.com/hotlif/crab-dev/pull/143) [`606ddb7`](https://github.com/hotlif/crab-dev/commit/606ddb79413e192be3d0359e463f7c6fd76be76b) Thanks [@hotlif](https://github.com/hotlif)! - Tree 修复 Shadow DOM 中拖拽命中和同优先级排序，支持边缘滚动、悬停展开及跨虚拟行键盘拖拽。默认开启平滑滚轮，可通过 smoothWheel 关闭。文件节点不再接受移入。

### Patch Changes

- [#147](https://github.com/hotlif/crab-dev/pull/147) [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91) Thanks [@hotlif](https://github.com/hotlif)! - 隔离表格、虚拟滚动、树、画布和局部加载遮罩的内部层级，避免固定列、滚动条、树内菜单、文本编辑框及加载指示器在页面滚动时遮挡吸顶导航。

- [#151](https://github.com/hotlif/crab-dev/pull/151) [`401e721`](https://github.com/hotlif/crab-dev/commit/401e7215a23f7638f82632b82643785197f28125) Thanks [@hotlif](https://github.com/hotlif)! - 树取消选择后保留键盘位置，虚拟滚动时同步活动节点引用。表格调宽手柄避开固定列并向辅助技术提供当前宽度。鼠标与键盘交替使用时提示保持可见。日期、时间和 Cron 选择器将展开状态关联到触发按钮，短屏下日期时间操作栏可直接使用，时间面板首开时直接使用紧凑布局，避免焦点随表盘卸载而丢失。

- [#143](https://github.com/hotlif/crab-dev/pull/143) [`fae498b`](https://github.com/hotlif/crab-dev/commit/fae498b81b496542d71a0816b242a9eb5b63f545) Thanks [@hotlif](https://github.com/hotlif)! - 修复 Tree 首次懒加载展开时子节点直接出现的问题。加载中可以收起节点，大批量展开和拖拽悬停时仅对视口内的新节点淡入。

- [#155](https://github.com/hotlif/crab-dev/pull/155) [`2e0955f`](https://github.com/hotlif/crab-dev/commit/2e0955fa4a4b84b98ede2cf43872bd54ad20a2d7) Thanks [@hotlif](https://github.com/hotlif)! - 修复数字和同名字符串作为树节点标识时生成重复 DOM ID 的问题，让读屏软件能区分这两种节点并识别当前活动项。
- Updated dependencies [[`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b), [`b6d77c2`](https://github.com/hotlif/crab-dev/commit/b6d77c20bf73a8a89ecfdd3c8991078890fef252), [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`966b473`](https://github.com/hotlif/crab-dev/commit/966b473ed7662df7e0ac7df79168763682552fdd), [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140), [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`88c4c0a`](https://github.com/hotlif/crab-dev/commit/88c4c0a28e580d1590e4a4f460c2e64932d342f7), [`cc76650`](https://github.com/hotlif/crab-dev/commit/cc766509bf4bbae2a84bb6650e97b9de281dba33), [`b19c93d`](https://github.com/hotlif/crab-dev/commit/b19c93da05d7d05608aa93d6ecbb6000ac2cf6dc), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.1
  - @crab-dev/rc-virtual@4.0.0-experimental.1
  - @crab-dev/rc-spin@4.0.0-experimental.1
  - @crab-dev/rc-checkbox@4.0.0-experimental.1
  - @crab-dev/rc-line-edit@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Patch Changes

- Updated dependencies [[`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`ab8e72a`](https://github.com/hotlif/crab-dev/commit/ab8e72a120303bda8c20785e972c5393d6492894), [`0e22a25`](https://github.com/hotlif/crab-dev/commit/0e22a25751c31fab0529916ddd27bd767804eeb9), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`a4491e9`](https://github.com/hotlif/crab-dev/commit/a4491e94a39060b64c9777bf419f55ed54bc0457)]:
  - @crab-dev/rc-config-provider@3.0.1
  - @crab-dev/rc-hooks@3.0.1
  - @crab-dev/rc-spin@3.0.1
  - @crab-dev/rc-checkbox@3.0.1
  - @crab-dev/rc-line-edit@3.0.1
  - @crab-dev/rc-virtual@3.0.1

## 0.2.2

### Patch Changes

- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9)]:
  - @crab-dev/rc-checkbox@0.1.1
  - @crab-dev/rc-config-provider@1.0.0
  - @crab-dev/rc-line-edit@0.1.3
  - @crab-dev/rc-spin@0.1.2

## 0.2.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Keep nested tree checkboxes and editors in control of their own keyboard events while retaining arrow navigation from node actions. Let table editors consume their own keys before grid navigation or row activation, preserving native action activation, combobox selection and input-method drafts. Recover grid focus when a cell editor is removed without another focus destination, including iframe tables. Give coarse-pointer table selection columns a 48px minimum hit area, consistent with row expansion controls.
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`cb1361d`](https://github.com/hotlif/crab-dev/commit/cb1361d1e5fec7f6f73a10b48883d698aad729bd), [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-config-provider@0.1.1
  - @crab-dev/rc-line-edit@0.1.1
  - @crab-dev/rc-hooks@0.1.1
  - @crab-dev/rc-spin@0.1.1

## 0.2.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

### Patch Changes

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 为数据、排版与工作区组件提供固定数据的三体系验收示例、尺寸/密度/状态规格和 Playwright 场景。专业表格的列请求及数据请求错误现在以可被辅助技术通告的 alert 呈现，保留已有数据与重试能力。澄清 Prose invert 使用当前主题的 inverse 配对色。
  
  补齐真实可点击行的悬停、专业表格公开编辑器、列错误与完整刷新/失败重试场景。虚拟滚动同时检查后续内容进入视口和渲染范围非空、有界，避免仅首项消失就误判通过。

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 集中维护设计身份、几何、形状、排版与动效合同，Theme 负责边界映射。数据行的 compact / standard / comfortable 默认高度调整为 28 / 36 / 44px，表头调整为 32 / 36 / 44px。尺寸仍独立于密度；粗指针下自动行高的 48px 下限及显式行高覆盖保留。依赖旧默认几何的界面应显式指定行高或按迁移指南核对布局，因此语义令牌按不兼容变更发布。
  
  输入字段共用无障碍关联逻辑；Table 拆分公共类型、静态样式、扩展行、虚拟占位与测量和焦点恢复，交互所有权按 Document 隔离。保留现有包入口和公共 Props。
  
  修复 Tree 真实编辑示例缺少 CSS 变量回退时焦点环向外溢出的情况，并继续遵循宿主的令牌覆盖。
  
  开发类型检查统一到官方 TypeScript 6.0.2，移除自构建编译器及 Go 准备流程；编辑器使用 Yarn SDK。文档通过官方类型 API 提取继承、泛型与联合类型，展示配置回到各组件的 docs/presentation.json。

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Pair currentColor node icons with the selected row foreground and restore muted icon colors after deselection. Preserve explicit caller colors, SVG fill and stroke.

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Keep enabled selected tree rows readable in forced colors with the paired HighlightText and Highlight system colors. Scope the color-adjustment exception to selected enabled rows, preserving automatic adjustment for ordinary and disabled rows. Add a required published ESM/CSS regression across all three design systems and both color modes that checks actual screenshot foreground and background pixels within every selected file-title glyph.

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Restore tree focus after keyboard completion in the custom inline editor example without mistaking native input removal for an explicit blur. Preserve consumer focus changes, rejected edits, and unmounts.

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Keep the custom inline editor example's character count readable on selected rows. Ordinary counts inherit the row foreground, while invalid counts use paired error foreground and background colors without changing validation or edit completion.

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Keep the custom inline editor example within its measured Tree row by using the existing borderless LineEdit embedding contract and local public focus tokens. Preserve standalone field sizing, virtual row geometry, invalid feedback, loading indicators, keyboard completion and focus ownership.
- Updated dependencies [[`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-hooks@0.1.0
  - @crab-dev/rc-checkbox@0.1.0
  - @crab-dev/rc-config-provider@0.1.0
  - @crab-dev/rc-line-edit@0.1.0
  - @crab-dev/rc-spin@0.1.0
  - @crab-dev/rc-virtual@0.2.0

## 0.1.4

### Patch Changes

- Updated dependencies [[`3a32293`](https://github.com/hotlif/crab-dev/commit/3a32293c30ac0e77d5f0a6fa0e2173e9293cd462)]:
  - @crab-dev/rc-virtual@0.1.4
  - @crab-dev/rc-spin@0.0.4
  - @crab-dev/rc-checkbox@0.0.4
  - @crab-dev/rc-config-provider@0.0.2
