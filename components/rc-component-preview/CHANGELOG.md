# @crab-dev/rc-component-preview

## 4.0.0-experimental.2

### Patch Changes

- Updated dependencies [[`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374)]:
  - @crab-dev/rc-button@4.0.0-experimental.2
  - @crab-dev/rc-config-provider@4.0.0-experimental.2
  - @crab-dev/rc-code-highlight@4.0.0-experimental.1

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- Updated dependencies [[`4758813`](https://github.com/hotlif/crab-dev/commit/4758813e64192c8e9272513343e91674363a03e7), [`b6d77c2`](https://github.com/hotlif/crab-dev/commit/b6d77c20bf73a8a89ecfdd3c8991078890fef252), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-button@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.1
  - @crab-dev/rc-code-highlight@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`48f44ab`](https://github.com/hotlif/crab-dev/commit/48f44abd7e08db3cff809cbc972ab9c076fa8aca) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

- [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c) Thanks [@hotlif](https://github.com/hotlif)! - 组件预览改用 CodeHighlight，移除外部语法库。TSX、JSX、TypeScript、JavaScript 与 AOT DOM 沿用代码着色，CSS、JSON、Python 等其他语言改为纯文本。手动加载样式时请增加 `@crab-dev/rc-code-highlight/css/index.css`。需要其他语言着色时，可单独渲染对应的代码块。

### Minor Changes

- [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c) Thanks [@hotlif](https://github.com/hotlif)! - 将复制、源码和新窗口操作改为预览底部居中的图标按钮，提供悬停提示和无障碍名称。鼠标悬停时按钮上浮淡入，移开时向下淡出。键盘聚焦或开启减少动态效果时立即显示，触屏设备保留可见入口。

### Patch Changes

- [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c) Thanks [@hotlif](https://github.com/hotlif)! - CodeHighlight 和组件预览的源码配色参考 VS Code Light+ 与 Dark+。区分控制流、变量、函数、类型、组件和原生标签，修正布尔值和 JSX 属性沿用数字颜色的问题。自定义配色可分别设置 `color.code` 浅深色组中的 `control`、`variable`、`type` 和 `attribute`。组件预览跟随宿主切换明暗时，保留已选中的源码。

- [#122](https://github.com/hotlif/crab-dev/pull/122) [`0e22a25`](https://github.com/hotlif/crab-dev/commit/0e22a25751c31fab0529916ddd27bd767804eeb9) Thanks [@hotlif](https://github.com/hotlif)! - 更新组件预览使用的语法高亮库、流程图使用的 ELK 布局引擎，以及表单和输入控件使用的 Lucide 图标库。
- Updated dependencies [[`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c), [`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`80cd326`](https://github.com/hotlif/crab-dev/commit/80cd3265a345d8b7c98ef2f7cc8a61ba6de5e930), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c), [`a1cb16e`](https://github.com/hotlif/crab-dev/commit/a1cb16e25e0e62596d2e91d36562aceba6c99979), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d)]:
  - @crab-dev/rc-code-highlight@3.0.1
  - @crab-dev/rc-config-provider@3.0.1
  - @crab-dev/rc-button@3.0.1

## 0.1.2

### Patch Changes

- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9)]:
  - @crab-dev/rc-button@1.0.3
  - @crab-dev/rc-config-provider@1.0.0

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - 为独立明暗源码增加成对语法颜色，修复字符串、函数与属性等高亮文字对比度不足的问题；补齐源码滚动区域的键盘入口、名称和明暗焦点轮廓，保留 LTR 代码排列、展开状态和预览草稿。
  
  使用轻量入口加载常用示例语言，避免默认 TSX 展开时请求完整语言模块图；其他语言和别名继续按需走兼容路径，加载时保持源码可读。

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce) Thanks [@hotlif](https://github.com/hotlif)! - 精修三体系控件反馈：浮动标签、分段标记及文字位置连续过渡，分离开关各部件与滑块光晕的空间和颜色反馈，将零散时序集中到组件令牌。保留开关 root.transition 覆盖，减少动画时保留必要的焦点、选中与加载反馈。
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce)]:
  - @crab-dev/rc-config-provider@0.1.1
  - @crab-dev/rc-button@1.0.1

## 0.1.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

### Patch Changes

- Updated dependencies [[`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-button@1.0.0
  - @crab-dev/rc-config-provider@0.1.0
