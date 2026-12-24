import type { BlockSource, DataQuery, DataState } from './hooks/useTableDataSource/types.js';
import type {} from '@crab-dev/rc-data-type';
import type { Child, Key } from '@crab-dev/aot-dom';
import type { ColumnType, Row, SortColumn, TableHandle } from "@crab-dev/rc-table";
import type { PaginationChangeDetails, PaginationChangeHandler, PaginationShowTotal, PaginationSize } from "@crab-dev/rc-pagination";

export type FieldValue = string | number | boolean | null;
export type FieldRef = { field: string };
export type Condition =
    | { all: Condition[] } | { any: Condition[] } | { not: Condition }
    | (FieldRef & ({ eq: FieldValue } | { ne: FieldValue } | { gt: number } | { gte: number }
        | { lt: number } | { lte: number } | { in: FieldValue[] } | { notIn: FieldValue[] } | { empty: boolean }));

export interface ColumnRule {
    when?: Condition;
    required?: boolean;
    min?: number | FieldRef;
    max?: number | FieldRef;
    validator?: string;
    trigger?: 'change' | 'blur' | 'submit';
    message?: string;
}
export interface DictionaryOption {
    value: string | number;
    label: string;
    disabled?: boolean;
    [name: string]: unknown;
}
export type Dictionary = DictionaryOption[] | string | { name: string; params?: Record<string, FieldValue | FieldRef> };
export interface Linkage {
    when?: Condition;
    clear?: string[];
    set?: Record<string, FieldValue | FieldRef | { option: string }>;
}
export interface ColumnEdit {
    /** 当前行的草稿满足条件才允许写入。 */
    when?: Condition;
    defaultValue?: FieldValue;
    props?: Record<string, FieldValue>;
    rules?: ColumnRule[];
    linkage?: Linkage[];
}
export interface ColumnCompute {
    op: 'add' | 'subtract' | 'multiply' | 'divide' | 'concat';
    fields: string[];
    scale?: number;
}
export interface TablePermissions {
    /** 设为 false 禁止移动本行。服务端保存时仍需核验权限。 */
    move?: boolean;
    edit?: boolean;
    remove?: boolean;
    select?: boolean;
    fields?: Record<string, { edit?: boolean }>;
}
export interface TableRecord extends Row {
    permissions?: TablePermissions;
}
export interface TableChange {
    rowId: Key;
    changes: Record<string, unknown>;
}
export interface TableServices {
    /** 以参数为键共享选项。返回的数据需覆盖已有值的回显。 */
    dict?(request: { name: string; params: Record<string, unknown> }, signal: AbortSignal): Promise<DictionaryOption[]>;
    validate?(request: { validator: string; rowId: Key; field: string; value: unknown; dataRef: unknown }, signal: AbortSignal): Promise<{ valid: boolean; message?: string }>;
    /** 批量保存整组修改，拒绝时保留草稿。 */
    save?(changes: TableChange[], signal: AbortSignal): Promise<void>;
}

export interface ProtocolColumnType {
    /** 传 true 开启编辑，对象可配置条件、默认值、编辑器属性、校验与联动。 */
    edit?: boolean | ColumnEdit;
    /** 静态选项、字典名称或带字段参数的字典描述。 */
    dict?: Dictionary;
    /** 按字段依赖计算的只读列。 */
    compute?: ColumnCompute;
    /** 未下发服务端汇总时按已加载行聚合。 */
    summary?: 'sum' | 'avg' | 'min' | 'max' | 'count';
    minWidth?: number;
    maxWidth?: number;
    align?: ColumnType<Row>["align"];
    name: ColumnType<Row>["name"];
    title: ColumnType<Row>["title"];
    hidden?: ColumnType<Row>["hidden"];
    width?: ColumnType<Row>["width"];
    fixed?: ColumnType<Row>["fixed"];
    filterable?: boolean | { placeholder?: string };
    children?: ProtocolColumnType[];
    /** 关联上层 DataType 中注册的 name。未注册的列按原值只读展示。 */
    dataType?: string;
    /** 仅显式开启编辑的叶子列使用注册的编辑器。 */
    editable?: boolean;
    /** 当前列的编辑器属性，按键覆盖类型默认值。 */
    props?: Record<string, unknown>;
    filterCellClassName?: ColumnType<Row>["filterCellClassName"];
    /** 是否允许排序（仅叶子列生效） */
    sortable?: ColumnType<Row>["sortable"];
    /** 是否允许拖拽调整列宽 */
    resizable?: ColumnType<Row>["resizable"];
    /** 是否允许该列单元格被选中 */
    selectable?: ColumnType<Row>["selectable"];
}

type CellContext<T extends Row> = Parameters<NonNullable<ColumnType<T>['render']>>[0];

export interface TableDataType<T extends Row = Row> {
    /** 本类型用于表格编辑时的默认属性。 */
    props?: Record<string, unknown>;
    /** Switch 等布尔控件使用 checked / onCheckedChange。 */
    binding?: 'value' | 'checked';
    /** 展示单元格。value 是从行数据按列路径读取的原值。 */
    render?: (context: CellContext<T> & { value: unknown }) => Child;
    /** 需要自行控制提交或取消时覆盖默认绑定。 */
    editRender?: ColumnType<T>['editRender'];
    /** 渲染表头及侧栏的筛选输入，使用字符串值。 */
    filterEditor?: ColumnType<T>['filterEditor'];
    /** 将剪贴板文本转换为可编辑列的值。 */
    parsePaste?: ColumnType<T>['parsePaste'];
    /** 校验转换后的粘贴值。 */
    validatePaste?: ColumnType<T>['validatePaste'];
    /** 根据行数据生成关键字搜索文本。 */
    getSearchText?: ColumnType<T>['getSearchText'];
    /** 渲染当前列的合计内容。 */
    summaryRender?: ColumnType<T>['summaryRender'];
    /** 从原始值和当前行生成 CSV 文本，转义由 TablePro 处理。 */
    exportValue?: (context: { value: unknown; row: T }) => string;
}

declare module '@crab-dev/rc-data-type' {
    interface DataTypeExtensions<_T> {
        table?: TableDataType<_T & Row>;
    }
}

export interface ResultScope {
    filters: Readonly<Record<string, string>>;
    keyword?: string;
}
export type ResultSelection =
    | { mode: 'ids'; ids: Set<Key> }
    | { mode: 'all'; scope: ResultScope; excludedIds: Set<Key> };
export interface ResultSelectionConfig<T extends Row> {
    value: ResultSelection;
    onValueChange: (selection: ResultSelection) => void;
    getDisabled?: (row: T) => boolean;
}

export interface TableQuery extends ResultScope {
    page: number;
    pageSize: number;
    sort: readonly SortColumn[];
    signal: AbortSignal;
}

/** 按当前查询结果中的绝对位置取一段连续行，endIndex 为开区间。 */
export interface TableBlockQuery extends ResultScope {
    startIndex: number;
    endIndex: number;
    sort: readonly SortColumn[];
    signal: AbortSignal;
}

export interface TableDataResult<T extends Row> {
    rows: T[];
    total: number;
    /** 服务端的全部匹配结果汇总，按叶子列 name 映射到最终展示值。 */
    summary?: Readonly<Record<string, string | number | null>>;
}
/** TablePro 的命令式数据与视图操作；请求与查询状态仍由组件管理。 */
export interface TableProHandle extends TableHandle {
    /**
     * 保留当前查询并重新加载数据。分页模式刷新当前页，分块模式刷新当前视口并淘汰旧缓存。
     * 页码越界时回退并等待有效页加载完成；失败时拒绝并触发 onError。
     * 被后续请求替代或卸载时以 AbortError 拒绝，不触发 onError。
     * 完成表示数据状态已更新，不保证浏览器已完成绘制。
     */
    refresh: () => Promise<void>;
}
export type TableDataRequest<T extends Row> = (query: TableQuery) => Promise<TableDataResult<T>>;
export type TableBlockRequest<T extends Row> = (query: TableBlockQuery) => Promise<TableDataResult<T>>;

export interface TableRemoteRows<T extends Row> {
    /** 返回请求范围内的连续行、完整匹配总数，以及可选服务端汇总。 */
    request: TableBlockRequest<T>;
    /** 每块行数。默认 100。 */
    blockSize?: number;
    /** 保留的块数。默认 8，至少保留视口当前所需的块。 */
    maxCachedBlocks?: number;
    /** 同一查询允许的并发请求数。默认 2。 */
    maxConcurrentRequests?: number;
    /** 切换数据集时更改此值，开始新的查询并回到首行。 */
    cacheKey?: string | number;
    /** 全部行的固定高度（px）。缺省时跟随表格密度。 */
    rowHeight?: number;
}

export type TableDataSource<T extends Row> = DataState<T> & {
    query?: DataQuery<TableQuery>['query'] | DataQuery<void>['query'];
};
export type TablePagedDataSource<T extends Row> = {
    dataSource: TableDataSource<T>;
    searchMode?: 'loaded' | 'server';
    pagination?: PaginationConfig | false;
    sortMode?: 'client' | 'server' | 'worker';
};
export type TableRemoteDataSource<T extends Row> = {
    dataSource: BlockSource<T>;
    pagination?: false;
    sortMode?: 'server';
    searchMode?: 'server';
};

/** 可序列化的表格状态快照，用于持久化和恢复 */
export interface ProtocolTableState {
    /** v2 记录完整列布局，允许恢复明确取消的固定列。缺省版本继续按旧版局部覆盖读取。 */
    version?: 2;
    page?: number;
    pageSize?: number;
    sortColumns?: SortColumn[];
    keyword?: string;
    /** 各列属性（key = String(col.name)） */
    columnProps: Record<string, {
        hidden?: boolean;
        width?: number;
        fixed?: "left" | "right";
        sortable?: boolean;
    }>;
    /** 列顺序（深度优先遍历的所有列 name，包含列组） */
    columnOrder?: (string | number)[];
    /** 过滤器条件 */
    filters?: Record<string, string>;
}

export interface PaginationConfig {
    /** 初始每页条数（非受控）@default 10 */
    defaultPageSize?: number;
    /** 每页条数选项 @default [10, 20, 50, 100] */
    pageSizeOptions?: number[];
    /** 是否显示每页条数切换 @default false */
    showSizeChanger?: boolean;
    /** 是否显示快速跳转 @default false */
    showQuickJumper?: boolean;
    /** 是否显示总条数 @default false */
    showTotal?: boolean | PaginationShowTotal;
    /** 尺寸 @default "medium" */
    size?: PaginationSize;
    /** 分页栏位置 @default "bottom" */
    position?: "top" | "bottom" | "both";
    /** 页码变更回调 */
    onValueChange?: PaginationChangeHandler;
    /** 每页条数变化；页码使用同次变更解析后的值。 */
    onPageSizeChange?: (pageSize: number, details: { page: number; event?: PaginationChangeDetails['event'] }) => void;
}
