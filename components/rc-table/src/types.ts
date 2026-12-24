import { type DOMEvent, type Key, type Child } from "@crab-dev/aot-dom";

export type Align = "left" | "right" | "center";

export interface TableScrollToRowOptions {
    /** 可选平滑定位，默认立即定位。 */
    behavior?: 'instant' | 'smooth';
    /** 纵向对齐方式；nearest 仅滚动使目标行可见所需的距离。默认 nearest。 */
    align?: 'nearest' | 'start' | 'center' | 'end';
}

/** 表格视图操作，不改变查询、选择或展开状态。 */
export interface TableHandle {
    /**
     * 定位当前可展示的数据行；不存在或被折叠隐藏时返回 false。
     * 等待虚拟滚动提交后返回 true，不保证浏览器已绘制；不改变横向滚动或焦点。
     * 连续定位以最后一次为准，被替代或卸载时以 AbortError 拒绝。
     */
    scrollToRow: (rowId: Key, options?: TableScrollToRowOptions) => Promise<boolean>;
    /** 按从 0 开始的视图行索引定位，索引行模式下也可定位到尚未加载的行。 */
    scrollToRowIndex: (rowIndex: number, options?: TableScrollToRowOptions) => Promise<boolean>;
    /** 恢复表格内最后一个有效焦点，否则聚焦表格入口；不修改选择或滚动位置。 */
    focus: () => void;
}

export type SortDirection = "asc" | "desc";

export interface SortColumn {
    columnName: string;
    direction: SortDirection;
}

/** Controlled table state excludes the initial values and default expansion strategy. */
export type TableStateProps = (
    | { sortColumns?: SortColumn[]; defaultSortColumns?: never }
    | { sortColumns?: undefined; defaultSortColumns?: SortColumn[] }
) & (
    | { expandedGroupIds?: Set<Key>; defaultExpandedGroupIds?: never; defaultExpandAll?: never }
    | { expandedGroupIds?: undefined; defaultExpandedGroupIds?: Set<Key>; defaultExpandAll?: boolean }
) & (
    | { editingRowId?: Key | null; defaultEditingRowId?: never }
    | { editingRowId?: undefined; defaultEditingRowId?: Key | null }
) & (
    | { expandedRowIds?: Set<Key>; defaultExpandedRowIds?: never; defaultTreeExpandAll?: never }
    | { expandedRowIds?: undefined; defaultExpandedRowIds?: Set<Key>; defaultTreeExpandAll?: boolean }
) & (
    | { expandedRowKeys?: Set<Key>; defaultExpandedRowKeys?: never }
    | { expandedRowKeys?: undefined; defaultExpandedRowKeys?: Set<Key> }
);

/** 行的变更状态：new 新增、modified 已修改、deleted 已删除，undefined 表示未变更 */
export type RowState = "new" | "modified" | "deleted";

export interface Row {
    id: Key,
    /**
     * 原始业务数据，可保存任意值。访问字段前应先收窄类型，或由具体行类型覆盖：
     * `interface EmployeeRow extends Row { dataRef: { name: string; salary: number } }`。
     * 列定义使用 `ColumnType<EmployeeRow>`，使 render、sorter 等回调保留业务类型。
     */
    dataRef: unknown,
    height?: number,
    state?: RowState
}

/** 虚拟视口需要的行范围，包含预渲染行。索引从 0 开始，endIndex 为开区间。 */
export interface TableRowRange {
    startIndex: number;
    endIndex: number;
}

/** 等高平面行的稀疏快照，键为行在完整结果中的索引。 */
export interface TableIndexedRows<T extends Row> {
    count: number;
    rows: ReadonlyMap<number, T>;
    /** 行高（px），缺省时跟随表格密度。 */
    rowHeight?: number;
    /** 在虚拟视口提交后通知，适用于外部按需补全行数据。 */
    onRangeChange?: (range: TableRowRange) => void;
    /** 缺少该坐标的数据时渲染占位内容。 */
    renderPlaceholder?: (rowIndex: number, range: TableRowRange) => Child;
}

interface RenderParam<T extends Row> {
	row: T
	rowIndex: number,
	columnIndex: number,
	column: ColumnType<T>
	originalElement: Child
	/** 当前高亮关键字，与 Table highlightKeyword 保持同步；originalElement 已自动处理高亮 */
	keyword?: string
	/** 当前单元格内第几个（0-based）匹配为活动匹配（橙色）；undefined 表示无活动匹配。自定义 render 若重新调用 highlightText，需将此值作为第三参数传入 */
	activeOccurrenceInCell?: number
}


interface EditorParam<T extends Row, V = unknown> extends RenderParam<T> {
    /** 当前编辑器值；首次进入编辑时为 null，需消费方自行回退到 row 中的原值 */
    editorValue: V | null
    onEditorValueChange: (value: V) => void
    /**
     * 通知表格退出编辑态。
     * 注意：表格不会自动写回 row.dataRef —— 最终值的落盘必须由消费方在调用 onCommit 之前完成
     * （如 setState / 接口提交）。本回调仅用于"关闭编辑器"。
     * 可传入显式终值（如 select onChange 场景，避免 状态 异步更新导致 editorValue 读取陈旧值）。
     */
    onCommit?: (value?: V) => void
    /** 行级提交返回的当前字段错误以及保存中的只读状态。 */
    error?: string
    saving?: boolean
    /** 通知表格放弃编辑并退出，缓存的 editorValue 会被清空 */
    onCancel?: () => void
}

export interface FilterEditorParam<T extends Row> {
	column: ColumnType<T>
	columnIndex: number
	value: string
	onValueChange: (value: string) => void
}

/**
 * 底部汇总 / 合计行单元格渲染参数。
 */
export interface SummaryCellParam<T extends Row> {
	/** 当前列定义 */
	column: ColumnType<T>
	/** 当前列下标（叶子列） */
	columnIndex: number
	/** 表格全量数据行，可据此计算合计、平均等聚合值 */
	rows: T[]
}

/**
 * 单元格选区状态：由表格父级聚合“当前选中集合 + 锚点”后下发到每个 BodyCell，
 * 用于决定该单元格是否填充淡蓝背景、以及在哪一边绘制选区描边。
 */
export interface CellSelectionState {
	selected: boolean
	isAnchor: boolean
	edgeTop: boolean
	edgeBottom: boolean
	edgeLeft: boolean
	edgeRight: boolean
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ColumnChildrenType<T extends Row> extends Omit<ColumnType<T>, "fixed">{

}

export interface ColumnType<T extends Row> {
    /** 控制单元格、整行编辑、键盘导航和粘贴的写入资格。 */
    canEdit?: (row: T) => boolean

	/**
	 * 列的物理对齐方式（RTL 中 left/right 仍指左/右，默认 left）。数组第一项用于表头，第二项用于内容和汇总。
	 */
	align?: Align | Align[]

	/**
	 * 列数据在数据项中对应的路径，支持通过数组查询嵌套路径
	 */
	name: string

	/**
	 * 列头显示文字
	 */
	title: string

	/**
	 * 隐藏列
	 */
	hidden?: boolean

	/**
	 * 列宽度
	 */
	width?: number

	/**
	 * 固定到视口的物理左侧或右侧；不随文本方向交换，列索引和滚动偏移保持物理坐标。
	 */
	fixed?: "left" | "right"

	/**
	 * 表格头部分组
	 */
	children?: ColumnChildrenType<T>[]

	/**
	 * 自定义渲染单元格数据
	 */
	render?: (param: RenderParam<T>) => Child

    /** 将剪贴板文本转换为业务值；抛出 Error 会拒绝整批粘贴。 */
    parsePaste?: (text: string, row: T) => unknown
    /** 返回错误文本会拒绝整批粘贴。 */
    validatePaste?: (value: unknown, row: T) => string | undefined

    /**
     * 自定义单元格编辑器
     */
    editRender?: (param: EditorParam<T>) => Child

	/**
	 * 是否开启当前列过滤输入（仅叶子列生效）
	 */
	filterable?: boolean

	/**
	 * 当前列过滤单元格 className
	 */
	filterCellClassName?: string

	/**
	 * 自定义当前列过滤编辑器
	 */
	filterEditor?: (param: FilterEditorParam<T>) => Child

	/**
	 * 是否允许该列的单元格被选中（默认 true）
	 */
	selectable?: boolean

	/**
	 * 是否允许拖拽调整该列宽度。
	 * - 未设置时由 Table 的 resizable prop 统一控制
	 * - 设为 true 可在全局关闭时单独开启；设为 false 可在全局开启时单独关闭
	 */
	resizable?: boolean

	/**
	 * 是否允许该列排序（仅叶子列生效）
	 */
	sortable?: boolean

	/**
	 * 自定义排序函数；未设置时按列 name 对应的 dataRef 字段做默认比较
	 */
	sorter?: (a: T, b: T) => number

    /**
     * 自定义该列用于关键字高亮匹配的文本。
     * 当单元格显示内容与原始数据不同（如枚举值转换）时，通过此函数返回实际展示的文本，
     * 使 highlightKeyword 匹配计数正确。
     */
    getSearchText?: (row: T) => string

    /**
     * 自定义该列底部汇总 / 合计单元格内容（需 Table showSummary 开启）。
     * 未设置时该列汇总单元格为空。
     */
    summaryRender?: (param: SummaryCellParam<T>) => Child
}

/**
 * 分组行的展示数据：由表格内部根据 `groupBy` + `rows` 自动构造，
 * 不会出现在用户传入的 `rows` 中。`renderGroupCell` 可拿到此结构以自定义渲染。
 */
export interface GroupRowMeta<T extends Row> {
    /** 该分组的稳定 id（包含层级路径，保证全局唯一），可用于受控 expandedGroupIds */
    groupId: Key
    /** 层级，从 0 开始 */
    level: number
    /** 该分组对应的列 name（即 groupBy 中的项） */
    columnName: string
    /** 该分组解析得到的列值（取自第一条命中行经 JSONPath 求值后的结果） */
    value: unknown
    /** 该分组直接 / 间接包含的叶子数据行数量 */
    count: number
    /** 是否当前展开 */
    expanded: boolean
    /** 直接归属此分组的叶子数据行（仅在最末级分组中包含完整列表） */
    leafRows: T[]
}

/**
 * 渲染分组行 banner 时的参数。
 */
export interface GroupCellRenderParam<T extends Row> {
    group: GroupRowMeta<T>
	/** 该 groupBy 列对应的列定义（若 groupBy 名称未命中任何列则为 undefined） */
	column?: ColumnType<T>
	/** 当前正在渲染的列 */
	currentColumn: ColumnType<T>
	/** 当前正在渲染的列下标（叶子列） */
	columnIndex: number
	/** 当前列是否就是本层分组列 */
	isGroupColumn: boolean
    /** 切换该分组的展开状态 */
    onToggle: () => void
    /** 缩进像素（基于 level） */
    indent: number
	/** 当前列的默认节点（分组列默认是 banner，其它列默认是 null） */
    originalElement: Child
}

/**
 * 单次单元格编辑的操作记录，在消费方调用 onCommit 时由表格自动生成并追加到历史列表。
 */
export interface CellEditRecord {
    rowId: Key;
    columnName: string;
    columnIndex: number;
    /** 编辑前的值（进入编辑模式时 JSONPath 查到的原始值） */
    oldValue: unknown;
    /** 编辑后的值（editorValue，即消费方在编辑器中最后设置的值） */
    newValue: unknown;
    timestamp: number;
    /** 同一次粘贴共享批次标识；撤销和重做以整批为单位。 */
    batchId?: string;
}

/** 保存时返回行级或按列名索引的字段错误，保留同一行草稿。 */
export interface RowEditErrors {
    message?: string;
    fieldErrors?: Readonly<Record<string, string>>;
}

export type RowCommitHandler = (rowId: Key, changes: Record<string, unknown>) => void | RowEditErrors | Promise<void | RowEditErrors>;
export type CellsChangeHandler = (records: readonly CellEditRecord[], details: { reason: 'paste' | 'undo' | 'redo' }) => void;

/** 树形行的层级与展开元数据。 */
export interface TreeRowMeta {
    /** 层级，从 0 开始（根节点为 0） */
    level: number
    /** 是否有子行（false 时为叶子节点，不显示展开按钮） */
    hasChildren: boolean
    /** 当前是否已展开 */
    isExpanded: boolean
}

/**
 * 行选中配置：支持多选（checkbox）和单选（radio）两种模式。
 */
export interface RowSelectionChangeDetails<T extends Row> {
    rows: T[];
    reason: 'row' | 'all' | 'clear';
    /** 触发选择变化的真实事件；程序调用时省略。 */
    event?: DOMEvent<HTMLInputElement, Event> | DOMEvent<HTMLDivElement, MouseEvent>;
}

interface RowSelectionBase<T extends Row> {
    /** 选择类型：checkbox 多选 / radio 单选 */
    type: 'checkbox' | 'radio'
    /** 选中状态变化回调 */
    onSelectedRowIdsChange?: (ids: Set<Key>, details: RowSelectionChangeDetails<T>) => void
    /** 判断某行是否禁用选择 */
    getDisabled?: (row: T) => boolean
    /** 选择列宽度（默认 40）*/
    columnWidth?: number
    /** 是否显示内置选择列（默认 true）。false 时保留选中行语义，由调用方通过 onRowClick 等入口管理受控选择。 */
    showColumn?: boolean
    /** 是否固定选择列到左侧（默认 true） */
    fixed?: boolean
}

export type RowSelection<T extends Row> = RowSelectionBase<T> & (
    | { selectedRowIds?: Set<Key>; defaultSelectedRowIds?: never }
    | { selectedRowIds?: undefined; defaultSelectedRowIds?: Set<Key> }
);

export interface MergeCell {
	/**
	 * 单元格所在行
	 */
	rowIndex: number,

	/**
	 * 单元格所在列
	 */
	columnIndex: number

	/**
	 * 跨几行
	 */
	rowSpan: number

	/**
	 * 跨几列
	 */
	colSpan: number
}
