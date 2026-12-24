# @crab-dev/rc-table

## 4.0.0-experimental.2

### Minor Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`608d714`](https://github.com/hotlif/crab-dev/commit/608d7148bf8ea71a7ba93cd0eec950bcf100f49e) Thanks [@hotlif](https://github.com/hotlif)! - 新增 DataType，子组件可按名称共享编辑器。Table 新增 getDataValueAccessor，供渲染、编辑和导出统一读取列路径。
  
  TablePro 已移除旧的类型加载器接口。请使用上层 DataType 的 types 数组注册 name 和 editor，把原先的表格回调移至 extensions.table。导出回调改为接收 { value, row }。需要编辑的叶子列须设置 editable 为 true，单元格编辑结果通过 onCellEditRecordsChange 写回。静态列数组和异步加载函数均传给 columns。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`507bd79`](https://github.com/hotlif/crab-dev/commit/507bd7992258153540466abb6e2bf3600a2f6cc1) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 支持后端列配置、条件编辑、校验、字典、联动、计算与批量保存。Table 在编辑、键盘导航和跨行粘贴时统一检查列的 canEdit。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`3081e46`](https://github.com/hotlif/crab-dev/commit/3081e466dd6734cfad494de113c16afc39e67acc) Thanks [@hotlif](https://github.com/hotlif)! - 新增手动行排序、虚拟窗口边缘滚动、指定位置插入和可回滚的远程调序。客户端按索引排序，支持增量更新和可选 Worker 模式。已有表格无需改动。更新行时请同时替换变更行对象与数组引用。

### Patch Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - 表格按选区建立行索引，复用未修改的计算行。表单按字段通知已挂载的编辑器。树按需渲染自定义标题，滚动时复用窗口内重叠的节点。公共 API 不变。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 在单元格编辑模式下对只读列使用轻量渲染，让远程首块请求与视口测量并行并简化行选择列。FormPro 按依赖字段更新显示和禁用条件，减少输入时的重复布局计算。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`50d1c52`](https://github.com/hotlif/crab-dev/commit/50d1c52a92d2a88b5abad00da21668ab9ab7bf2a) Thanks [@hotlif](https://github.com/hotlif)! - Fit editors to their cells, preserve row editor spacing and focus newly opened cell editors without reserving an action column.

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09) Thanks [@hotlif](https://github.com/hotlif)! - 虚拟滚动按尺寸分布自动选择固定、连续或分块索引，密集跳转时根据缓存命中、计算和通信耗时自动判断是否使用 Worker 预计算。优化表格、表单与树的虚拟布局和重复数据处理，保留原有调用方式。
- Updated dependencies [[`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09)]:
  - @crab-dev/rc-button@4.0.0-experimental.2
  - @crab-dev/rc-virtual@4.0.0-experimental.2
  - @crab-dev/rc-empty@4.0.0-experimental.2
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.2
  - @crab-dev/rc-checkbox@4.0.0-experimental.2
  - @crab-dev/rc-radio@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Minor Changes

- [#144](https://github.com/hotlif/crab-dev/pull/144) [`418739c`](https://github.com/hotlif/crab-dev/commit/418739c37b4586397d0938ee233c596863187f5f) Thanks [@hotlif](https://github.com/hotlif)! - 表头支持指针及键盘重排，拖列和框选支持边缘滚动。行定位可选平滑滚动。修复非连续分组键冲突，详情、树形与分组展开过渡只处理可见行。

### Patch Changes

- [#149](https://github.com/hotlif/crab-dev/pull/149) [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b) Thanks [@hotlif](https://github.com/hotlif)! - Allow Tree to recover from failed lazy loads, report errors and cancel obsolete requests. Bound column and color caches and redraw the Canvas minimap only after changes.

- [#147](https://github.com/hotlif/crab-dev/pull/147) [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91) Thanks [@hotlif](https://github.com/hotlif)! - 隔离表格、虚拟滚动、树、画布和局部加载遮罩的内部层级，避免固定列、滚动条、树内菜单、文本编辑框及加载指示器在页面滚动时遮挡吸顶导航。

- [#151](https://github.com/hotlif/crab-dev/pull/151) [`401e721`](https://github.com/hotlif/crab-dev/commit/401e7215a23f7638f82632b82643785197f28125) Thanks [@hotlif](https://github.com/hotlif)! - 树取消选择后保留键盘位置，虚拟滚动时同步活动节点引用。表格调宽手柄避开固定列并向辅助技术提供当前宽度。鼠标与键盘交替使用时提示保持可见。日期、时间和 Cron 选择器将展开状态关联到触发按钮，短屏下日期时间操作栏可直接使用，时间面板首开时直接使用紧凑布局，避免焦点随表盘卸载而丢失。

- [#154](https://github.com/hotlif/crab-dev/pull/154) [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086) Thanks [@hotlif](https://github.com/hotlif)! - 提高浅色模式下链接文字在较暗表面和工作区的对比度，同步更新自定义品牌与独立使用组件时的回退色。主按钮和深色模式的配色保持不变。

- [#146](https://github.com/hotlif/crab-dev/pull/146) [`cc76650`](https://github.com/hotlif/crab-dev/commit/cc766509bf4bbae2a84bb6650e97b9de281dba33) Thanks [@hotlif](https://github.com/hotlif)! - 优化表格横向滚动的列缓冲与单元格复用，减少虚拟窗口切换时的重复渲染。

- [#145](https://github.com/hotlif/crab-dev/pull/145) [`1d4065b`](https://github.com/hotlif/crab-dev/commit/1d4065b73871d954da2742b2c71c50d967430508) Thanks [@hotlif](https://github.com/hotlif)! - 修复调整列宽后表头背景与列宽不同步的问题，确保外部更新列宽时可恢复默认值，减淡表头底色和分隔线，提高标题文字对比度。

- [#147](https://github.com/hotlif/crab-dev/pull/147) [`b19c93d`](https://github.com/hotlif/crab-dev/commit/b19c93da05d7d05608aa93d6ecbb6000ac2cf6dc) Thanks [@hotlif](https://github.com/hotlif)! - 优化普通文本单元格渲染、虚拟滚动缓冲区和单列排序。显式列宽的普通表格在拖拽时局部预览宽度，松开后提交布局。
  百万单元格表格在纵向滚动时复用列布局，横向滚动时保留重叠单元格，按需生成只读自定义列的默认内容。拖拽结束时优先使用外部提交的列宽，避免重复更新。
  调整列宽时复用未改变的文本单元格和固定列偏移，跨窗口滚动时复用重叠表头，按可见数据区计算行缓冲。

- [#152](https://github.com/hotlif/crab-dev/pull/152) [`1cfd996`](https://github.com/hotlif/crab-dev/commit/1cfd99663f05c1ccd7982378c78f66b43fea2cee) Thanks [@hotlif](https://github.com/hotlif)! - 修复窄屏下快速使用键盘调整列宽时，聚焦的调宽手柄会被虚拟滚动条遮挡的问题。

- [#146](https://github.com/hotlif/crab-dev/pull/146) [`c63f5ce`](https://github.com/hotlif/crab-dev/commit/c63f5cea76b4277de53c89e766c82e9eefb845fb) Thanks [@hotlif](https://github.com/hotlif)! - 修复横向滚动时固定表头透出相邻列文字及底线断开的问题，避免不同深度的分组标题覆盖子列。

- [#146](https://github.com/hotlif/crab-dev/pull/146) [`07c2b0b`](https://github.com/hotlif/crab-dev/commit/07c2b0b2d3b17d3a263b25e3dfcf7dd6ee7593ce) Thanks [@hotlif](https://github.com/hotlif)! - 修复快速调整列宽时指示线闪烁的问题，为悬停和释放增加渐显、渐隐动效，并支持减少动态效果偏好。

- [#147](https://github.com/hotlif/crab-dev/pull/147) [`6e7cab3`](https://github.com/hotlif/crab-dev/commit/6e7cab3bbdbc7224039bb2d5f9c9954bee8bfdd6) Thanks [@hotlif](https://github.com/hotlif)! - Table 和 Table Pro 的排序图标统一显示在标题右侧。窄列会自动收紧表头内边距，减少标题截断。

- [#146](https://github.com/hotlif/crab-dev/pull/146) [`c529bfe`](https://github.com/hotlif/crab-dev/commit/c529bfed14f68edcfb58cfe506b0aaddfae6c57e) Thanks [@hotlif](https://github.com/hotlif)! - 修复点击排序时行位置直接跳变的问题，恢复表头箭头过渡、可见记录换位和虚拟行进出动效，支持快速连续排序。
- Updated dependencies [[`4758813`](https://github.com/hotlif/crab-dev/commit/4758813e64192c8e9272513343e91674363a03e7), [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b), [`b6d77c2`](https://github.com/hotlif/crab-dev/commit/b6d77c20bf73a8a89ecfdd3c8991078890fef252), [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`966b473`](https://github.com/hotlif/crab-dev/commit/966b473ed7662df7e0ac7df79168763682552fdd), [`4a5364a`](https://github.com/hotlif/crab-dev/commit/4a5364a08cb45b64fd1bef6e384e25f0b68fb4ff), [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140), [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5), [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`cc76650`](https://github.com/hotlif/crab-dev/commit/cc766509bf4bbae2a84bb6650e97b9de281dba33), [`b19c93d`](https://github.com/hotlif/crab-dev/commit/b19c93da05d7d05608aa93d6ecbb6000ac2cf6dc), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-button@4.0.0-experimental.1
  - @crab-dev/rc-hooks@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.1
  - @crab-dev/rc-virtual@4.0.0-experimental.1
  - @crab-dev/rc-empty@4.0.0-experimental.1
  - @crab-dev/rc-checkbox@4.0.0-experimental.1
  - @crab-dev/rc-radio@4.0.0-experimental.1

## 3.0.1

### Major Changes

- [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Minor Changes

- [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935) Thanks [@hotlif](https://github.com/hotlif)! - Table 和 TablePro 默认对大步滚轮输入启用平滑滚动，支持 Shift 横滚和反向中断。传入 `smoothWheel={false}` 可恢复即时滚动。Virtual 新增同名选项，默认关闭。系统开启减少动态效果时自动停用缓动。

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - Table 支持方向键浏览与扩选、批量粘贴与重做、异步行保存和保留校验失败的草稿。TablePro 支持行事件、服务端搜索与汇总、全部匹配记录的选择与导出，以及包含排序和分页的视图快照。新增跨页操作的中英文文案。

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 支持远程数据分块加载、并发去重、有界缓存及原位重试，可直接跳到尚未加载的行。Table 提供等高稀疏行、视口范围通知和按索引定位，滚动时按可见范围渲染。

- [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935) Thanks [@hotlif](https://github.com/hotlif)! - Table 和 TablePro 默认开启排序动效。排序图标和可见行平滑过渡，支持连续排序和系统减少动态效果设置。传入 `animateSort={false}` 可恢复即时排序。

### Patch Changes

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - 减少 Table 和 TablePro 横向滚动补列时的开销。普通单元格减少一层 DOM，固定数组下标的列路径使用缓存的直接读取器，保留的单元格复用已有渲染。Virtual 的横向滚动条滑块使用变换更新位置，减少滚动时的布局工作。
  
  横向溢出的直接渲染窗口使用滚动位置提示，让浏览器提前准备绘制。Table 集中提供树形按钮的本地化标签，减少普通单元格的上下文订阅。
  
  Virtual 在已挂载列覆盖视口时复用列窗口。在纯横向输入需要补列且滚动范围稳定时，先对齐原生滚动位置，再提交新列，减少补列时的同步布局和绘制开销。
  
  普通文本单元格直接渲染单个字符串或数字，不可排序的表头省去隐藏图标。在没有固定右列和行编辑控件的表格中省掉横向尾部占位，减少每次补列时挂载和更新的 DOM 节点。
  
  补列时为窗口内的非固定列各生成一次 React key 和宽度，再由数据行复用。未配置合并单元格时跳过坐标键和合并查询，减少构建单元格时的重复工作。

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - Virtual 新增 `renderWindow`，支持直接设置占位节点尺寸。Table 与 TablePro 使用它减少滚动时的样式计算和同步布局，并在边界将滚轮交还给外层页面。TablePro 会合并快速跨越多个远程数据块时的请求，停稳后加载目标视口。
- Updated dependencies [[`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`80cd326`](https://github.com/hotlif/crab-dev/commit/80cd3265a345d8b7c98ef2f7cc8a61ba6de5e930), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`ab8e72a`](https://github.com/hotlif/crab-dev/commit/ab8e72a120303bda8c20785e972c5393d6492894), [`a1cb16e`](https://github.com/hotlif/crab-dev/commit/a1cb16e25e0e62596d2e91d36562aceba6c99979), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`a4491e9`](https://github.com/hotlif/crab-dev/commit/a4491e94a39060b64c9777bf419f55ed54bc0457)]:
  - @crab-dev/rc-config-provider@3.0.1
  - @crab-dev/rc-hooks@3.0.1
  - @crab-dev/rc-button@3.0.1
  - @crab-dev/rc-empty@3.0.1
  - @crab-dev/rc-checkbox@3.0.1
  - @crab-dev/rc-radio@3.0.1
  - @crab-dev/rc-virtual@3.0.1

## 0.2.1

### Patch Changes

- [#27](https://github.com/hotlif/crab-dev/pull/27) [`53b0373`](https://github.com/hotlif/crab-dev/commit/53b037362836e21745a49a3949491649765c3f11) Thanks [@hotlif](https://github.com/hotlif)! - 修复搜索后刷新数据时，匹配项未变化仍重复滚动定位的问题；保留切换关键词、匹配项以及匹配位置变化时的正常定位。

## 0.2.0

### Minor Changes

- [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9) Thanks [@hotlif](https://github.com/hotlif)! - 校准 macOS Tahoe 桌面工作区的公共视觉尺度：正文采用 13px 系统字体，单行字段改为 28/32/36px，控件统一 8px 轮廓；标题和数据表头降低字重。表格默认保留水平分隔，减少正文纵向网格。调整结构分隔线、字段内阴影、按钮高光和导航/浮层玻璃材质，避免固定斜向高光和厚重的灰色面板。
  
  这些规则通过公共主题与令牌应用到相关组件及组合控件。字段公开尺寸档位的实际高度会变小；使用显式 TokenVars 定制几何的消费方需重新核对自己的布局。粗指针目标、焦点、系统高对比度以及尺寸和密度的独立契约保持有效。
  
  Table 新增 `rowSelection.showColumn`，允许专业列表隐藏内置选择列、保留选中行语义，并通过现有行点击和 Enter 入口更新受控选择。默认仍显示选择列。

- [`f15301a`](https://github.com/hotlif/crab-dev/commit/f15301a7391d7304420f3d7532a4f55b3500ec36) Thanks [@hotlif](https://github.com/hotlif)! - 为 Table 和 TablePro 的 React 19 ref 增加 scrollToRow(rowId, options) 与 focus()。定位按当前视图中的行 ID 查找，支持 nearest/start/center/end 对齐，保留横向滚动、查询、选择和展开状态；Promise 等虚拟滚动提交后返回是否找到目标，被替代或卸载时以 AbortError 拒绝。TablePro 支持刷新完成后立即定位新数据。focus 恢复有效的内部焦点或表格入口，不修改选择或滚动位置。

### Patch Changes

- [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9) Thanks [@hotlif](https://github.com/hotlif)! - 继续修正 macOS Tahoe 26 控件独立设计：移除 Tabs、Segmented、Checkbox、Radio、Card 和可选标签残留的 Material 状态遮罩、光圈与形变；补充桌面选择边缘、上下数字步进器、单选菜单前置勾选与活动行、浮动侧栏和分组玻璃工具栏。工作区账户及标签页菜单应用独立玻璃材质；内联 Alert 保持中性正文，Dialog 和日期时间浮层使用桌面主次操作，PDF 缩略图以边框标记选中。
  
  深色主操作与实色状态使用饱和底色配白字；今天日期、排序序号与站点强调文字使用独立文字颜色角色。各设计边界实际应用自己的字体，避免字段、菜单或 Tabs 继承浏览器默认衬线字体。
  
  macOS TimePicker 默认使用数字输入；需要旧表盘扩展时显式传入 `panelProps={{ defaultMode: 'dial' }}`。已进入编辑的模式、焦点及未完成输入在切换设计体系时保持。
  
  修复 Tabs 默认只保留面板容器、却卸载其内容的问题。工程工作台切换任务后保留未保存的编辑草稿；显式开启 `destroyInactiveTabPane` 时仍销毁内容。
- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9)]:
  - @crab-dev/rc-button@1.0.3
  - @crab-dev/rc-checkbox@0.1.1
  - @crab-dev/rc-radio@0.1.2
  - @crab-dev/rc-config-provider@1.0.0
  - @crab-dev/rc-empty@0.1.1

## 0.1.2

### Patch Changes

- [`9802769`](https://github.com/hotlif/crab-dev/commit/9802769d96fe5cfb8de892dce00471b5e86d796a) Thanks [@hotlif](https://github.com/hotlif)! - MD3 默认采用紧凑桌面几何与上置标签：继承尺寸的按钮为 32/36/40px，单行字段为 32/40/48px，Tab 为 32/36/40px。显式 Button Expressive 五档保持不变；多行内容仍由 rows/autoSize 决定高度，触控目标至少 48px，并在粗指针布局中预留空间以避免相邻操作重叠。
  
  修正三主题字段标签宽度和 MD3 桌面 Switch 留白。公共 props、值与事件语义保持一致；依赖旧浮动标签、轮廓缺口或固定高度的自定义 CSS 需按迁移指南调整。
- Updated dependencies [[`9802769`](https://github.com/hotlif/crab-dev/commit/9802769d96fe5cfb8de892dce00471b5e86d796a)]:
  - @crab-dev/rc-button@1.0.2

## 0.1.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Keep nested tree checkboxes and editors in control of their own keyboard events while retaining arrow navigation from node actions. Let table editors consume their own keys before grid navigation or row activation, preserving native action activation, combobox selection and input-method drafts. Recover grid focus when a cell editor is removed without another focus destination, including iframe tables. Give coarse-pointer table selection columns a 48px minimum hit area, consistent with row expansion controls.
- Updated dependencies [[`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`cb1361d`](https://github.com/hotlif/crab-dev/commit/cb1361d1e5fec7f6f73a10b48883d698aad729bd), [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-config-provider@0.1.1
  - @crab-dev/rc-hooks@0.1.1
  - @crab-dev/rc-button@1.0.1
  - @crab-dev/rc-radio@0.1.1

## 0.1.0

### Minor Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Rebuild the component library around a single package inventory, independent architecture and usage classifications, and three design systems: MD3 Expressive (md3), Apple (apple), and shadcn/ui (shadcn).
  
  This is a breaking pre-1.0 migration: unify controlled/uncontrolled values, selection callbacks, component APIs, sizes, and density contracts; replace legacy theme identifiers and remove old API aliases. Only stored browser appearance preferences are migrated automatically.
  
  Declare required React/ReactDOM ^19.2.0 peers through runtime dependency chains while retaining development dependencies. Correct runtime token dependencies, public/internal exports, strict declaration consumption, and independent offline PnP package verification.
  
  Correct RTL layout and overlay placement, field validation placement, embedded editor composition and focus, native virtual-scroll synchronization, and composed button feedback. Define independent multiline field geometry and preserve all eight configuration axes across controlled previews and PDF Web Components. Built-in error messages follow locale without replacing application-owned error data.
  
  Restore compiled focus and disabled styles by using valid CSS template comments, keep Tree focus indicators inside measured containers and above selected row backgrounds, accommodate localized color-channel labels, preserve physical Table column geometry with RTL content, and accept PDF byte sources from iframe realms without treating them as URLs. Respect reduced motion in the property-driven Canvas animation example and let the pill Tabs example inherit the configured size.
  
  Follow .website/docs/guides/migration.mdx before upgrading. All affected packages remain experimental; minor bumps represent the coordinated pre-1.0 breaking release and do not declare a stable 1.0 contract.

### Patch Changes

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Keep the Table grid focus indicator inside its viewport and above sticky cells without changing virtual geometry. Hide conflicting empty content while TablePro requests load or fail, retaining existing rows during refresh. Make Masonry's default gutter follow density using the same resolved CSS value for visual spacing and measured layout; explicit gutters remain authoritative.

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 为数据、排版与工作区组件提供固定数据的三体系验收示例、尺寸/密度/状态规格和 Playwright 场景。专业表格的列请求及数据请求错误现在以可被辅助技术通告的 alert 呈现，保留已有数据与重试能力。澄清 Prose invert 使用当前主题的 inverse 配对色。
  
  补齐真实可点击行的悬停、专业表格公开编辑器、列错误与完整刷新/失败重试场景。虚拟滚动同时检查后续内容进入视口和渲染范围非空、有界，避免仅首项消失就误判通过。

- [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da) Thanks [@hotlif](https://github.com/hotlif)! - 集中维护设计身份、几何、形状、排版与动效合同，Theme 负责边界映射。数据行的 compact / standard / comfortable 默认高度调整为 28 / 36 / 44px，表头调整为 32 / 36 / 44px。尺寸仍独立于密度；粗指针下自动行高的 48px 下限及显式行高覆盖保留。依赖旧默认几何的界面应显式指定行高或按迁移指南核对布局，因此语义令牌按不兼容变更发布。
  
  输入字段共用无障碍关联逻辑；Table 拆分公共类型、静态样式、扩展行、虚拟占位与测量和焦点恢复，交互所有权按 Document 隔离。保留现有包入口和公共 Props。
  
  修复 Tree 真实编辑示例缺少 CSS 变量回退时焦点环向外溢出的情况，并继续遵循宿主的令牌覆盖。
  
  开发类型检查统一到官方 TypeScript 6.0.2，移除自构建编译器及 Go 准备流程；编辑器使用 Yarn SDK。文档通过官方类型 API 提取继承、泛型与联合类型，展示配置回到各组件的 docs/presentation.json。

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Preserve selected row text in forced colors with a local system foreground/background pair that prevents automatic text backplates. Add required actual-screenshot regressions for ordinary and fixed selected cells in both text directions.
- Updated dependencies [[`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-hooks@0.1.0
  - @crab-dev/rc-button@1.0.0
  - @crab-dev/rc-checkbox@0.1.0
  - @crab-dev/rc-config-provider@0.1.0
  - @crab-dev/rc-empty@0.1.0
  - @crab-dev/rc-radio@0.1.0
  - @crab-dev/rc-virtual@0.2.0

## 0.0.3

### Patch Changes

- [`7b3b40e`](https://github.com/hotlif/crab-dev/commit/7b3b40e6318be339f5ea5e16fe85e9be76477696) Thanks [@hotlif](https://github.com/hotlif)! - Reduce virtual table rendering and lookup work, preserve editing and interaction state across reorders, improve grid semantics, and fix spacer sizing under inherited line heights.
- Updated dependencies [[`3a32293`](https://github.com/hotlif/crab-dev/commit/3a32293c30ac0e77d5f0a6fa0e2173e9293cd462)]:
  - @crab-dev/rc-virtual@0.1.4
  - @crab-dev/rc-checkbox@0.0.4
  - @crab-dev/rc-config-provider@0.0.2
  - @crab-dev/rc-empty@0.0.3
  - @crab-dev/rc-radio@0.0.4
