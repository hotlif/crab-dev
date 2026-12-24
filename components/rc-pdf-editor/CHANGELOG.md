# @crab-dev/rc-pdf-editor

## 4.0.0-experimental.2

### Patch Changes

- Updated dependencies [[`0433946`](https://github.com/hotlif/crab-dev/commit/0433946022d428df1dfce98881f51036d227a506), [`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e), [`60fe7b7`](https://github.com/hotlif/crab-dev/commit/60fe7b73cf4ea487d0525d0248ecb1cba3a43158), [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09)]:
  - @crab-dev/rc-tree@4.0.0-experimental.2
  - @crab-dev/rc-button@4.0.0-experimental.2
  - @crab-dev/rc-line-edit@4.0.0-experimental.2
  - @crab-dev/rc-text-edit@4.0.0-experimental.2
  - @crab-dev/rc-theme@4.0.0-experimental.2
  - @crab-dev/rc-virtual@4.0.0-experimental.2
  - @crab-dev/rc-token-semantic@4.0.0-experimental.2
  - @crab-dev/rc-select@4.0.0-experimental.2
  - @crab-dev/rc-color-picker@4.0.0-experimental.2
  - @crab-dev/rc-dialog@4.0.0-experimental.2
  - @crab-dev/rc-number-edit@4.0.0-experimental.2
  - @crab-dev/rc-tooltip@4.0.0-experimental.2
  - @crab-dev/rc-config-provider@4.0.0-experimental.2
  - @crab-dev/rc-canvas@4.0.0-experimental.2
  - @crab-dev/rc-checkbox@4.0.0-experimental.2
  - @crab-dev/rc-spin@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- [#155](https://github.com/hotlif/crab-dev/pull/155) [`8bcea85`](https://github.com/hotlif/crab-dev/commit/8bcea854a40455b5884a1299f6c0c6263218191c) Thanks [@hotlif](https://github.com/hotlif)! - 修复标签页排序和画布小地图拖动时其他指针干扰当前操作、失去捕获后拖动仍持续的问题。按下的标签页被移除或换位时，下一次拖动仍可正常开始。PDF 编辑器的绘图、选区和页面排序也只响应当前指针的取消事件。
- Updated dependencies [[`6bba188`](https://github.com/hotlif/crab-dev/commit/6bba188e6df6fd35586aa6225453d964c20065b6), [`4758813`](https://github.com/hotlif/crab-dev/commit/4758813e64192c8e9272513343e91674363a03e7), [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b), [`b6d77c2`](https://github.com/hotlif/crab-dev/commit/b6d77c20bf73a8a89ecfdd3c8991078890fef252), [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91), [`f54501e`](https://github.com/hotlif/crab-dev/commit/f54501efa03f6bcef976cfb9517bb6575fc6541a), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`8bcea85`](https://github.com/hotlif/crab-dev/commit/8bcea854a40455b5884a1299f6c0c6263218191c), [`4a5364a`](https://github.com/hotlif/crab-dev/commit/4a5364a08cb45b64fd1bef6e384e25f0b68fb4ff), [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140), [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5), [`401e721`](https://github.com/hotlif/crab-dev/commit/401e7215a23f7638f82632b82643785197f28125), [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086), [`f044939`](https://github.com/hotlif/crab-dev/commit/f044939b6d23b394866652bf74e2e985b682661a), [`f868e30`](https://github.com/hotlif/crab-dev/commit/f868e308d7117fd529ba7d9fa554231203a1544d), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`88c4c0a`](https://github.com/hotlif/crab-dev/commit/88c4c0a28e580d1590e4a4f460c2e64932d342f7), [`cc76650`](https://github.com/hotlif/crab-dev/commit/cc766509bf4bbae2a84bb6650e97b9de281dba33), [`1d4065b`](https://github.com/hotlif/crab-dev/commit/1d4065b73871d954da2742b2c71c50d967430508), [`b19c93d`](https://github.com/hotlif/crab-dev/commit/b19c93da05d7d05608aa93d6ecbb6000ac2cf6dc), [`606ddb7`](https://github.com/hotlif/crab-dev/commit/606ddb79413e192be3d0359e463f7c6fd76be76b), [`fae498b`](https://github.com/hotlif/crab-dev/commit/fae498b81b496542d71a0816b242a9eb5b63f545), [`2e0955f`](https://github.com/hotlif/crab-dev/commit/2e0955fa4a4b84b98ede2cf43872bd54ad20a2d7), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-theme@4.0.0-experimental.1
  - @crab-dev/rc-token-semantic@4.0.0-experimental.1
  - @crab-dev/rc-button@4.0.0-experimental.1
  - @crab-dev/rc-tree@4.0.0-experimental.1
  - @crab-dev/rc-canvas@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.1
  - @crab-dev/rc-virtual@4.0.0-experimental.1
  - @crab-dev/rc-spin@4.0.0-experimental.1
  - @crab-dev/rc-color-picker@4.0.0-experimental.1
  - @crab-dev/rc-auto-sizer@4.0.0-experimental.1
  - @crab-dev/rc-select@4.0.0-experimental.1
  - @crab-dev/rc-tooltip@4.0.0-experimental.1
  - @crab-dev/rc-dialog@4.0.0-experimental.1
  - @crab-dev/rc-checkbox@4.0.0-experimental.1
  - @crab-dev/rc-line-edit@4.0.0-experimental.1
  - @crab-dev/rc-number-edit@4.0.0-experimental.1
  - @crab-dev/rc-text-edit@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`48f44ab`](https://github.com/hotlif/crab-dev/commit/48f44abd7e08db3cff809cbc972ab9c076fa8aca) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Patch Changes

- Updated dependencies [[`62a350f`](https://github.com/hotlif/crab-dev/commit/62a350fcb0263fa5169b0c870b86cf45aa65576e), [`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`7eed241`](https://github.com/hotlif/crab-dev/commit/7eed2410259247aa0ff28e6f0681497579b7bd03), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`48f44ab`](https://github.com/hotlif/crab-dev/commit/48f44abd7e08db3cff809cbc972ab9c076fa8aca), [`80cd326`](https://github.com/hotlif/crab-dev/commit/80cd3265a345d8b7c98ef2f7cc8a61ba6de5e930), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`1b78d8d`](https://github.com/hotlif/crab-dev/commit/1b78d8db827a6dbadab23d32a59cdf3eb374e072), [`623c34d`](https://github.com/hotlif/crab-dev/commit/623c34d00b022598311c5f833af47af92c1eced6), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c), [`ab8e72a`](https://github.com/hotlif/crab-dev/commit/ab8e72a120303bda8c20785e972c5393d6492894), [`a1cb16e`](https://github.com/hotlif/crab-dev/commit/a1cb16e25e0e62596d2e91d36562aceba6c99979), [`7c6b2b7`](https://github.com/hotlif/crab-dev/commit/7c6b2b7174a5b6e6de4e98de89e67a98c1cace11), [`0e22a25`](https://github.com/hotlif/crab-dev/commit/0e22a25751c31fab0529916ddd27bd767804eeb9), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`a4491e9`](https://github.com/hotlif/crab-dev/commit/a4491e94a39060b64c9777bf419f55ed54bc0457), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03)]:
  - @crab-dev/rc-canvas@3.0.1
  - @crab-dev/rc-config-provider@3.0.1
  - @crab-dev/rc-spin@3.0.1
  - @crab-dev/rc-button@3.0.1
  - @crab-dev/rc-auto-sizer@3.0.1
  - @crab-dev/rc-checkbox@3.0.1
  - @crab-dev/rc-line-edit@3.0.1
  - @crab-dev/rc-text-edit@3.0.1
  - @crab-dev/rc-number-edit@3.0.1
  - @crab-dev/rc-tooltip@3.0.1
  - @crab-dev/rc-dialog@3.0.1
  - @crab-dev/rc-select@3.0.1
  - @crab-dev/rc-color-picker@3.0.1
  - @crab-dev/rc-virtual@3.0.1
  - @crab-dev/rc-tree@3.0.1
  - @crab-dev/rc-token-semantic@3.0.1
  - @crab-dev/rc-theme@3.0.1

## 0.1.4

### Patch Changes

- [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9) Thanks [@hotlif](https://github.com/hotlif)! - 继续修正 macOS Tahoe 26 控件独立设计：移除 Tabs、Segmented、Checkbox、Radio、Card 和可选标签残留的 Material 状态遮罩、光圈与形变；补充桌面选择边缘、上下数字步进器、单选菜单前置勾选与活动行、浮动侧栏和分组玻璃工具栏。工作区账户及标签页菜单应用独立玻璃材质；内联 Alert 保持中性正文，Dialog 和日期时间浮层使用桌面主次操作，PDF 缩略图以边框标记选中。
  
  深色主操作与实色状态使用饱和底色配白字；今天日期、排序序号与站点强调文字使用独立文字颜色角色。各设计边界实际应用自己的字体，避免字段、菜单或 Tabs 继承浏览器默认衬线字体。
  
  macOS TimePicker 默认使用数字输入；需要旧表盘扩展时显式传入 `panelProps={{ defaultMode: 'dial' }}`。已进入编辑的模式、焦点及未完成输入在切换设计体系时保持。
  
  修复 Tabs 默认只保留面板容器、却卸载其内容的问题。工程工作台切换任务后保留未保存的编辑草稿；显式开启 `destroyInactiveTabPane` 时仍销毁内容。
- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9)]:
  - @crab-dev/rc-token-semantic@2.0.0
  - @crab-dev/rc-theme@1.0.0
  - @crab-dev/rc-button@1.0.3
  - @crab-dev/rc-checkbox@0.1.1
  - @crab-dev/rc-select@0.1.3
  - @crab-dev/rc-number-edit@0.1.3
  - @crab-dev/rc-dialog@0.1.3
  - @crab-dev/rc-config-provider@1.0.0
  - @crab-dev/rc-tooltip@0.1.1
  - @crab-dev/rc-canvas@0.3.1
  - @crab-dev/rc-color-picker@0.1.3
  - @crab-dev/rc-line-edit@0.1.3
  - @crab-dev/rc-spin@0.1.2
  - @crab-dev/rc-text-edit@0.1.3
  - @crab-dev/rc-tree@0.2.2

## 0.1.3

### Patch Changes

- Updated dependencies [[`dfbd519`](https://github.com/hotlif/crab-dev/commit/dfbd5198ac1e605023990fa81c6f34fd6c2468c2), [`cf076ee`](https://github.com/hotlif/crab-dev/commit/cf076ee5793f74c862434f9edf577242c1ae96fe)]:
  - @crab-dev/rc-canvas@0.3.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`bc001d2`](https://github.com/hotlif/crab-dev/commit/bc001d2d46306cc9e8bd612cce58e8721b95bcaf), [`57b12c4`](https://github.com/hotlif/crab-dev/commit/57b12c4648999271e90b21f8912c3af2caba107f), [`9802769`](https://github.com/hotlif/crab-dev/commit/9802769d96fe5cfb8de892dce00471b5e86d796a), [`bc001d2`](https://github.com/hotlif/crab-dev/commit/bc001d2d46306cc9e8bd612cce58e8721b95bcaf)]:
  - @crab-dev/rc-canvas@0.2.0
  - @crab-dev/rc-button@1.0.2
  - @crab-dev/rc-color-picker@0.1.2
  - @crab-dev/rc-dialog@0.1.2
  - @crab-dev/rc-line-edit@0.1.2
  - @crab-dev/rc-number-edit@0.1.2
  - @crab-dev/rc-select@0.1.2
  - @crab-dev/rc-text-edit@0.1.2
  - @crab-dev/rc-theme@0.1.2
  - @crab-dev/rc-token-semantic@1.1.0

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Return focus to the matching panel toggle when the PDF workspace collapses a focused sidebar, with a visible outline until blur or pointer interaction. Resolve close-panel focus inside the actual editor so standalone ShadowRoot and iframe instances retain valid focus, with the canvas as fallback when a toggle is unavailable. Keep document and draft state unchanged. Clear the native nonce value when the standalone example resets its configuration.
  
  Use the public square Button shape for document thumbnails so selected and unselected pages keep matching rectangular corners, including in forced colors.
  
  Restore canvas focus within the actual editor after region selection completes or is cancelled, including standalone ShadowRoot instances.
  
  Keep sidebar and toolbar button keystrokes from moving or deleting the selected canvas object; retain canvas editing and toolbar arrow navigation.
  
  Keep the properties heading and close button mounted across object selection, drawing modes and document history changes, preserving valid keyboard focus in standalone editors.
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`ab93160`](https://github.com/hotlif/crab-dev/commit/ab93160f53925f875c66bfabf871766e9e919af3), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-theme@0.1.1
  - @crab-dev/rc-token-semantic@1.0.1
  - @crab-dev/rc-dialog@0.1.1
  - @crab-dev/rc-config-provider@0.1.1
  - @crab-dev/rc-line-edit@0.1.1
  - @crab-dev/rc-number-edit@0.1.1
  - @crab-dev/rc-canvas@0.1.1
  - @crab-dev/rc-color-picker@0.1.1
  - @crab-dev/rc-button@1.0.1
  - @crab-dev/rc-select@0.1.1
  - @crab-dev/rc-spin@0.1.1
  - @crab-dev/rc-text-edit@0.1.1
  - @crab-dev/rc-tree@0.2.1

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
- Updated dependencies [[`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-canvas@0.1.0
  - @crab-dev/rc-color-picker@0.1.0
  - @crab-dev/rc-auto-sizer@0.1.0
  - @crab-dev/rc-button@1.0.0
  - @crab-dev/rc-checkbox@0.1.0
  - @crab-dev/rc-config-provider@0.1.0
  - @crab-dev/rc-dialog@0.1.0
  - @crab-dev/rc-line-edit@0.1.0
  - @crab-dev/rc-number-edit@0.1.0
  - @crab-dev/rc-select@0.1.0
  - @crab-dev/rc-spin@0.1.0
  - @crab-dev/rc-text-edit@0.1.0
  - @crab-dev/rc-theme@0.1.0
  - @crab-dev/rc-token-semantic@1.0.0
  - @crab-dev/rc-tooltip@0.1.0
  - @crab-dev/rc-tree@0.2.0
  - @crab-dev/rc-virtual@0.2.0

## 0.0.2

### Patch Changes

- Updated dependencies [[`35d5f5a`](https://github.com/hotlif/crab-dev/commit/35d5f5ab65b8e038d34e1c889de56e1aecad53d0), [`3a32293`](https://github.com/hotlif/crab-dev/commit/3a32293c30ac0e77d5f0a6fa0e2173e9293cd462), [`01b9bde`](https://github.com/hotlif/crab-dev/commit/01b9bde4201bf08eced59f222a53bb3d018460e3), [`7b3b40e`](https://github.com/hotlif/crab-dev/commit/7b3b40e6318be339f5ea5e16fe85e9be76477696)]:
  - @crab-dev/rc-button@0.0.3
  - @crab-dev/rc-virtual@0.1.4
  - @crab-dev/rc-select@0.0.5
  - @crab-dev/rc-token-semantic@0.0.4
  - @crab-dev/rc-color-picker@0.0.4
  - @crab-dev/rc-dialog@0.0.3
  - @crab-dev/rc-line-edit@0.0.5
  - @crab-dev/rc-number-edit@0.0.3
  - @crab-dev/rc-spin@0.0.4
  - @crab-dev/rc-text-edit@0.0.2
  - @crab-dev/rc-checkbox@0.0.4
  - @crab-dev/rc-config-provider@0.0.2
  - @crab-dev/rc-theme@0.0.2
  - @crab-dev/rc-tree@0.1.4
