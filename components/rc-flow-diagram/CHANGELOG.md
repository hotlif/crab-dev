# @crab-dev/rc-flow-diagram

## 4.0.0-experimental.2

### Patch Changes

- Updated dependencies [[`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374)]:
  - @crab-dev/rc-button@4.0.0-experimental.2
  - @crab-dev/rc-tooltip@4.0.0-experimental.2
  - @crab-dev/rc-canvas@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- Updated dependencies [[`4758813`](https://github.com/hotlif/crab-dev/commit/4758813e64192c8e9272513343e91674363a03e7), [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b), [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`8bcea85`](https://github.com/hotlif/crab-dev/commit/8bcea854a40455b5884a1299f6c0c6263218191c), [`401e721`](https://github.com/hotlif/crab-dev/commit/401e7215a23f7638f82632b82643785197f28125), [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-button@4.0.0-experimental.1
  - @crab-dev/rc-canvas@4.0.0-experimental.1
  - @crab-dev/rc-tooltip@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`48f44ab`](https://github.com/hotlif/crab-dev/commit/48f44abd7e08db3cff809cbc972ab9c076fa8aca) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Minor Changes

- [#120](https://github.com/hotlif/crab-dev/pull/120) [`16e7043`](https://github.com/hotlif/crab-dev/commit/16e7043c9dd242bfe52261f50e41ff6cf6d7de02) Thanks [@hotlif](https://github.com/hotlif)! - FlowDiagram 新增可选的 `keyboard` 节点列表，复用视口控制、节点位置和连线路由来支持键盘选择及移动。

### Patch Changes

- [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727) Thanks [@hotlif](https://github.com/hotlif)! - 修复 Canvas 的 Text 绘制和编辑动态 JSX 文本时读取不到当前字符串的问题，并确保 FlowDiagram 的节点标签绘制在背景上方。

- [#122](https://github.com/hotlif/crab-dev/pull/122) [`0e22a25`](https://github.com/hotlif/crab-dev/commit/0e22a25751c31fab0529916ddd27bd767804eeb9) Thanks [@hotlif](https://github.com/hotlif)! - 更新组件预览使用的语法高亮库、流程图使用的 ELK 布局引擎，以及表单和输入控件使用的 Lucide 图标库。
- Updated dependencies [[`62a350f`](https://github.com/hotlif/crab-dev/commit/62a350fcb0263fa5169b0c870b86cf45aa65576e), [`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`7eed241`](https://github.com/hotlif/crab-dev/commit/7eed2410259247aa0ff28e6f0681497579b7bd03), [`48f44ab`](https://github.com/hotlif/crab-dev/commit/48f44abd7e08db3cff809cbc972ab9c076fa8aca), [`80cd326`](https://github.com/hotlif/crab-dev/commit/80cd3265a345d8b7c98ef2f7cc8a61ba6de5e930), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`a1cb16e`](https://github.com/hotlif/crab-dev/commit/a1cb16e25e0e62596d2e91d36562aceba6c99979), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6)]:
  - @crab-dev/rc-canvas@3.0.1
  - @crab-dev/rc-button@3.0.1
  - @crab-dev/rc-tooltip@3.0.1

## 0.3.0

### Minor Changes

- [`cf076ee`](https://github.com/hotlif/crab-dev/commit/cf076ee5793f74c862434f9edf577242c1ae96fe) Thanks [@hotlif](https://github.com/hotlif)! - 增加可选的最小屏幕字号与跟随视口的 CanvasOverlay。FlowNode 可配置完整、精简、概览标签，并通过支持悬停和键盘焦点的详情入口保留完整信息。默认绘制不变；DOM 可读标签不包含在 PNG 导出内。

### Patch Changes

- Updated dependencies [[`dfbd519`](https://github.com/hotlif/crab-dev/commit/dfbd5198ac1e605023990fa81c6f34fd6c2468c2), [`cf076ee`](https://github.com/hotlif/crab-dev/commit/cf076ee5793f74c862434f9edf577242c1ae96fe)]:
  - @crab-dev/rc-canvas@0.3.0

## 0.2.0

### Minor Changes

- [`bc001d2`](https://github.com/hotlif/crab-dev/commit/bc001d2d46306cc9e8bd612cce58e8721b95bcaf) Thanks [@hotlif](https://github.com/hotlif)! - 新增 Text 自动文字模式：小字号按视图缩放和 DPR 更新清晰位图，保持换行与世界坐标尺寸稳定，并限制字形缓存与纹理分配。字体加载和 DPR 变化会刷新文字；新增 fontWeight 并同步内联编辑器。
  
  FlowNode 默认使用 auto，并透传 fontFamily、fontWeight、lineHeight 与 textMode。需要保留旧文字外观时设置 textMode="sdf"；直接使用 Text 的默认模式不变。

- [`bc001d2`](https://github.com/hotlif/crab-dev/commit/bc001d2d46306cc9e8bd612cce58e8721b95bcaf) Thanks [@hotlif](https://github.com/hotlif)! - 新增受控视口命令、稳定端口连线与改接、手动折线编辑和共享手势事务。拖动预览与最终提交分离，支持 Esc、失焦、隐藏、只读、非活动文档和修订变化时取消，便于宿主将一次手势记为一次撤销。
  
  FlowDiagram 支持手动布局和受控视口，已保存的节点位置不再等待 ELK 完成；布局与文档加载不会自动改变视口。保留现有 Canvas、FlowDiagram 和路由接口，新几何工具支持恢复旧的手动路线。

### Patch Changes

- Updated dependencies [[`bc001d2`](https://github.com/hotlif/crab-dev/commit/bc001d2d46306cc9e8bd612cce58e8721b95bcaf), [`57b12c4`](https://github.com/hotlif/crab-dev/commit/57b12c4648999271e90b21f8912c3af2caba107f), [`bc001d2`](https://github.com/hotlif/crab-dev/commit/bc001d2d46306cc9e8bd612cce58e8721b95bcaf)]:
  - @crab-dev/rc-canvas@0.2.0

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Explain empty and failed layouts in the workbench while retaining the existing graph. Keep original engine diagnostics in keyboard-accessible expandable details, with wrapping that respects the available width in every theme.
  
  Wrap node labels within their declared width. Keep workbench controls and feedback within the local viewport while the graph retains its own world coordinates and scrolling.
  
  Keep node click and drag handling on the same hit region so selection handlers do not block dragging the node.
  
  Retain the selected node control's paired system colors in high contrast mode so the browser's text backplate does not obscure its label.
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-canvas@0.1.1

## 0.1.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

### Patch Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Keep PDF thumbnail focus outlines inside the virtual column without changing its row geometry, including selected pages and RTL. Share outline width and offset with the row's reserved space.
  
  Use theme-aware semantic text and edge colors in Canvas and FlowDiagram examples. Start the Transformer example with all shapes visible and retain viewport changes while selecting and transforming shapes.

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 补充专业组件三体系的桌面扩展规格、公开入口 Demo 与 Playwright 状态矩阵。图表图例补齐真实按下反馈，提示使用三体系浮层边界；图例和提示间距通过 L3 令牌继承密度，Realm 的反馈样式与远程加载状态机分离。PDF 和流程图的领域坐标保持原有协议，并提供加载、失败、编辑、键盘及配置切换的实际引擎场景。
  
  Realm 新增同源 script / ESM 网络入口与真正 Web Component 示例，使用现有生产加载协议，核对远程属性更新、Shadow DOM 草稿、网络失败重试和卸载。预注册容器、网络入口和实际自定义元素分别记录覆盖；场景发现和默认测试不代替候选截图复审。
  
  修复 BarChart 图例与提示引用静态 space 导致三档密度相同的问题，改为消费 L2 density 节奏角色，保留 standard 间距及绘图坐标、柱宽和数据；增加真实浏览器几何不变量回归。
  
  补齐 Flow 真实画布呈现及公开 fit/pan/domain zoom/PNG 导出场景。PDF 增加带原许可的真实字体与固定文档/图片资源，覆盖实际文本、图像、变换历史、绘图、保存导出、工具栏和区域插件；独立 Web Component 继续使用同一生产产物与内嵌运行时，WASM loading 补齐三尺寸三密度自然动画矩阵。旧示例改用公开入口与公开资源，移除隐式 Demo helper 依赖。
- Updated dependencies [[`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903)]:
  - @crab-dev/rc-canvas@0.1.0
