# @crab-dev/rc-virtual

## 4.0.0-experimental.2

### Patch Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374) Thanks [@hotlif](https://github.com/hotlif)! - 精简按钮、输入框、富文本和明暗主题的样式，保留嵌套主题和富文本退出区域。骨架屏扫光改用位移动画，虚拟列表单轴滚动时省去另一轴的间距写入。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09) Thanks [@hotlif](https://github.com/hotlif)! - 虚拟滚动按尺寸分布自动选择固定、连续或分块索引，密集跳转时根据缓存命中、计算和通信耗时自动判断是否使用 Worker 预计算。优化表格、表单与树的虚拟布局和重复数据处理，保留原有调用方式。

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- [#147](https://github.com/hotlif/crab-dev/pull/147) [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91) Thanks [@hotlif](https://github.com/hotlif)! - 隔离表格、虚拟滚动、树、画布和局部加载遮罩的内部层级，避免固定列、滚动条、树内菜单、文本编辑框及加载指示器在页面滚动时遮挡吸顶导航。

- [#146](https://github.com/hotlif/crab-dev/pull/146) [`cc76650`](https://github.com/hotlif/crab-dev/commit/cc766509bf4bbae2a84bb6650e97b9de281dba33) Thanks [@hotlif](https://github.com/hotlif)! - 优化表格横向滚动的列缓冲与单元格复用，减少虚拟窗口切换时的重复渲染。

- [#147](https://github.com/hotlif/crab-dev/pull/147) [`b19c93d`](https://github.com/hotlif/crab-dev/commit/b19c93da05d7d05608aa93d6ecbb6000ac2cf6dc) Thanks [@hotlif](https://github.com/hotlif)! - 优化普通文本单元格渲染、虚拟滚动缓冲区和单列排序。显式列宽的普通表格在拖拽时局部预览宽度，松开后提交布局。
  百万单元格表格在纵向滚动时复用列布局，横向滚动时保留重叠单元格，按需生成只读自定义列的默认内容。拖拽结束时优先使用外部提交的列宽，避免重复更新。
  调整列宽时复用未改变的文本单元格和固定列偏移，跨窗口滚动时复用重叠表头，按可见数据区计算行缓冲。

## 3.0.1

### Major Changes

- [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Minor Changes

- [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935) Thanks [@hotlif](https://github.com/hotlif)! - Table 和 TablePro 默认对大步滚轮输入启用平滑滚动，支持 Shift 横滚和反向中断。传入 `smoothWheel={false}` 可恢复即时滚动。Virtual 新增同名选项，默认关闭。系统开启减少动态效果时自动停用缓动。

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - Virtual 新增 `renderWindow`，支持直接设置占位节点尺寸。Table 与 TablePro 使用它减少滚动时的样式计算和同步布局，并在边界将滚轮交还给外层页面。TablePro 会合并快速跨越多个远程数据块时的请求，停稳后加载目标视口。

- [#123](https://github.com/hotlif/crab-dev/pull/123) [`a4491e9`](https://github.com/hotlif/crab-dev/commit/a4491e94a39060b64c9777bf419f55ed54bc0457) Thanks [@hotlif](https://github.com/hotlif)! - 等高行和等宽列支持通过 `gap` 设置条目间距，虚拟窗口、滚动条和末项定位都按实际间距计算。
  
  新增 `nativeVerticalScroll` 选项，触屏用户可以在内容区纵向滑动，滚动位置同步到虚拟窗口与自定义滚动条。

### Patch Changes

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - 减少 Table 和 TablePro 横向滚动补列时的开销。普通单元格减少一层 DOM，固定数组下标的列路径使用缓存的直接读取器，保留的单元格复用已有渲染。Virtual 的横向滚动条滑块使用变换更新位置，减少滚动时的布局工作。
  
  横向溢出的直接渲染窗口使用滚动位置提示，让浏览器提前准备绘制。Table 集中提供树形按钮的本地化标签，减少普通单元格的上下文订阅。
  
  Virtual 在已挂载列覆盖视口时复用列窗口。在纯横向输入需要补列且滚动范围稳定时，先对齐原生滚动位置，再提交新列，减少补列时的同步布局和绘制开销。
  
  普通文本单元格直接渲染单个字符串或数字，不可排序的表头省去隐藏图标。在没有固定右列和行编辑控件的表格中省掉横向尾部占位，减少每次补列时挂载和更新的 DOM 节点。
  
  补列时为窗口内的非固定列各生成一次 React key 和宽度，再由数据行复用。未配置合并单元格时跳过坐标键和合并查询，减少构建单元格时的重复工作。

## 0.2.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

## 0.1.4

### Patch Changes

- [`3a32293`](https://github.com/hotlif/crab-dev/commit/3a32293c30ac0e77d5f0a6fa0e2173e9293cd462) Thanks [@hotlif](https://github.com/hotlif)! - Use cached axis metrics, binary-search range lookup, configurable overscan, and animation-frame coalescing to reduce virtual scrolling work.
