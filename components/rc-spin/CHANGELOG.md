# @crab-dev/rc-spin

## 4.0.0-experimental.2

### Patch Changes

- Updated dependencies []:
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- [#147](https://github.com/hotlif/crab-dev/pull/147) [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91) Thanks [@hotlif](https://github.com/hotlif)! - 隔离表格、虚拟滚动、树、画布和局部加载遮罩的内部层级，避免固定列、滚动条、树内菜单、文本编辑框及加载指示器在页面滚动时遮挡吸顶导航。

- [#152](https://github.com/hotlif/crab-dev/pull/152) [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b) Thanks [@hotlif](https://github.com/hotlif)! - 修复 Button 在异步操作期间重复提交表单或跳转、useCountdown 到期后重复通知和剩余时间错误、AutoSizer 动态切换测量轴后尺寸滞留，以及 Spin 提示文字未成为无障碍名称的问题。

- [#151](https://github.com/hotlif/crab-dev/pull/151) [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54) Thanks [@hotlif](https://github.com/hotlif)! - 修复按钮在独立加载时因缺少 Spin 样式而显示黑色实心圆的问题，恢复异步对话框和重新加载按钮的指示环。Spin 通过独立入口使用已有的 useTimeout，避免额外引入整套 Hooks。

- [#154](https://github.com/hotlif/crab-dev/pull/154) [`88c4c0a`](https://github.com/hotlif/crab-dev/commit/88c4c0a28e580d1590e4a4f460c2e64932d342f7) Thanks [@hotlif](https://github.com/hotlif)! - 修复 Spin 在提示和无障碍名称为空白时丢失加载文案的问题。无有效名称时使用当前语言的默认加载文案。延迟值为 NaN 或无穷大时立即显示指示器与遮罩，避免加载区域一直可操作。
- Updated dependencies [[`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b), [`b6d77c2`](https://github.com/hotlif/crab-dev/commit/b6d77c20bf73a8a89ecfdd3c8991078890fef252), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`966b473`](https://github.com/hotlif/crab-dev/commit/966b473ed7662df7e0ac7df79168763682552fdd), [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140), [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Patch Changes

- Updated dependencies [[`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d)]:
  - @crab-dev/rc-config-provider@3.0.1
  - @crab-dev/rc-hooks@3.0.1

## 0.1.2

### Patch Changes

- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9)]:
  - @crab-dev/rc-config-provider@1.0.0

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce) Thanks [@hotlif](https://github.com/hotlif)! - 精修三体系控件反馈：浮动标签、分段标记及文字位置连续过渡，分离开关各部件与滑块光晕的空间和颜色反馈，将零散时序集中到组件令牌。保留开关 root.transition 覆盖，减少动画时保留必要的焦点、选中与加载反馈。
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`cb1361d`](https://github.com/hotlif/crab-dev/commit/cb1361d1e5fec7f6f73a10b48883d698aad729bd), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-config-provider@0.1.1
  - @crab-dev/rc-hooks@0.1.1

## 0.1.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

### Patch Changes

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 补齐输入、选择和加载控件的三体系规格、真实状态演示与 Playwright 验收矩阵。选项标签和多行字段字体跟随最近设计边界；数字字段与加载提示在窄容器内保持可收缩和换行，保留既有数值、草稿及受控协议。
  
  持续加载和长按步进保留视频与原始时间序列，像素候选及人工复审独立记录，未完成范围继续保持 partial。
  
  shadcn 浅色 Switch 关闭手柄消费共享语义边界，增加 1px 描边以提升桌面辨识；保持手柄外部尺寸、开启态和强制颜色的系统配色，并将这项 New York V4 项目扩展与实际浏览器几何断言一同记录。
  
  补足原生触控、字段两种外观各自的真实交互与截图，并检查实际标签、提示、输入和操作按钮的边界及文本滚动。分段标签只在具有可访问名、受约束且确实采用省略样式时允许截断；持续动画仍使用原生视频和自然帧序列复审。

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Preserve essential reduced-motion breathing under global host animation resets for circular and Expressive loading indicators. Keep ordinary decorative animations suppressed and verify native progress cycles with published CSS across all three designs and both color modes.
- Updated dependencies [[`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-hooks@0.1.0
  - @crab-dev/rc-config-provider@0.1.0

## 0.0.4

### Patch Changes

- Updated dependencies []:
  - @crab-dev/rc-config-provider@0.0.2
