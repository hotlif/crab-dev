// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Array<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type CellEditRecord = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;
type ConfigDensity = DocsTypePlaceholder;
type ConfigSize = DocsTypePlaceholder;
type DataTypeLoader<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Error = DocsTypePlaceholder;
type FilterEditorParam<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type GroupCellRenderParam<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Key = DocsTypePlaceholder;
type MergeCell = DocsTypePlaceholder;
type Omit<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type PaginationConfig = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type ProtocolColumnType = DocsTypePlaceholder;
type ProtocolTableState = DocsTypePlaceholder;
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type ResultSelectionConfig<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type RowEventHandler<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type RowSelection<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Set<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type SortColumn = DocsTypePlaceholder;
type T = DocsTypePlaceholder;
type TableDataRequest<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type TableDataResult<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type TableProHandle = DocsTypePlaceholder;
type TableProps<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type TableQuery = DocsTypePlaceholder;
type TableRemoteRows<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface TableProProps {
    /**
     * 刷新当前查询、定位可展示行或恢复表格焦点。
     */
    "ref"?: RefTarget<TableProHandle>;

    /**
     * 设置组件尺寸。
     */
    "size"?: ConfigSize;

    /**
     * 数据与导航密度，独立于控件尺寸。
     */
    "density"?: ConfigDensity;

    /**
     * 表格的大步滚轮输入默认平滑滚动，设为 false 可关闭。
     */
    "smoothWheel"?: boolean;

    /**
     * 配置筛选栏。
     */
    "filterBar"?: boolean;

    /**
     * 按列类型提供按需加载函数。
     */
    "typeLoaders"?: DataTypeLoader<T>[];

    /**
     * 按需获取列定义。
     */
    "fetchColumns": () => Promise<ProtocolColumnType[]>;

    /**
     * 受控的已展开分组 ID。 与 defaultExpandedGroupIds、defaultExpandAll 互斥，不能同时提供。
     */
    "expandedGroupIds"?: Set<Key>;

    /**
     * 分组展开或收起时接收新的 ID 集合。
     */
    "onExpandedGroupIdsChange"?: (ids: Set<Key>) => void;

    /**
     * 自定义默认筛选编辑器。
     */
    "renderDefaultFilterEditor"?: ((param: FilterEditorParam<T>) => Child);

    /**
     * 无数据时展示的内容。
     */
    "empty"?: Child;

    /**
     * 配置单元格合并规则。 与 remoteRows、request、fetchData 互斥，不能同时提供。
     */
    "mergeCells"?: (MergeCell[]) & (never);

    /**
     * 复制单元格时调用。
     */
    "onCopy"?: (cells: Array<{ rowId: Key; rowIndex: number; columnIndex: number; columnName: string; value: unknown; }>) => void;

    /**
     * 根据行数据计算行高。 与 remoteRows、request、fetchData 互斥，不能同时提供。
     */
    "getRowHeight"?: (((row: T, rowIndex: number) => number | undefined)) & (never);

    /**
     * 表头行高。
     */
    "headerRowHeight"?: number;

    /**
     * 筛选行高。
     */
    "filterRowHeight"?: number;

    /**
     * 筛选单元格的附加类名。
     */
    "filterCellClassName"?: string;

    /**
     * 允许手动调整列宽。
     */
    "resizable"?: boolean;

    /**
     * 调整列宽时接收列和宽度信息。
     */
    "onColumnResize"?: (columnName: string, width: number) => void;

    /**
     * 允许拖动列调整顺序。
     */
    "draggableColumns"?: boolean;

    /**
     * 列顺序变化时调用。
     */
    "onColumnOrderChange"?: (orderedColumnNames: string[]) => void;

    /**
     * 分组列顺序变化时调用。
     */
    "onGroupColumnOrderChange"?: (groupName: string, orderedChildNames: string[]) => void;

    /**
     * 指定用于行分组的字段。 与 remoteRows、request、fetchData 互斥，不能同时提供。
     */
    "groupBy"?: (string[]) & (never);

    /**
     * 分组标题行高。
     */
    "groupRowHeight"?: number;

    /**
     * 初始展开的分组 ID。 与 expandedGroupIds 互斥，不能同时提供。
     */
    "defaultExpandedGroupIds"?: Set<Key>;

    /**
     * 初始展开所有分组。 与 expandedGroupIds 互斥，不能同时提供。
     */
    "defaultExpandAll"?: boolean;

    /**
     * 自定义分组单元格内容。
     */
    "renderGroupCell"?: ((param: GroupCellRenderParam<T>) => Child);

    /**
     * 排序图标和可见行默认启用排序动效，设为 false 可关闭。
     */
    "animateSort"?: boolean;

    /**
     * 受控的排序列和方向。 与 defaultSortColumns 互斥，不能同时提供。
     */
    "sortColumns"?: SortColumn[];

    /**
     * server 仅维护排序状态，排序结果由 request 返回。默认 client。
     * @default ’client’
     */
    "sortMode"?: ('client' | 'server') & ('client' | 'server' | 'client' | 'server');

    /**
     * 初始排序列和方向。 与 sortColumns 互斥，不能同时提供。
     */
    "defaultSortColumns"?: SortColumn[];

    /**
     * 排序变化时接收新的排序规则。
     */
    "onSortColumnsChange"?: (columns: SortColumn[]) => void;

    /**
     * 由服务端导出当前筛选的所有行。
     */
    "onExportAll"?: (query: Omit<TableQuery, 'page' | 'pageSize'>) => void | Promise<void>;

    /**
     * 高亮显示与关键词匹配的内容。
     */
    "highlightKeyword"?: string;

    /**
     * 当前定位到的匹配项索引。
     */
    "activeMatchIndex"?: number;

    /**
     * 匹配项总数变化时调用。
     */
    "onMatchCountChange"?: (count: number) => void;

    /**
     * 显示汇总行。
     */
    "showSummary"?: boolean;

    /**
     * 汇总行高。
     */
    "summaryRowHeight"?: number;

    /**
     * 当前选中的单元格范围。
     */
    "selectCells"?: Key[];

    /**
     * 选区变化时调用。
     */
    "onSelectCellsChange"?: (selectCells: Key[]) => void;

    /**
     * 启用树形行展示。 与 request、fetchData 互斥，不能同时提供。
     */
    "treeData"?: (boolean) & (false);

    /**
     * 读取指定行的子行。
     */
    "getChildRows"?: ((row: T) => T[] | null | undefined);

    /**
     * 显示树形层级和展开按钮的列。
     */
    "treeColumn"?: string;

    /**
     * 当前展开的树节点 ID。 与 defaultExpandedRowIds、defaultTreeExpandAll 互斥，不能同时提供。
     */
    "expandedRowIds"?: Set<Key>;

    /**
     * 初始展开的树节点 ID。 与 expandedRowIds 互斥，不能同时提供。
     */
    "defaultExpandedRowIds"?: Set<Key>;

    /**
     * 初始展开整棵树。 与 expandedRowIds 互斥，不能同时提供。
     */
    "defaultTreeExpandAll"?: boolean;

    /**
     * 树节点展开状态变化时调用。
     */
    "onExpandedRowIdsChange"?: (ids: Set<Key>) => void;

    /**
     * 渲染行下方的展开内容。 与 remoteRows、request、fetchData 互斥，不能同时提供。
     */
    "expandedRowRender"?: (((row: T) => Child)) & (never);

    /**
     * 判断当前行能否展开详情。
     */
    "isRowExpandable"?: ((row: T) => boolean);

    /**
     * 当前展示详情的行键。 与 defaultExpandedRowKeys 互斥，不能同时提供。
     */
    "expandedRowKeys"?: Set<Key>;

    /**
     * 初始展示详情的行键。 与 expandedRowKeys 互斥，不能同时提供。
     */
    "defaultExpandedRowKeys"?: Set<Key>;

    /**
     * 详情行展开状态变化时调用。
     */
    "onExpandedRowKeysChange"?: (keys: Set<Key>) => void;

    /**
     * 展开内容区域的行高。
     */
    "expandedRowHeight"?: number;

    /**
     * 根据行数据计算展开内容的高度。
     */
    "getExpandedRowHeight"?: ((row: T) => number | undefined);

    /**
     * 展开按钮列的宽度。
     */
    "expandColumnWidth"?: number;

    /**
     * 展开按钮列的固定位置。
     */
    "expandColumnFixed"?: boolean;

    /**
     * 选择表格编辑模式。 与 remoteRows、request、fetchData 互斥，不能同时提供。
     */
    "editType"?: ("cell" | "row") & (never);

    /**
     * 当前编辑行的 ID。 与 defaultEditingRowId 互斥，不能同时提供。
     */
    "editingRowId"?: Key | null;

    /**
     * 初始编辑行的 ID。 与 editingRowId 互斥，不能同时提供。
     */
    "defaultEditingRowId"?: Key | null;

    /**
     * 编辑行变化时接收新的行 ID。
     */
    "onEditingRowIdChange"?: (id: Key | null) => void;

    /**
     * 提交行编辑时调用。
     */
    "onRowCommit"?: TableProps<T>['onRowCommit'];

    /**
     * 点击数据行或键盘激活时回调。
     */
    "onRowClick"?: RowEventHandler<T>;

    /**
     * 双击数据行时回调，保留行内编辑器与控件的事件优先级。
     */
    "onRowDoubleClick"?: RowEventHandler<T>;

    /**
     * 单元格编辑产生变更时调用。 与 remoteRows、request、fetchData 互斥，不能同时提供。
     */
    "onCellsChange"?: (TableProps<T>['onCellsChange']) & (never);

    /**
     * 重做编辑时调用。
     */
    "onRedo"?: TableProps<T>['onRedo'];

    /**
     * 取消行编辑时调用。
     */
    "onRowCancel"?: (rowId: Key) => void;

    /**
     * 单元格编辑记录。
     */
    "cellEditRecords"?: CellEditRecord[];

    /**
     * 编辑记录变化时调用。
     */
    "onCellEditRecordsChange"?: (records: CellEditRecord[]) => void;

    /**
     * 撤销编辑时调用。
     */
    "onUndo"?: (record: CellEditRecord) => void;

    /**
     * 配置表格侧栏。
     */
    "sideBar"?: boolean;

    /**
     * 初始是否打开侧栏。
     */
    "defaultSideBarOpen"?: boolean;

    /**
     * 首次渲染时应用的表格状态。
     */
    "initialState"?: ProtocolTableState;

    /**
     * 表格状态变化时接收更新。
     */
    "onStateChange"?: (state: ProtocolTableState) => void;

    /**
     * 自动刷新数据的时间间隔。
     */
    "autoRefreshInterval"?: number;

    /**
     * 导出数据使用的文件名。 与 remoteRows、request、fetchData 互斥，不能同时提供。
     */
    "exportFileName"?: (string) & (never);

    /**
     * 显示搜索栏。
     */
    "showSearchBar"?: boolean;

    /**
     * 处理表格操作中产生的错误。
     */
    "onError"?: (error: Error, source: "columns" | "data") => void;

    /**
     * 是否在最左侧显示行序号列（默认 true）
     * @default true
     */
    "showRowNumber"?: boolean;

    /**
     * 配置远程行数据加载。 与 request、fetchData 互斥，不能同时提供。
     */
    "remoteRows"?: TableRemoteRows<T>;

    /**
     * 指定搜索模式。
     */
    "searchMode"?: 'loaded' | 'server' | 'loaded' | 'server';

    /**
     * 提供数据请求函数。 与 fetchData、remoteRows 互斥，不能同时提供。
     */
    "request"?: TableDataRequest<T>;

    /**
     * 根据查询条件加载表格数据。 与 request、remoteRows 互斥，不能同时提供。
     */
    "fetchData"?: ((filters: Record<string, string>) => Promise<T[]>) | ((page: number, pageSize: number, filters: Record<string, string>) => Promise<TableDataResult<T>>);

    /**
     * 配置分页。
     */
    "pagination"?: PaginationConfig | false | false | PaginationConfig | false;

    /**
     * 配置行选择。 与 resultSelection 互斥，不能同时提供。
     */
    "rowSelection"?: RowSelection<T>;

    /**
     * 按查询条件和排除项跨页选择全部符合条件的记录。 与 rowSelection 互斥，不能同时提供。
     */
    "resultSelection"?: ResultSelectionConfig<T>;
}
