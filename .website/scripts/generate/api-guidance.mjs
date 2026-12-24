// Shared protocols and inherited fields often have no local JSDoc. The
// declaration and docgen always take precedence over this reader's guide.
const fields = {
    value: "受控值。收到 onValueChange 后由调用方更新。",
    defaultValue: "非受控模式的初始值，后续变化由组件管理。",
    onValueChange: "值变化时接收新值。受控模式下请同步更新 value。",
    open: "控制是否打开。受控模式下通过 onOpenChange 同步状态。",
    defaultOpen: "非受控模式下首次渲染时是否打开。",
    onOpenChange: "请求打开或关闭时接收下一次的打开状态。",
    checked: "控制是否选中。通过 onCheckedChange 同步选中状态。",
    defaultChecked: "非受控模式下首次渲染时是否选中。",
    onCheckedChange: "选中状态变化时接收新的选中状态。",
    children: "组件内显示的内容。", className: "附加到根元素的 CSS 类名。", style: "根元素的内联样式。",
    ref: "接收挂载后的元素或组件实例，具体类型见签名。",
    disabled: "禁用交互。", size: "设置组件尺寸。", locale: "设置组件使用的语言和地区。",
    "aria-label": "为缺少可见标签的控件提供无障碍名称。", "aria-labelledby": "引用提供无障碍名称的元素 ID。",
    "aria-describedby": "引用提供补充说明的元素 ID。", "aria-invalid": "向辅助技术标记输入值是否无效。",
    "aria-busy": "向辅助技术标记内容是否仍在更新。",
    href: "设置链接地址，提供后按钮以链接形式呈现。", target: "指定打开链接的浏览上下文。",
    hrefLang: "链接目标的语言。", rel: "当前页面与目标资源的关系。", referrerPolicy: "打开链接时使用的来源信息策略。",
    download: "提示浏览器下载链接资源，可指定建议文件名。", ping: "访问链接时发送通知的地址列表。",
    name: "提交表单时使用的字段名。", form: "关联表单的 ID。", formAction: "覆盖所属表单的提交地址。",
    formMethod: "覆盖所属表单的提交方法。", formEncType: "覆盖所属表单的提交编码。",
    formNoValidate: "提交时跳过表单校验。", formTarget: "指定显示表单提交结果的浏览上下文。",
    popoverTarget: "要控制的弹出元素 ID。", popoverTargetAction: "指定对目标弹出元素执行的操作。",
    onClick: "点击时调用，接收点击事件。", onClickCapture: "在捕获阶段处理点击事件。",
    danger: "使用危险操作的强调色。", appearance: "设置组内按钮的默认外观。", icon: "内容前显示的图标。",
    items: "按显示顺序排列的条目。", maxCount: "限制可见条目的数量。", ellipsis: "替代被折叠条目的内容。",
    min: "允许选择的最小值。", max: "允许选择的最大值。", step: "相邻可选值之间的步长。",
    pageSize: "每页显示的条目数。", defaultPageSize: "非受控模式的初始每页条目数。",
    selectedKeys: "当前选中的节点键集合。", defaultSelectedKeys: "初始选中的条目键集合。",
    checkedKeys: "当前勾选的节点键集合。", defaultCheckedKeys: "初始勾选的节点键集合。",
    expandedKeys: "当前展开的节点键集合。", defaultExpandedKeys: "初始展开的节点键集合。",
    defaultOpenKeys: "初始打开的子菜单键集合。", onExitComplete: "退出动画完成后调用。",
    stack: "配置消息堆叠显示。", showProgress: "显示自动关闭的倒计时进度。", remaining: "距离自动关闭的剩余时间。",
    paused: "暂停自动关闭倒计时。", centered: "将标签栏居中排列。", destroyInactiveTabPane: "离开标签页时卸载其内容。",
    tabBarExtraContent: "标签栏中的附加内容。", onTabClose: "请求关闭标签页时接收对应的键。",
    requiredIndicatorRenderer: "自定义必填标记。", onSubmitSuccess: "表单提交成功后调用。",
    onFieldValueChange: "表单字段变化时接收变更信息。",
    width: "渲染区域的宽度。", height: "渲染区域的高度。", x: "横坐标。", y: "纵坐标。",
    zIndex: "控制重叠内容的绘制顺序。", opacity: "设置内容的不透明度。", draggable: "允许拖动。",
    cursor: "指针悬停时使用的光标。", onMouseEnter: "指针移入时调用。", onMouseLeave: "指针移出时调用。",
    onDragStart: "开始拖动时调用。", onDrag: "拖动过程中调用。", onDragEnd: "结束拖动时调用。",
    fontSize: "文字字号。", fontFamily: "绘制文字时使用的字体族。", fill: "绘制内容的填充色。",
    ports: "可用于连线的端口。", edges: "画布上的连线集合。", selectedEdgeId: "当前选中的连线 ID。",
    containerRef: "画布容器的元素引用。", viewport: "当前视口的位置和缩放比例。", defaultViewport: "初始视口位置和缩放比例。",
    revision: "标记画布数据的修订版本。", active: "标记当前交互是否激活。", onConnect: "建立连接时接收连接信息。",
    onRouteChange: "连线路径变化时调用。", onInteractionChange: "连线交互状态变化时调用。", dragThreshold: "开始拖动所需的最小位移。",
    onViewportChange: "视口平移或缩放时接收新视口。", gridBaseSpacing: "基础网格间距。", gridSubdivisions: "每个主网格的细分数量。",
    currentLocation: "导航前的位置。", nextLocation: "本次导航要前往的位置。", historyAction: "触发本次导航的历史记录操作。",
    error: "当前路由捕获的错误。", id: "匹配的路由标识。", pathname: "已匹配的路径。", pathnameBase: "子路由继续匹配时使用的基础路径。",
    params: "从路径解析出的动态参数。", handle: "路由定义附带的自定义数据。", routes: "参与匹配的路由配置。", window: "路由监听和操作历史记录所用的窗口。",
    top: "顶部预留空间。", bottom: "底部预留空间。", left: "左侧预留空间。", right: "右侧预留空间。",
};

const table = {
    filters: "当前列筛选条件。", keyword: "查询关键词。", startIndex: "请求范围的起始行索引。", endIndex: "请求范围的结束行索引。",
    sort: "当前排序条件。", signal: "监听此信号以取消过期请求。", filterBar: "配置筛选栏。",
    expandedGroupIds: "受控的已展开分组 ID。", onExpandedGroupIdsChange: "分组展开或收起时接收新的 ID 集合。",
    renderDefaultFilterEditor: "自定义默认筛选编辑器。", empty: "无数据时展示的内容。", mergeCells: "配置单元格合并规则。",
    onCopy: "复制单元格时调用。", getRowHeight: "根据行数据计算行高。", headerRowHeight: "表头行高。", filterRowHeight: "筛选行高。",
    filterCellClassName: "筛选单元格的附加类名。", resizable: "允许手动调整列宽。", onColumnResize: "调整列宽时接收列和宽度信息。",
    draggableColumns: "允许拖动列调整顺序。", onColumnOrderChange: "列顺序变化时调用。", onGroupColumnOrderChange: "分组列顺序变化时调用。",
    groupBy: "指定用于行分组的字段。", groupRowHeight: "分组标题行高。", defaultExpandedGroupIds: "初始展开的分组 ID。",
    defaultExpandAll: "初始展开所有分组。", renderGroupCell: "自定义分组单元格内容。", sortColumns: "受控的排序列和方向。",
    defaultSortColumns: "初始排序列和方向。", onSortColumnsChange: "排序变化时接收新的排序规则。",
    highlightKeyword: "高亮显示与关键词匹配的内容。", activeMatchIndex: "当前定位到的匹配项索引。", onMatchCountChange: "匹配项总数变化时调用。",
    showSummary: "显示汇总行。", summaryRowHeight: "汇总行高。", selectCells: "当前选中的单元格范围。", onSelectCellsChange: "选区变化时调用。",
    treeData: "启用树形行展示。", getChildRows: "读取指定行的子行。", treeColumn: "显示树形层级和展开按钮的列。",
    expandedRowIds: "当前展开的树节点 ID。", defaultExpandedRowIds: "初始展开的树节点 ID。", defaultTreeExpandAll: "初始展开整棵树。",
    onExpandedRowIdsChange: "树节点展开状态变化时调用。", expandedRowRender: "渲染行下方的展开内容。", isRowExpandable: "判断当前行能否展开详情。",
    expandedRowKeys: "当前展示详情的行键。", defaultExpandedRowKeys: "初始展示详情的行键。", onExpandedRowKeysChange: "详情行展开状态变化时调用。",
    expandedRowHeight: "展开内容区域的行高。", getExpandedRowHeight: "根据行数据计算展开内容的高度。", expandColumnWidth: "展开按钮列的宽度。",
    expandColumnFixed: "展开按钮列的固定位置。", editType: "选择表格编辑模式。", editingRowId: "当前编辑行的 ID。", defaultEditingRowId: "初始编辑行的 ID。",
    onEditingRowIdChange: "编辑行变化时接收新的行 ID。", onRowCommit: "提交行编辑时调用。", onCellsChange: "单元格编辑产生变更时调用。",
    onRedo: "重做编辑时调用。", onRowCancel: "取消行编辑时调用。", cellEditRecords: "单元格编辑记录。", onCellEditRecordsChange: "编辑记录变化时调用。",
    onUndo: "撤销编辑时调用。", sideBar: "配置表格侧栏。", defaultSideBarOpen: "初始是否打开侧栏。", initialState: "首次渲染时应用的表格状态。",
    onStateChange: "表格状态变化时接收更新。", autoRefreshInterval: "自动刷新数据的时间间隔。", exportFileName: "导出数据使用的文件名。",
    showSearchBar: "显示搜索栏。", onError: "处理表格操作中产生的错误。", searchMode: "指定搜索模式。",
    dataSource: "传入 useTableDataSource 的返回值。", pagination: "配置分页。", rowSelection: "配置行选择。",
    count: "数据源的总行数。", rows: "用于展示的行数据。", indexedRows: "按索引读取行数据，适合按需访问大量行。",
};

const specific = {
    ProtocolColumnType: {
        name: "唯一列名，对应 dataRef 中的字段或点路径。分组列也要命名。", title: "表头展示的文字。",
        children: "子列数组，用于多级表头。", width: "初始列宽，单位为像素。", minWidth: "允许的最小列宽，单位为像素。",
        maxWidth: "允许的最大列宽，单位为像素。", align: "表头与单元格的对齐方式，可分别指定。",
        hidden: "初始隐藏此列，不影响服务端返回的数据。", fixed: "固定在左侧或右侧，省略时随内容滚动。",
        filterable: "开启列筛选，传对象可配置输入提示。", filterCellClassName: table.filterCellClassName,
    },
    ColumnEdit: {
        defaultValue: "通过 table.getDefaults() 取得的新行初值，不覆盖已有行。", props: "传给已注册编辑器的标量属性。",
        rules: "按顺序检查当前值，遇到错误显示对应提示。", linkage: "值变化后清空或回填同一行的其他字段。",
    },
    ColumnRule: {
        when: "当前行满足条件时才执行这条规则。", required: "拒绝空值和空白文本，允许数字 0。",
        min: "含边界的数值下限，也可引用同一行字段。", max: "含边界的数值上限，也可引用同一行字段。",
        validator: "发送给 validate 接口的校验器名称。", trigger: "远程校验的触发时机，提交时会重新检查。",
        message: "规则未通过时显示的提示，服务端消息优先。",
    },
    DictionaryOption: {
        value: "存进 dataRef 的选项编码，与行值类型一致。", label: "表格和下拉列表中的显示文本。", disabled: "保留选项展示，禁止选择。",
    },
    Linkage: {
        when: "仅当当前行满足条件时执行。", clear: "先把指定列设为 null。", set: "按目标列名回填常量、其他字段值或字典选项属性。",
    },
    ColumnCompute: {
        op: "四则运算或字符串拼接。", fields: "按运算顺序列出的字段路径。", scale: "数值结果保留的小数位数，范围 0 到 20。",
    },
    TablePermissions: {
        edit: "设为 false 时整行只读。", remove: "设为 false 时阻止数据源删除此行。", select: "设为 false 时禁止勾选此行。",
        fields: "按列名设置字段编辑限制，不能放宽行级权限。",
    },
    TableChange: { rowId: "修改行的稳定主键。", changes: "按列名组织的变更值，包含联动字段，不含计算列。" },
    TableQuery: { page: "从 1 开始的页码。", pageSize: "每页请求的行数。", sort: "服务端排序条件，客户端排序时传空数组。" },
    TableDataResult: { total: "筛选后、分页前的总行数。", rows: "本次请求范围内的完整记录。" },
    TableServices: { validate: "根据校验器名称、行 ID、字段名、值和当前行数据进行异步校验，返回 valid 和可选 message。" },
    TableController: {
        dirty: "当前是否有待保存的行。", saving: "正在执行保存前校验或批量提交。", error: "最近一次表格操作异常，字段校验错误通过 getErrors 读取。",
        getDefaults: "读取列配置中的新行初值。", getValue: "根据行 ID 和列名读取当前值，包含草稿和计算结果。",
        setValue: "修改一项，返回是否接受写入。校验结果需另行读取。", setValues: "一次写入同一行的多个字段，支持整步撤销。",
        getChanges: "获取所有已修改行的主键和变更字段。", getErrors: "按行 ID 读取以列名为键的错误消息。",
        validate: "校验指定行，省略 ID 时校验全部修改行。", save: "校验并批量保存，失败返回 false 并保留草稿。",
        undo: "撤销上一步，返回是否成功。", redo: "重做上一步，返回是否成功。", reset: "放弃未保存修改并清空错误和历史。",
    },
    SelectProps: {
        multiple: "开启多选，值使用字符串数组。单选清空时值为 null。",
        onValueChange: "选项变化时接收新值和操作详情。单选返回字符串或 null，多选返回字符串数组。",
    },
    ButtonProps: { value: "用此按钮提交表单时，与 name 一起提交的值。" },
    FormProps: { form: "连接表单实例，用于读取字段或触发校验。" },
    FlowConnectionsOptions: { routes: "各条连线的路径信息。" },
    TabsProps: { type: "选择标签栏外观。" },
};

// Literal fallback values verified in the corresponding component functions.
// Values supplied by a group, a provider or a controlled prop are not constants.
const defaults = {
    ColumnRule: { trigger: "submit" },
    TableProProps: { sortMode: "client", editType: "cell", animateSort: "true" },
    TableRemoteRows: { blockSize: "100", maxCachedBlocks: "8", maxConcurrentRequests: "2" },
    ButtonProps: { appearance: "outlined" },
    SelectProps: { appearance: "outlined", multiple: "false" },
    SliderProps: { min: "0", max: "100", step: "1", defaultValue: "0", disabled: "false" },
};

export function describeProperty(symbol, prop) {
    if (prop.native) return prop;
    // SVGAttributes provides the legacy SVG font metrics through mapped keys.
    // TypeScript loses their original declarations when resolving Omit.
    if (symbol === "SpinIndicatorProps" && prop.typeText === "Length") return { ...prop, native: true };
    const { name } = prop;
    const hint = specific[symbol]?.[name] ?? (symbol.startsWith("Table") ? table[name] : undefined) ?? fields[name];
    return {
        ...prop,
        description: hint ? prop.description.replace(/^暂无说明。/, hint) : prop.description,
        defaultValue: prop.defaultValue ?? defaults[symbol]?.[name] ?? null,
    };
}
