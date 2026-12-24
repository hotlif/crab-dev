import { type ConfigSize, type ConfigDensity } from '@crab-dev/rc-config-provider';

import { type HTMLAttributes, type Key, type Child, type RefTarget } from "@crab-dev/aot-dom";

import { type TableCellProps } from "./bodyCell.js";

import type { CellsChangeHandler, RowCommitHandler, CellEditRecord, ColumnType, FilterEditorParam, GroupCellRenderParam, MergeCell, Row, RowSelection, SortColumn, TableStateProps, TableHandle, TableIndexedRows } from "./types.js";

import type { RowPosition } from './rowOrder.js';
import type { RowEventHandler } from "./hooks/useRowEvents.js";

interface TableBaseProps<T extends Row> extends Omit<HTMLAttributes<HTMLDivElement>, "onCopy"> {
    /** 定位当前可展示行或恢复表格焦点。 */
    ref?: RefTarget<TableHandle>;
    /** 表格内置控件尺寸；不改变数据行几何。省略时继承 ConfigProvider。 */
    size?: ConfigSize;
    /** 数据行与表头密度；显式行高回调和 row.height 优先。 */
    density?: ConfigDensity;
    /** 大步滚轮输入默认平滑滚动，设为 false 可关闭。 */
    smoothWheel?: boolean;
    /** 表格宽度，单位为 px */
    width: number;
    /** 编辑模式 */
    editType?: TableCellProps<T>["editType"];
    /** 表格高度，单位为 px */
    height: number;
    /** 按显示顺序排列的列定义 */
    columns: ColumnType<T>[];
    /** 合并单元格的信息 */
    mergeCells?: MergeCell[];
    /** 已选单元格的键列表 */
    selectCells?: Key[];
    /** 选中的单元格变化时触发 */
    onSelectCellsChange?: (selectCells: Key[]) => void;
    /** 自定义行高（优先级高于 row.height） */
    getRowHeight?: (row: T, rowIndex: number) => number | undefined;
    /** 表格头部的高度 */
    headerRowHeight?: number;
    /** 是否展示过滤栏 */
    filterBar?: boolean;
    /** 过滤栏高度 */
    filterRowHeight?: number;
    /** 过滤栏单元格的样式类名 */
    filterCellClassName?: string;
    /** 外部受控过滤条件（key 为列 name） */
    filters?: Record<string, string>;
    /** 自定义默认过滤编辑器（列级 filterEditor 优先级更高） */
    renderDefaultFilterEditor?: (param: FilterEditorParam<T>) => Child;
    /** 过滤条件变化回调 */
    onFilterChange?: (filters: Record<string, string>) => void;

    groupBy?: string[];
    groupRowHeight?: number;
    expandedGroupIds?: Set<Key>;
    defaultExpandedGroupIds?: Set<Key>;
    defaultExpandAll?: boolean;
    onExpandedGroupIdsChange?: (expandedGroupIds: Set<Key>) => void;
    renderGroupCell?: (param: GroupCellRenderParam<T>) => Child;
    /** 受控编辑操作记录 */
    cellEditRecords?: CellEditRecord[];
    onCellEditRecordsChange?: (records: CellEditRecord[]) => void;
    /** 将整批变更写回业务数据；提供后启用表格粘贴。 */
    onCellsChange?: CellsChangeHandler;
    onRedo?: (record: CellEditRecord) => void;
    onUndo?: (record: CellEditRecord) => void;

    /** 受控当前编辑行 ID */
    editingRowId?: Key | null;
    /** 非受控初始编辑行 ID */
    defaultEditingRowId?: Key | null;
    /** 编辑行 ID 变化回调 */
    onEditingRowIdChange?: (id: Key | null) => void;
    /** 确认整行编辑：changes 为各列 name → 编辑后值的映射 */
    onRowCommit?: RowCommitHandler | ((rowId: Key, changes: Record<string, unknown>) => void);
    /** 取消整行编辑 */
    onRowCancel?: (rowId: Key) => void;
    /** 高亮关键字 */
    highlightKeyword?: string;
    activeMatchIndex?: number;
    onMatchCountChange?: (count: number) => void;
    /** 是否允许拖拽调整列宽（默认 false；可通过 ColumnType.resizable 逐列覆盖） */
    resizable?: boolean;
    onColumnResize?: (columnName: string, width: number) => void;
    /** 是否允许拖拽列头改变列顺序（默认 false；非固定的顶层列及分组内子列均生效） */
    draggableColumns?: boolean;
    /** 顶层列顺序变化回调，参数为非固定顶层列的新 name 顺序 */
    onColumnOrderChange?: (orderedColumnNames: string[]) => void;
    /** 分组内子列顺序变化回调，groupName 为父分组列名，orderedChildNames 为新子列顺序 */
    onGroupColumnOrderChange?: (groupName: string, orderedChildNames: string[]) => void;
    /** 按下 Ctrl/Cmd+C 时触发；携带当前选区内所有单元格的数据 */
    onCopy?: (cells: Array<{ rowId: Key; rowIndex: number; columnIndex: number; columnName: string; value: unknown }>) => void;

    /** 排序图标和可见行默认启用排序动效，设为 false 可关闭。 */
    animateSort?: boolean;
    /** 受控排序列配置 */
    sortColumns?: SortColumn[];
    /** 允许从行号拖动整行，仅在没有字段排序的平铺列表生效。 */
    manualSort?: boolean;
    /** 受控列表按目标行锚点更新顺序。 */
    onRowMove?: (row: T, position: RowPosition) => void;
    /** 限制可移动的行。 */
    canMoveRow?: (row: T) => boolean;
    /** 非受控初始排序 */
    defaultSortColumns?: SortColumn[];
    /** 排序变化回调 */
    onSortColumnsChange?: (columns: SortColumn[]) => void;

    rowSelection?: RowSelection<T>;

    /** 启用树形数据模式 */
    treeData?: boolean;
    /** 获取每行的子行；返回空数组或 null/undefined 表示叶子节点 */
    getChildRows?: (row: T) => T[] | undefined | null;
    /** 显示缩进和展开/收起按钮的列名；默认使用第一个非 fixed="right" 的叶子列 */
    treeColumn?: string;
    /** 受控展开行 id 集合 */
    expandedRowIds?: Set<Key>;
    /** 非受控初始展开行 id 集合 */
    defaultExpandedRowIds?: Set<Key>;
    /** 是否默认全部展开（默认 false） */
    defaultTreeExpandAll?: boolean;
    /** 展开状态变化回调 */
    onExpandedRowIdsChange?: (ids: Set<Key>) => void;

    /** 是否显示底部固定汇总行；各列内容由 ColumnType.summaryRender 提供，未设置的列为空 */
    showSummary?: boolean;
    /** 汇总行高度（默认 52） */
    summaryRowHeight?: number;

    /** 提供即启用行展开：返回某行展开后在其下方插入的详情内容 */
    expandedRowRender?: (row: T) => Child;
    /** 控制某行能否展开；默认所有数据行均可展开 */
    isRowExpandable?: (row: T) => boolean;
    /** 受控展开行 key 集合（与树形 expandedRowIds 相互独立） */
    expandedRowKeys?: Set<Key>;
    /** 非受控初始展开行 key 集合 */
    defaultExpandedRowKeys?: Set<Key>;
    /** 展开行 key 集合变化回调 */
    onExpandedRowKeysChange?: (keys: Set<Key>) => void;
    /** 展开内容区默认高度（默认 200） */
    expandedRowHeight?: number;
    /** 逐行覆盖展开内容区高度 */
    getExpandedRowHeight?: (row: T) => number | undefined;
    /** 展开图标列宽度（默认 40） */
    expandColumnWidth?: number;
    /** 展开图标列是否固定到左侧（默认 true） */
    expandColumnFixed?: boolean;
    /**
     * 无数据时渲染的空状态内容（rows 为空时显示）。
     * - 不传（undefined）：显示默认 <Empty /> 组件
     * - 传 null：不显示任何空状态
     * - 传 Child：显示自定义内容
     */
    empty?: Child;

    /** 是否在最左侧（功能列之后）显示行序号列，从 1 开始，分组行与展开内容行不计入序号 */
    showRowNumber?: boolean;
    /** 序号列宽度（默认 50） */
    rowNumberColumnWidth?: number;
    /** 序号列是否固定到左侧（默认 true） */
    rowNumberColumnFixed?: boolean;

    /**
     * 点击数据行。传入后该行即成为可点击目标（pointer 光标 + hover 反馈），
     * 并可用键盘触发：选中行内任一单元格后按 Enter。
     *
     * 以下情形**不会**触发，避免与既有交互打架：
     * - 点在行内的控件上（展开图标、行选择复选框、单选框、按钮、链接、输入框等）；
     * - 单元格拖选之后的那次 click（按下与抬起之间发生了拖动）；
     * - 该行正处于行编辑态。
     *
     * 注意：双击会先产生两次 click（浏览器语义），如需与 onRowDoubleClick 互斥请自行去抖。
     */
    onRowClick?: RowEventHandler<T>;
    /**
     * 双击数据行。以下情形**不会**触发：
     * - `editType="cell"` 下双击可编辑单元格（该次双击已被单元格编辑消费）；
     * - `editType="row"` 下双击进入行编辑（该次双击已被行编辑消费）；
     * - 点在行内控件上，或该行正处于行编辑态。
     */
    onRowDoubleClick?: RowEventHandler<T>;
}

export type TableProps<T extends Row> = TableBaseProps<T> & TableStateProps & (
    | {
        rows: T[];
        indexedRows?: never;
        /** client 同步排序，worker 后台排序，server 保留服务端顺序。 */
        sortMode?: 'client' | 'server' | 'worker';
    }
    | {
        rows?: never;
        indexedRows: TableIndexedRows<T>;
        sortMode?: 'server';
        getRowHeight?: never;
        mergeCells?: never;
        groupBy?: never;
        treeData?: false;
        expandedRowRender?: never;
        editType?: never;
        onCellsChange?: never;
    }
);
