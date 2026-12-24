# @crab-dev/rc-pagination

## 4.0.0-experimental.2

### Patch Changes

- Updated dependencies [[`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`60fe7b7`](https://github.com/hotlif/crab-dev/commit/60fe7b73cf4ea487d0525d0248ecb1cba3a43158)]:
  - @crab-dev/rc-button@4.0.0-experimental.2
  - @crab-dev/rc-line-edit@4.0.0-experimental.2
  - @crab-dev/rc-select@4.0.0-experimental.2
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- [#151](https://github.com/hotlif/crab-dev/pull/151) [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140) Thanks [@hotlif](https://github.com/hotlif)! - 卡片内的附加操作不再触发整卡，带附加操作的可点击卡片使用独立主按钮接收键盘焦点。搜索选择器和浮层保留输入法选词按键。分页器优先响应用户点击的目标，跳转控件消失后将焦点交给当前页。

- [#155](https://github.com/hotlif/crab-dev/pull/155) [`2e0955f`](https://github.com/hotlif/crab-dev/commit/2e0955fa4a4b84b98ede2cf43872bd54ad20a2d7) Thanks [@hotlif](https://github.com/hotlif)! - 修复分页器在快速跳转框有焦点时被禁用，失焦事件误触发翻页的问题。现在会保留传入的 `aria-label`，让读屏用户可以区分同一页面内的多个分页器。
- Updated dependencies [[`4758813`](https://github.com/hotlif/crab-dev/commit/4758813e64192c8e9272513343e91674363a03e7), [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b), [`b6d77c2`](https://github.com/hotlif/crab-dev/commit/b6d77c20bf73a8a89ecfdd3c8991078890fef252), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`966b473`](https://github.com/hotlif/crab-dev/commit/966b473ed7662df7e0ac7df79168763682552fdd), [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140), [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5), [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086), [`f868e30`](https://github.com/hotlif/crab-dev/commit/f868e308d7117fd529ba7d9fa554231203a1544d), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-button@4.0.0-experimental.1
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.1
  - @crab-dev/rc-select@4.0.0-experimental.1
  - @crab-dev/rc-line-edit@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Patch Changes

- [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727) Thanks [@hotlif](https://github.com/hotlif)! - 窄容器中的分页箭头保持在同一行，页码可独立滚动。SplitPane 的拖动和键盘操作匹配从右到左的布局。useDragResize 在尺寸边界变化后从可见位置继续拖动，超出范围的受控值也会按上下限显示。
  
  降低状态标签和提示框边框的颜色强度。提示操作在空间不足时移到说明下方，避免长消息挤压操作区。
  
  直接点击日期、时间或选择框上可见的展开图标时保留已有值，避免在点击期间切换为清除操作。对话框的关闭图标使用独立的本地化名称，与底部取消操作区分。
  
  修正自适应柱状图在首次测量、容器缩放及数据变化后可能仍然绘制旧位置的问题，使图形与点击区域对齐。
  
  TablePro 的批量选择和导出按钮在窄容器内自动换行，保留完整的操作范围说明。
- Updated dependencies [[`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`7eed241`](https://github.com/hotlif/crab-dev/commit/7eed2410259247aa0ff28e6f0681497579b7bd03), [`80cd326`](https://github.com/hotlif/crab-dev/commit/80cd3265a345d8b7c98ef2f7cc8a61ba6de5e930), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`ab8e72a`](https://github.com/hotlif/crab-dev/commit/ab8e72a120303bda8c20785e972c5393d6492894), [`a1cb16e`](https://github.com/hotlif/crab-dev/commit/a1cb16e25e0e62596d2e91d36562aceba6c99979), [`0e22a25`](https://github.com/hotlif/crab-dev/commit/0e22a25751c31fab0529916ddd27bd767804eeb9), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d)]:
  - @crab-dev/rc-config-provider@3.0.1
  - @crab-dev/rc-hooks@3.0.1
  - @crab-dev/rc-button@3.0.1
  - @crab-dev/rc-line-edit@3.0.1
  - @crab-dev/rc-select@3.0.1

## 0.1.2

### Patch Changes

- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9)]:
  - @crab-dev/rc-button@1.0.3
  - @crab-dev/rc-select@0.1.3
  - @crab-dev/rc-config-provider@1.0.0
  - @crab-dev/rc-line-edit@0.1.3

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce) Thanks [@hotlif](https://github.com/hotlif)! - 精修三体系控件反馈：浮动标签、分段标记及文字位置连续过渡，分离开关各部件与滑块光晕的空间和颜色反馈，将零散时序集中到组件令牌。保留开关 root.transition 覆盖，减少动画时保留必要的焦点、选中与加载反馈。
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`cb1361d`](https://github.com/hotlif/crab-dev/commit/cb1361d1e5fec7f6f73a10b48883d698aad729bd), [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-config-provider@0.1.1
  - @crab-dev/rc-line-edit@0.1.1
  - @crab-dev/rc-hooks@0.1.1
  - @crab-dev/rc-button@1.0.1
  - @crab-dev/rc-select@0.1.1

## 0.1.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

### Patch Changes

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 将表单、日期与计划选择及导航组件的三体系状态规格、可运行矩阵示例和 Playwright 场景放回所属包，分别覆盖适用尺寸、密度、交互与环境，保留原有公开属性和受控协议。初次截图仍作为待复审候选，不自动建立基准或提升覆盖状态。
  
  日期时间输入通过语义令牌分别采用 MD3 基线与 Apple/shadcn 的紧凑桌面扩展；表盘坐标和时间精度不变。面包屑动作沿用路径文字几何及中性反馈，避免动作尺寸变化撑高路径，并保留原生键盘与粗指针命中能力。纠正只读 Cron 示例文字，使其与“可展开查看、不可编辑”的既有行为一致。
  
  修复面包屑路径间距没有响应 density 的问题，统一引用现有 L2 density.gap。默认 standard 间距会增加，长路径可能更早折行；组件尺寸与导航协议保持兼容。浏览器同时检查计算间距与实际相邻项坐标，不以三档重复截图作为验收通过依据。

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Keep Tag close feedback proportional to the tag while retaining its touch target. Pair opaque hexadecimal custom tag backgrounds with the more readable black or white foreground, preserving explicit caller colors.
  
  Keep Notification close controls and their focus feedback fully opaque with local semantic colors. Preserve a neutral current-page marker when Pagination is disabled without enabling navigation.
- Updated dependencies [[`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-hooks@0.1.0
  - @crab-dev/rc-button@1.0.0
  - @crab-dev/rc-config-provider@0.1.0
  - @crab-dev/rc-line-edit@0.1.0
  - @crab-dev/rc-select@0.1.0

## 0.0.3

### Patch Changes

- Updated dependencies [[`3a32293`](https://github.com/hotlif/crab-dev/commit/3a32293c30ac0e77d5f0a6fa0e2173e9293cd462), [`01b9bde`](https://github.com/hotlif/crab-dev/commit/01b9bde4201bf08eced59f222a53bb3d018460e3)]:
  - @crab-dev/rc-select@0.0.5
  - @crab-dev/rc-config-provider@0.0.2
