# @crab-dev/rc-hooks

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- [#149](https://github.com/hotlif/crab-dev/pull/149) [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b) Thanks [@hotlif](https://github.com/hotlif)! - Allow Tree to recover from failed lazy loads, report errors and cancel obsolete requests. Bound column and color caches and redraw the Canvas minimap only after changes.

- [#152](https://github.com/hotlif/crab-dev/pull/152) [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b) Thanks [@hotlif](https://github.com/hotlif)! - 修复 Button 在异步操作期间重复提交表单或跳转、useCountdown 到期后重复通知和剩余时间错误、AutoSizer 动态切换测量轴后尺寸滞留，以及 Spin 提示文字未成为无障碍名称的问题。

- [#155](https://github.com/hotlif/crab-dev/pull/155) [`966b473`](https://github.com/hotlif/crab-dev/commit/966b473ed7662df7e0ac7df79168763682552fdd) Thanks [@hotlif](https://github.com/hotlif)! - 修复第二个触点干扰分栏拖拽的问题。useDragResize 在同一文档中只跟踪发起拖拽的指针，失去捕获或窗口失焦时解除光标和文本选择锁。

- [#151](https://github.com/hotlif/crab-dev/pull/151) [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140) Thanks [@hotlif](https://github.com/hotlif)! - 卡片内的附加操作不再触发整卡，带附加操作的可点击卡片使用独立主按钮接收键盘焦点。搜索选择器和浮层保留输入法选词按键。分页器优先响应用户点击的目标，跳转控件消失后将焦点交给当前页。

- [#154](https://github.com/hotlif/crab-dev/pull/154) [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5) Thanks [@hotlif](https://github.com/hotlif)! - 修复 useSize 更换观察目标后仍返回旧尺寸的问题。useResizeObserver 在切换目标或卸载后忽略旧订阅的延迟回调，AutoSizer 卸载后也不再通知 onResize。

- [#151](https://github.com/hotlif/crab-dev/pull/151) [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54) Thanks [@hotlif](https://github.com/hotlif)! - 修复按钮在独立加载时因缺少 Spin 样式而显示黑色实心圆的问题，恢复异步对话框和重新加载按钮的指示环。Spin 通过独立入口使用已有的 useTimeout，避免额外引入整套 Hooks。

## 3.0.1

### Major Changes

- [`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Patch Changes

- [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2) Thanks [@hotlif](https://github.com/hotlif)! - 统一 Crab UI 字段的上置标签、连续边框、轻填充与焦点样式。新增 warningText，错误、警告和帮助共用下方反馈区，计数单独对齐。Form 按严重程度显示首条提示，校验接口保留全部结果。时间面板复用字段和范围提示。移除浮动标签与轮廓缺口专用令牌，迁移方式见文档站迁移指南。

- [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727) Thanks [@hotlif](https://github.com/hotlif)! - 窄容器中的分页箭头保持在同一行，页码可独立滚动。SplitPane 的拖动和键盘操作匹配从右到左的布局。useDragResize 在尺寸边界变化后从可见位置继续拖动，超出范围的受控值也会按上下限显示。
  
  降低状态标签和提示框边框的颜色强度。提示操作在空间不足时移到说明下方，避免长消息挤压操作区。
  
  直接点击日期、时间或选择框上可见的展开图标时保留已有值，避免在点击期间切换为清除操作。对话框的关闭图标使用独立的本地化名称，与底部取消操作区分。
  
  修正自适应柱状图在首次测量、容器缩放及数据变化后可能仍然绘制旧位置的问题，使图形与点击区域对齐。
  
  TablePro 的批量选择和导出按钮在窄容器内自动换行，保留完整的操作范围说明。

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`cb1361d`](https://github.com/hotlif/crab-dev/commit/cb1361d1e5fec7f6f73a10b48883d698aad729bd) Thanks [@hotlif](https://github.com/hotlif)! - 退出动画被主题或令牌更新替换后继续等待当前有效动画；快速重开或卸载取消旧退出任务，无动画时立即完成，子级无限动画不阻止关闭，退出回调只执行一次。

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Preserve the visible keyboard focus indicator when native radio arrow navigation loses the browser's focus-visible state. Keep native selection, events, pointer feedback and theme boundaries intact.

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Keep numeric focus formatting in sync with native selection so select-all and immediate replacement retain the user's intended text. Preserve native numeric events and commit semantics. Share wheel intent handling between number fields and sliders, allowing horizontal scrolling and modified browser zoom gestures without changing values.

## 0.1.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 集中维护设计身份、几何、形状、排版与动效合同，Theme 负责边界映射。数据行的 compact / standard / comfortable 默认高度调整为 28 / 36 / 44px，表头调整为 32 / 36 / 44px。尺寸仍独立于密度；粗指针下自动行高的 48px 下限及显式行高覆盖保留。依赖旧默认几何的界面应显式指定行高或按迁移指南核对布局，因此语义令牌按不兼容变更发布。
  
  输入字段共用无障碍关联逻辑；Table 拆分公共类型、静态样式、扩展行、虚拟占位与测量和焦点恢复，交互所有权按 Document 隔离。保留现有包入口和公共 Props。
  
  修复 Tree 真实编辑示例缺少 CSS 变量回退时焦点环向外溢出的情况，并继续遵循宿主的令牌覆盖。
  
  开发类型检查统一到官方 TypeScript 6.0.2，移除自构建编译器及 Go 准备流程；编辑器使用 Yarn SDK。文档通过官方类型 API 提取继承、泛型与联合类型，展示配置回到各组件的 docs/presentation.json。

### Patch Changes

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 统一组件内部的组合树父元素查找，保留实际 slot、普通父元素与跨文档 Shadow host。修复 iframe 内 Shadow 画布遗漏最近主题祖先、主题切换后未重绘的问题，复用相同工具保护浮层焦点恢复；新增保留显式 DPR、草稿与图元坐标的公开示例和真实像素回归场景。

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - Keep fixed-size Canvas bitmaps in sync with real browser zoom and display resolution changes. A shared internal hook observes the owning document's window, rearms resolution queries and releases listeners; explicit dpr continues to take priority. Drawing coordinates and component sizes remain independent of raster resolution.
  
  Keep the internal observation flag optional and explicitly typed in published declarations. The strict independent PnP consumer checks omitted, boolean and invalid string arguments against the packed entrypoint.
