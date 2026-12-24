# @crab-dev/rc-table-pro

## 4.0.0-experimental.2

### Major Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`608d714`](https://github.com/hotlif/crab-dev/commit/608d7148bf8ea71a7ba93cd0eec950bcf100f49e) Thanks [@hotlif](https://github.com/hotlif)! - 新增 DataType，子组件可按名称共享编辑器。Table 新增 getDataValueAccessor，供渲染、编辑和导出统一读取列路径。
  
  TablePro 已移除旧的类型加载器接口。请使用上层 DataType 的 types 数组注册 name 和 editor，把原先的表格回调移至 extensions.table。导出回调改为接收 { value, row }。需要编辑的叶子列须设置 editable 为 true，单元格编辑结果通过 onCellEditRecordsChange 写回。静态列数组和异步加载函数均传给 columns。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`507bd79`](https://github.com/hotlif/crab-dev/commit/507bd7992258153540466abb6e2bf3600a2f6cc1) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 统一使用 columns 接受静态数组或异步函数，移除 fetchColumns、request、fetchData 和 remoteRows 属性。dataSource 必须由 useTableDataSource 创建，分块配置改传给 Hook 的 blocks。新增 useTableDataSource，支持本地数组、可取消查询和业务接口对象。按主键合并增量数据，自动批量通知，并在组件卸载时释放订阅。

### Minor Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`507bd79`](https://github.com/hotlif/crab-dev/commit/507bd7992258153540466abb6e2bf3600a2f6cc1) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 支持后端列配置、条件编辑、校验、字典、联动、计算与批量保存。Table 在编辑、键盘导航和跨行粘贴时统一检查列的 canEdit。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`3081e46`](https://github.com/hotlif/crab-dev/commit/3081e466dd6734cfad494de113c16afc39e67acc) Thanks [@hotlif](https://github.com/hotlif)! - 新增手动行排序、虚拟窗口边缘滚动、指定位置插入和可回滚的远程调序。客户端按索引排序，支持增量更新和可选 Worker 模式。已有表格无需改动。更新行时请同时替换变更行对象与数组引用。

### Patch Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - 表格按选区建立行索引，复用未修改的计算行。表单按字段通知已挂载的编辑器。树按需渲染自定义标题，滚动时复用窗口内重叠的节点。公共 API 不变。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 在单元格编辑模式下对只读列使用轻量渲染，让远程首块请求与视口测量并行并简化行选择列。FormPro 按依赖字段更新显示和禁用条件，减少输入时的重复布局计算。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`507bd79`](https://github.com/hotlif/crab-dev/commit/507bd7992258153540466abb6e2bf3600a2f6cc1) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 定时刷新保留当前数据和交互，不显示加载遮罩，已有请求时跳过本轮。首次加载和手动刷新仍显示加载提示。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09) Thanks [@hotlif](https://github.com/hotlif)! - 虚拟滚动按尺寸分布自动选择固定、连续或分块索引，密集跳转时根据缓存命中、计算和通信耗时自动判断是否使用 Worker 预计算。优化表格、表单与树的虚拟布局和重复数据处理，保留原有调用方式。
- Updated dependencies [[`0433946`](https://github.com/hotlif/crab-dev/commit/0433946022d428df1dfce98881f51036d227a506), [`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e), [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e), [`60fe7b7`](https://github.com/hotlif/crab-dev/commit/60fe7b73cf4ea487d0525d0248ecb1cba3a43158), [`608d714`](https://github.com/hotlif/crab-dev/commit/608d7148bf8ea71a7ba93cd0eec950bcf100f49e), [`507bd79`](https://github.com/hotlif/crab-dev/commit/507bd7992258153540466abb6e2bf3600a2f6cc1), [`50d1c52`](https://github.com/hotlif/crab-dev/commit/50d1c52a92d2a88b5abad00da21668ab9ab7bf2a), [`3081e46`](https://github.com/hotlif/crab-dev/commit/3081e466dd6734cfad494de113c16afc39e67acc), [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09)]:
  - @crab-dev/rc-tree@4.0.0-experimental.2
  - @crab-dev/rc-button@4.0.0-experimental.2
  - @crab-dev/rc-line-edit@4.0.0-experimental.2
  - @crab-dev/rc-table@4.0.0-experimental.2
  - @crab-dev/rc-select@4.0.0-experimental.2
  - @crab-dev/rc-date-picker@4.0.0-experimental.2
  - @crab-dev/rc-data-type@4.0.0-experimental.2
  - @crab-dev/rc-dropdown-container@4.0.0-experimental.2
  - @crab-dev/rc-pagination@4.0.0-experimental.2
  - @crab-dev/rc-config-provider@4.0.0-experimental.2
  - @crab-dev/rc-checkbox@4.0.0-experimental.2
  - @crab-dev/rc-spin@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- [#130](https://github.com/hotlif/crab-dev/pull/130) [`f54501e`](https://github.com/hotlif/crab-dev/commit/f54501efa03f6bcef976cfb9517bb6575fc6541a) Thanks [@hotlif](https://github.com/hotlif)! - 修复桌面端触控最小尺寸覆盖控件规格的问题。ColorPicker 触发器按三档字段高度显示，AvatarGroup 可点击的剩余人数按钮跟随头像尺寸，TablePro 搜索、刷新及重试按钮恢复按钮自身规格。粗指针设备仍保留至少 48px 的操作区域。
- Updated dependencies [[`4758813`](https://github.com/hotlif/crab-dev/commit/4758813e64192c8e9272513343e91674363a03e7), [`a0a8ba7`](https://github.com/hotlif/crab-dev/commit/a0a8ba73c07c47dd74c6752ea168836dd737bf6b), [`b6d77c2`](https://github.com/hotlif/crab-dev/commit/b6d77c20bf73a8a89ecfdd3c8991078890fef252), [`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`9cbc0fc`](https://github.com/hotlif/crab-dev/commit/9cbc0fc4eae75086a9dc78a80c167340e3264140), [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5), [`401e721`](https://github.com/hotlif/crab-dev/commit/401e7215a23f7638f82632b82643785197f28125), [`031ca24`](https://github.com/hotlif/crab-dev/commit/031ca247b7e12b80210260d7564dfb90b9ae1086), [`2e0955f`](https://github.com/hotlif/crab-dev/commit/2e0955fa4a4b84b98ede2cf43872bd54ad20a2d7), [`f868e30`](https://github.com/hotlif/crab-dev/commit/f868e308d7117fd529ba7d9fa554231203a1544d), [`bb5788a`](https://github.com/hotlif/crab-dev/commit/bb5788a06c515109898eb9f6d677253083dc16a9), [`1da5673`](https://github.com/hotlif/crab-dev/commit/1da56730bbf466dc8778c0f302afe2b69974e064), [`1acb9ef`](https://github.com/hotlif/crab-dev/commit/1acb9ef303bad73140f655b2e9f917da2f939d54), [`88c4c0a`](https://github.com/hotlif/crab-dev/commit/88c4c0a28e580d1590e4a4f460c2e64932d342f7), [`cc76650`](https://github.com/hotlif/crab-dev/commit/cc766509bf4bbae2a84bb6650e97b9de281dba33), [`1d4065b`](https://github.com/hotlif/crab-dev/commit/1d4065b73871d954da2742b2c71c50d967430508), [`b19c93d`](https://github.com/hotlif/crab-dev/commit/b19c93da05d7d05608aa93d6ecbb6000ac2cf6dc), [`418739c`](https://github.com/hotlif/crab-dev/commit/418739c37b4586397d0938ee233c596863187f5f), [`1cfd996`](https://github.com/hotlif/crab-dev/commit/1cfd99663f05c1ccd7982378c78f66b43fea2cee), [`c63f5ce`](https://github.com/hotlif/crab-dev/commit/c63f5cea76b4277de53c89e766c82e9eefb845fb), [`07c2b0b`](https://github.com/hotlif/crab-dev/commit/07c2b0b2d3b17d3a263b25e3dfcf7dd6ee7593ce), [`6e7cab3`](https://github.com/hotlif/crab-dev/commit/6e7cab3bbdbc7224039bb2d5f9c9954bee8bfdd6), [`c529bfe`](https://github.com/hotlif/crab-dev/commit/c529bfed14f68edcfb58cfe506b0aaddfae6c57e), [`cf1cce5`](https://github.com/hotlif/crab-dev/commit/cf1cce5c453eaf8744ad26b0eb16c9c4ab62a26f), [`606ddb7`](https://github.com/hotlif/crab-dev/commit/606ddb79413e192be3d0359e463f7c6fd76be76b), [`fae498b`](https://github.com/hotlif/crab-dev/commit/fae498b81b496542d71a0816b242a9eb5b63f545), [`2e0955f`](https://github.com/hotlif/crab-dev/commit/2e0955fa4a4b84b98ede2cf43872bd54ad20a2d7), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-button@4.0.0-experimental.1
  - @crab-dev/rc-tree@4.0.0-experimental.1
  - @crab-dev/rc-table@4.0.0-experimental.1
  - @crab-dev/rc-config-provider@4.0.0-experimental.1
  - @crab-dev/rc-spin@4.0.0-experimental.1
  - @crab-dev/rc-auto-sizer@4.0.0-experimental.1
  - @crab-dev/rc-pagination@4.0.0-experimental.1
  - @crab-dev/rc-date-picker@4.0.0-experimental.1
  - @crab-dev/rc-dropdown-container@4.0.0-experimental.1
  - @crab-dev/rc-checkbox@4.0.0-experimental.1
  - @crab-dev/rc-line-edit@4.0.0-experimental.1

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

- [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727) Thanks [@hotlif](https://github.com/hotlif)! - 窄容器中的分页箭头保持在同一行，页码可独立滚动。SplitPane 的拖动和键盘操作匹配从右到左的布局。useDragResize 在尺寸边界变化后从可见位置继续拖动，超出范围的受控值也会按上下限显示。
  
  降低状态标签和提示框边框的颜色强度。提示操作在空间不足时移到说明下方，避免长消息挤压操作区。
  
  直接点击日期、时间或选择框上可见的展开图标时保留已有值，避免在点击期间切换为清除操作。对话框的关闭图标使用独立的本地化名称，与底部取消操作区分。
  
  修正自适应柱状图在首次测量、容器缩放及数据变化后可能仍然绘制旧位置的问题，使图形与点击区域对齐。
  
  TablePro 的批量选择和导出按钮在窄容器内自动换行，保留完整的操作范围说明。

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - 减少 Table 和 TablePro 横向滚动补列时的开销。普通单元格减少一层 DOM，固定数组下标的列路径使用缓存的直接读取器，保留的单元格复用已有渲染。Virtual 的横向滚动条滑块使用变换更新位置，减少滚动时的布局工作。
  
  横向溢出的直接渲染窗口使用滚动位置提示，让浏览器提前准备绘制。Table 集中提供树形按钮的本地化标签，减少普通单元格的上下文订阅。
  
  Virtual 在已挂载列覆盖视口时复用列窗口。在纯横向输入需要补列且滚动范围稳定时，先对齐原生滚动位置，再提交新列，减少补列时的同步布局和绘制开销。
  
  普通文本单元格直接渲染单个字符串或数字，不可排序的表头省去隐藏图标。在没有固定右列和行编辑控件的表格中省掉横向尾部占位，减少每次补列时挂载和更新的 DOM 节点。
  
  补列时为窗口内的非固定列各生成一次 React key 和宽度，再由数据行复用。未配置合并单元格时跳过坐标键和合并查询，减少构建单元格时的重复工作。

- [#84](https://github.com/hotlif/crab-dev/pull/84) [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d) Thanks [@hotlif](https://github.com/hotlif)! - Virtual 新增 `renderWindow`，支持直接设置占位节点尺寸。Table 与 TablePro 使用它减少滚动时的样式计算和同步布局，并在边界将滚轮交还给外层页面。TablePro 会合并快速跨越多个远程数据块时的请求，停稳后加载目标视口。
- Updated dependencies [[`9dfdd2b`](https://github.com/hotlif/crab-dev/commit/9dfdd2b3555447c595d27e1fb3c82227365e0d74), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`7eed241`](https://github.com/hotlif/crab-dev/commit/7eed2410259247aa0ff28e6f0681497579b7bd03), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`80cd326`](https://github.com/hotlif/crab-dev/commit/80cd3265a345d8b7c98ef2f7cc8a61ba6de5e930), [`b9a5ae2`](https://github.com/hotlif/crab-dev/commit/b9a5ae27b3cdc513804e9b0ff95bb6d0360d858a), [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`849245c`](https://github.com/hotlif/crab-dev/commit/849245cfb9754d7970df086090e1c9e6eca3b727), [`dbb3abc`](https://github.com/hotlif/crab-dev/commit/dbb3abc3a7c95d3291fe044b733402ba8ca83a00), [`ab8e72a`](https://github.com/hotlif/crab-dev/commit/ab8e72a120303bda8c20785e972c5393d6492894), [`a1cb16e`](https://github.com/hotlif/crab-dev/commit/a1cb16e25e0e62596d2e91d36562aceba6c99979), [`0e22a25`](https://github.com/hotlif/crab-dev/commit/0e22a25751c31fab0529916ddd27bd767804eeb9), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`8118986`](https://github.com/hotlif/crab-dev/commit/8118986387352e66b7b1703c0a4ddece69b2a4a6), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935)]:
  - @crab-dev/rc-config-provider@3.0.1
  - @crab-dev/rc-spin@3.0.1
  - @crab-dev/rc-button@3.0.1
  - @crab-dev/rc-auto-sizer@3.0.1
  - @crab-dev/rc-checkbox@3.0.1
  - @crab-dev/rc-line-edit@3.0.1
  - @crab-dev/rc-pagination@3.0.1
  - @crab-dev/rc-dropdown-container@3.0.1
  - @crab-dev/rc-date-picker@3.0.1
  - @crab-dev/rc-table@3.0.1
  - @crab-dev/rc-tree@3.0.1

## 0.3.0

### Minor Changes

- [`f15301a`](https://github.com/hotlif/crab-dev/commit/f15301a7391d7304420f3d7532a4f55b3500ec36) Thanks [@hotlif](https://github.com/hotlif)! - 新增 React 19 ref 接口 TableProHandle.refresh()，由组件重新请求当前分页、筛选和排序下的数据，保留已有数据与表格实例。Promise 支持等待刷新及页码越界后的回退请求；加载失败时拒绝并报告 onError，被后续请求替代或卸载时以 AbortError 拒绝。内置刷新、自动刷新与数据重试共用请求链路，不新增 refreshKey 属性。

- [`f15301a`](https://github.com/hotlif/crab-dev/commit/f15301a7391d7304420f3d7532a4f55b3500ec36) Thanks [@hotlif](https://github.com/hotlif)! - 为 Table 和 TablePro 的 React 19 ref 增加 scrollToRow(rowId, options) 与 focus()。定位按当前视图中的行 ID 查找，支持 nearest/start/center/end 对齐，保留横向滚动、查询、选择和展开状态；Promise 等虚拟滚动提交后返回是否找到目标，被替代或卸载时以 AbortError 拒绝。TablePro 支持刷新完成后立即定位新数据。focus 恢复有效的内部焦点或表格入口，不修改选择或滚动位置。

### Patch Changes

- [`f15301a`](https://github.com/hotlif/crab-dev/commit/f15301a7391d7304420f3d7532a4f55b3500ec36) Thanks [@hotlif](https://github.com/hotlif)! - 修复 TablePro 侧边工具栏统一使用大尺寸圆形按钮的问题，按 MD3、macOS 和 shadcn 的按钮尺寸、形状与语义选中颜色呈现，并保留触屏命中区域和 RTL 分隔边界。
  
  进一步收紧桌面侧栏：工具按钮采用 24–28px 视觉尺寸和 2px 间距，压缩面板首尾操作区，触屏仍保留 48px 命中空间。
- Updated dependencies [[`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`72dc727`](https://github.com/hotlif/crab-dev/commit/72dc7270f90eefe393ccf20af0bcbdc3485dc4a9), [`f15301a`](https://github.com/hotlif/crab-dev/commit/f15301a7391d7304420f3d7532a4f55b3500ec36)]:
  - @crab-dev/rc-button@1.0.3
  - @crab-dev/rc-table@0.2.0
  - @crab-dev/rc-checkbox@0.1.1
  - @crab-dev/rc-date-picker@0.1.2
  - @crab-dev/rc-config-provider@1.0.0
  - @crab-dev/rc-dropdown-container@0.1.2
  - @crab-dev/rc-line-edit@0.1.3
  - @crab-dev/rc-pagination@0.1.2
  - @crab-dev/rc-spin@0.1.2
  - @crab-dev/rc-tree@0.2.2

## 0.2.1

### Patch Changes

- [#22](https://github.com/hotlif/crab-dev/pull/22) [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96) Thanks [@hotlif](https://github.com/hotlif)! - Render the search bar when pagination is enabled, including top, bottom and both placements. Preserve search state and input identity across design, color mode and locale changes.
- Updated dependencies [[`ab93160`](https://github.com/hotlif/crab-dev/commit/ab93160f53925f875c66bfabf871766e9e919af3), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96), [`20064d5`](https://github.com/hotlif/crab-dev/commit/20064d52b3442bda7eef16ca9045d9746cb28fce), [`8f0ac0d`](https://github.com/hotlif/crab-dev/commit/8f0ac0dada263e35783626524c69509c64e39d96)]:
  - @crab-dev/rc-dropdown-container@0.1.1
  - @crab-dev/rc-config-provider@0.1.1
  - @crab-dev/rc-line-edit@0.1.1
  - @crab-dev/rc-button@1.0.1
  - @crab-dev/rc-pagination@0.1.1
  - @crab-dev/rc-spin@0.1.1
  - @crab-dev/rc-tree@0.2.1
  - @crab-dev/rc-table@0.1.1

## 0.2.0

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

- [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903) Thanks [@hotlif](https://github.com/hotlif)! - Contain table paint layers so fixed-column shadows, focus outlines and virtual scrollbars stay beneath an open narrow-container sidebar.
- Updated dependencies [[`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`d11001f`](https://github.com/hotlif/crab-dev/commit/d11001fa35d4af4f53d0571c074de4b3e9806903), [`ec1f759`](https://github.com/hotlif/crab-dev/commit/ec1f759d51a83a456b4eb7f608f2e4908d4d46da)]:
  - @crab-dev/rc-dropdown-container@0.1.0
  - @crab-dev/rc-auto-sizer@0.1.0
  - @crab-dev/rc-button@1.0.0
  - @crab-dev/rc-checkbox@0.1.0
  - @crab-dev/rc-config-provider@0.1.0
  - @crab-dev/rc-date-picker@0.1.0
  - @crab-dev/rc-line-edit@0.1.0
  - @crab-dev/rc-pagination@0.1.0
  - @crab-dev/rc-spin@0.1.0
  - @crab-dev/rc-table@0.1.0
  - @crab-dev/rc-tree@0.2.0

## 0.1.3

### Patch Changes

- Updated dependencies [[`35d5f5a`](https://github.com/hotlif/crab-dev/commit/35d5f5ab65b8e038d34e1c889de56e1aecad53d0), [`7b3b40e`](https://github.com/hotlif/crab-dev/commit/7b3b40e6318be339f5ea5e16fe85e9be76477696)]:
  - @crab-dev/rc-button@0.0.3
  - @crab-dev/rc-table@0.0.3
  - @crab-dev/rc-date-picker@0.0.4
  - @crab-dev/rc-line-edit@0.0.5
  - @crab-dev/rc-spin@0.0.4
  - @crab-dev/rc-pagination@0.0.3
  - @crab-dev/rc-checkbox@0.0.4
  - @crab-dev/rc-config-provider@0.0.2
  - @crab-dev/rc-tree@0.1.4
