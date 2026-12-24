import { useRowDrag } from './hooks/useRowDrag.js';
import { px } from "./geometry.js";
import { useFilterRowHeight } from "./hooks/useFilterRowHeight.js";
import { useEditFocus } from "./hooks/useEditFocus.js";
import type { TableProps } from "./table-props.js";
export type { TableProps } from "./table-props.js";
import ExpandedRowContent from "./expanded-row-content.js";
import { horizontalSpacer, verticalSpacer } from "./virtual-spacers.js";
import { makeRowKey, makeColumnKey } from "./util.js";
import { useComponentSize, useConfig, useLocale, componentDensityMetrics, densityStyles } from '@crab-dev/rc-config-provider';
import { RuntimeDirectionProvider } from '@crab-dev/rc-config-provider/internal';
import Button from '@crab-dev/rc-button';
import RcVirtual, { type VirtualPadding, type VirtualWindowProps } from "@crab-dev/rc-virtual";
import { bind, type DOMEvent, type CSSProperties, type Key, type Child, useBeforeUpdate, useLayoutEffect, useId, useRef } from "@crab-dev/aot-dom";
import { css, cx } from "@crab-dev/css";
import Checkbox from "@crab-dev/rc-checkbox";
import Radio from "@crab-dev/rc-radio";
import Empty from "@crab-dev/rc-empty";
import { useMediaQuery } from "@crab-dev/rc-hooks";
import BodyRow from "./bodyRow.js";
import TableIconButton from "./iconButton.js";
import token from "./token.js";
import { getDataValueAccessor } from "./valueAccess.js";
import TableBodyCell, { flexCellStyle, renderReadOnlyContent, baseCellStyle, directTextCellStyle, plainCellPaddingStyle, selectedCellStyle, getBorderStyle, selectionOutline } from "./bodyCell.js";
import TableHeaderCell from "./headerCell.js";
import { type HeaderCellType, makeCellIdentityKey, getMergedCellSize } from "./util.js";
import type { ColumnType, MergeCell, Row, TableRowRange } from "./types.js";
import { useRowSelection } from "./hooks/useRowSelection.js";
import { useRowGroup } from "./hooks/useRowGroup.js";
import { useColumnLayout } from "./hooks/useColumnLayout.js";
import { useColumnResize } from "./hooks/useColumnResize.js";
import { useCellEdit } from "./hooks/useCellEdit.js";
import { useCellSelection } from "./hooks/useCellSelection.js";
import { useTableFilter } from "./hooks/useTableFilter.js";
import { useKeywordMatch } from "./hooks/useKeywordMatch.js";
import { useTreeData } from "./hooks/useTreeData.js";
import { useRowEdit } from "./hooks/useRowEdit.js";
import { useColumnDrag } from "./hooks/useColumnDrag.js";
import { useColumnSort } from "./hooks/useColumnSort.js";
import SortMotion, { type PrepareRowMotion } from "./sort-motion.js";
import { useCellEditNav } from "./hooks/useCellEditNav.js";
import type { CellNavDirection } from "./hooks/useCellEditNav.js";
import { useSummary } from "./hooks/useSummary.js";
import { useRowExpansion } from "./hooks/useRowExpansion.js";
import { useRowNumber, ROW_NUMBER_COLUMN_NAME } from "./hooks/useRowNumber.js";
import { useRowEvents } from "./hooks/useRowEvents.js";

import { useTableInteractionScope } from "./hooks/useTableInteractionScope.js";
import { getRowScrollTop, offsetsFor, useTableHandle } from "./hooks/useTableHandle.js";
import { ROW_BG_VAR } from "./rowBg.js";
import type { InternalExpandedRow, InternalGroupRow } from "./util.js";
import { EXPAND_COLUMN_NAME, isExpandedContentRow, isGroupRow } from "./util.js";
import { tableRootStyle, tableFocusRingStyle, filterSizeProbeStyle, selectionCellStyle, expandChevronStyle, selectedRowStyle, clickableRowStyle, fixedCellBgWithRowVar, filterCellBorderShadow, emptyContainerStyle, emptyBodyStyle, rowEditingRowStyle, rowEditBorderOverlayStyle, rowEditActionsWrapperStyle, rowEditActionsInnerStyle, fixedCellRowEditBgStyle, filterCellBottomOnlyShadow } from "./table.styles.js";

const feedbackStyle = css`
    position: absolute;
    inset-inline-start: 0;
    bottom: 0;
    max-width: 100%;
    max-height: 40%;
    overflow: auto;
    z-index: 5;
    padding-inline: ${token.cell['padding-inline']};
    background-color: ${token.cell['background-color']};
`;

const SELECTION_COLUMN_NAME = '__rc_table_selection__';
const EMPTY_MERGE_CELLS: MergeCell[] = [];
const EMPTY_ROWS: never[] = [];

const placeholderRowStyle = css`
    box-shadow: inset 0 -1px 0 ${token.root["border-color"]};
`;

const placeholderContentStyle = css`
    position: sticky;
    left: 0;
    box-sizing: border-box;
    height: 100%;
    display: flex;
    align-items: center;
    padding-inline: ${token.cell['padding-inline']};
`;

interface ColumnSpacers {
    leftSpacer: Child;
    rightSpacer: Child;
}

function ReportRowRange({ startIndex, endIndex, onChange }: TableRowRange & { onChange: (range: TableRowRange) => void }) {
    const report = () => onChange({ startIndex, endIndex });
    useLayoutEffect(() => { report(); }, () => [startIndex, endIndex]);
    return null;
}

// Table owns the action-bar placement; Button owns appearance, state layers,
// typography, shape, focus and touch targets in each design system.
const rowEditActionSizes = { small: 'xs', medium: 'xs', large: 's' } as const;

/** 虚拟化表格，可展示本地数据行或按索引分块加载的远程行。 */
function Table<T extends Row>(props: TableProps<T>): Child {
    // A JSX getter may allocate a new array. Sample once so that sort, layout
    // and cell readers see the same rows and columns throughout this update.
    const sampled = { ...props };
    return <TableView {...sampled} />;
}

function TableView<T extends Row>({
        ref,
        size: _size,
        density: _density,
        smoothWheel = true,
        width,
        height,
        rows = EMPTY_ROWS,
        indexedRows,
        columns,
        mergeCells = EMPTY_MERGE_CELLS,
        getRowHeight,
        headerRowHeight: suppliedHeaderHeight,
        filterBar = false,
        filterRowHeight: suppliedFilterRowHeight,
        filterCellClassName,
        filters,
        editType,
        selectCells,
        onSelectCellsChange,
        renderDefaultFilterEditor,
        onFilterChange,
        groupBy: groupByProp,
        groupRowHeight: suppliedGroupHeight,
        expandedGroupIds,
        defaultExpandedGroupIds,
        defaultExpandAll = true,
        onExpandedGroupIdsChange,
        renderGroupCell,
        cellEditRecords,
        onCellEditRecordsChange,
        onUndo,
        onRedo,
        onCellsChange,
        editingRowId,
        defaultEditingRowId,
        onEditingRowIdChange,
        onRowCommit,
        onRowCancel,
        highlightKeyword,
        activeMatchIndex,
        onMatchCountChange,
        resizable = false,
        onColumnResize,
        draggableColumns = false,
        onColumnOrderChange,
        onGroupColumnOrderChange,
        onCopy,
        treeData,
        getChildRows,
        treeColumn: treeColumnProp,
        expandedRowIds,
        defaultExpandedRowIds,
        defaultTreeExpandAll,
        onExpandedRowIdsChange,
        manualSort, onRowMove, canMoveRow,
        sortColumns: sortColumnsProp,
        animateSort = true,
        sortMode,
        defaultSortColumns,
        onSortColumnsChange,
        rowSelection,
        showSummary = false,
        summaryRowHeight: suppliedSummaryHeight,
        expandedRowRender,
        isRowExpandable,
        expandedRowKeys,
        defaultExpandedRowKeys,
        onExpandedRowKeysChange,
        expandedRowHeight = 200,
        getExpandedRowHeight,
        expandColumnWidth,
        expandColumnFixed,
        empty,
        showRowNumber = false,
        rowNumberColumnWidth,
        rowNumberColumnFixed,
        onRowClick,
        onRowDoubleClick,
        ...restProps
    }: TableProps<T>): Child {
    let revision = 0;
    useBeforeUpdate(() => { revision++; });
    const size = useComponentSize(_size);
    const config = useConfig();
    const direction = restProps.dir === 'ltr' || restProps.dir === 'rtl' ? restProps.dir : config.direction;
    const { messages, locale } = useLocale();
    const density = _density ?? config.density;
    const metrics = componentDensityMetrics[density];
    const readCoarsePointer = useMediaQuery('(pointer: coarse)');
    const defaultRowHeight = readCoarsePointer() ? Math.max(metrics.row, 48) : metrics.row;
    const headerRowHeight = suppliedHeaderHeight ?? metrics.header;
    const groupRowHeight = suppliedGroupHeight ?? defaultRowHeight;
    const summaryRowHeight = suppliedSummaryHeight ?? defaultRowHeight;


    const { rootRef: interactionRootRef, activateInteraction, isInteractionActive } = useTableInteractionScope();
    const { filterSizeRef, filterRowHeight } = useFilterRowHeight(() => metrics.header, () => suppliedFilterRowHeight);
    const indexedCount = indexedRows?.count;
    const requestedRowHeight = indexedRows?.rowHeight ?? defaultRowHeight;
    const indexedHeight = Number.isFinite(requestedRowHeight) && requestedRowHeight > 0 ? requestedRowHeight : defaultRowHeight;
    // Stable geometry when cache entries change. The fixed-size axis allocates no per-row offsets.
    const readIndexedAxis = bind(() => indexedCount === undefined ? undefined : {
        count: Number.isSafeInteger(indexedCount) && indexedCount > 0 ? indexedCount : 0,
        itemSize: indexedHeight,
    }, () => [indexedCount, indexedHeight]);
    const indexedData = indexedRows?.rows;

    // ====== 行选中 ======
    const hasRowSelection = rowSelection != null;
    const readSelectionRows = bind(() => indexedData && hasRowSelection ? [...indexedData.values()] : rows,
        () => [indexedData, hasRowSelection, rows]);
    const { selectedRowIds, isAllSelected, isIndeterminate, toggleRow, selectAllRows, clearAllRows } = useRowSelection<T>({
        get dataRows() { return readSelectionRows(); },
        rowSelection,
    });

    const selectionType = rowSelection?.type;
    const selectionFixed = rowSelection?.fixed;
    const selectionColumnWidth = rowSelection?.columnWidth;
    const selectionShowColumn = rowSelection?.showColumn;
    const selectionGetDisabled = rowSelection?.getDisabled;
    const readSelectionRenderVersion = bind(() => ({
        selectedRowIds,
        type: selectionType,
        getDisabled: selectionGetDisabled,
    }), () => [selectedRowIds, selectionType, selectionGetDisabled]);

    const readSelectionColumn = bind<ColumnType<T> | null>(() => {
        if (!hasRowSelection || selectionShowColumn === false) return null;
        const isFixed = selectionFixed !== false;
        return {
            name: SELECTION_COLUMN_NAME,
            title: '',
            fixed: isFixed ? 'left' : undefined,
            width: Math.max(selectionColumnWidth ?? 40, readCoarsePointer() ? 48 : 0),
            selectable: false,
            sortable: false,
            resizable: false,
            filterable: false,
            align: 'center',
            render: ({ row }) => {
                const ids = selectedRowIds;
                const toggle = toggleRow;
                const currentSelection = rowSelection;
                const isSelected = ids.has(row.id);
                const disabled = currentSelection?.getDisabled?.(row) ?? false;
                if (currentSelection?.type === 'checkbox') {
                    return (
                        <div key="row-selection" data-table-selection-cell="" className={selectionCellStyle} onClick={event => {
                            if (event.target !== event.currentTarget) return;
                            event.stopPropagation();
                            if (!disabled) toggle(row.id, event);
                        }}>
                            <Checkbox key="selection"
                                checked={isSelected}
                                disabled={disabled}
                                aria-label={messages.table.selectRow}
                                size={size}
                                onCheckedChange={(_, details) => toggle(row.id, details.event)}
                            />
                        </div>
                    );
                }
                return (
                    <div key="row-selection" data-table-selection-cell="" className={selectionCellStyle} onClick={event => {
                        if (event.target !== event.currentTarget) return;
                        event.stopPropagation();
                        if (!disabled) toggle(row.id, event);
                    }}>
                        <Radio key="selection"
                            checked={isSelected}
                            disabled={disabled}
                            aria-label={messages.table.selectRow}
                            size={size}
                            onCheckedChange={(_, details) => toggle(row.id, details.event)}
                        />
                    </div>
                );
            },
        };
    }, () => [
        selectionFixed,
        selectionColumnWidth,
        selectionShowColumn,
        readCoarsePointer(),
        hasRowSelection,
        locale,
        size,
    ]);

    // ====== 列排序 ======
    const { sortedRows, sortColumns, handleSort, getSortState, isSortable } = useColumnSort<T>({
        rows, columns, sortColumns: sortColumnsProp, defaultSortColumns, onSortColumnsChange,
        sortMode: indexedRows ? 'server' : sortMode,
    });

    const manual = !!manualSort && !!onRowMove && !indexedRows && !treeData && !groupByProp?.length && !expandedRowRender && !mergeCells?.length;
    const movable = manual && sortColumns.length === 0;
    // ====== 行序号列 ======
    const { numberColumn, syncRowNumbers } = useRowNumber<T>({
        showRowNumber: showRowNumber || manual, rowNumberColumnFixed, rowNumberColumnWidth: rowNumberColumnWidth ?? (manual ? 66 : undefined),
        moveLabel: manual ? messages.tree.dragAbove + ' / ' + messages.tree.dragBelow + ' · Alt + ↑/↓' : undefined,
        movable, canMoveRow, indexed: indexedRows !== undefined || (!groupByProp?.length && !expandedRowRender),
    });

    const prepareRowMotion = useRef<PrepareRowMotion | null>(null);
    const readExpandColumn = bind<ColumnType<T> | null>(() => {
        if (!expandedRowRender) return null;
        const isFixed = expandColumnFixed !== false;
        return {
            name: EXPAND_COLUMN_NAME,
            title: '',
            fixed: isFixed ? 'left' : undefined,
            width: Math.max(expandColumnWidth ?? 40, readCoarsePointer() ? 48 : 32),
            selectable: false,
            sortable: false,
            resizable: false,
            filterable: false,
            align: 'center',
            render: ({ row }) => {
                const canExpand = isRowExpandable;
                const expandable = canExpand ? canExpand(row): true;
                if (!expandable) return null;
                const expanded = expandedKeySet.has(row.id);
                return (
                    <div className={selectionCellStyle}>
                        <TableIconButton
                            type="button"
                            aria-expanded={expanded}
                            aria-label={expanded ? messages.table.collapseRow : messages.table.expandRow}
                            onClick={(e) => { e.stopPropagation(); prepareRowMotion.current?.(); toggleExpandRow(row.id); }}
                            onMouseDown={(e) => e.stopPropagation()}
                            icon={<svg
                                width="10"
                                height="10"
                                viewBox="0 0 10 10"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className={expandChevronStyle}
                                style={{ transform: expanded ? 'rotate(0deg)' : direction === 'rtl' ? 'rotate(90deg)' : 'rotate(-90deg)' }}
                            >
                                <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>}
                        />
                    </div>
                );
            },
        };
    }, () => [expandedRowRender, expandColumnFixed, expandColumnWidth, readCoarsePointer(), locale, direction]);

    const readEffectiveColumns = bind(() => {
        const cols: ColumnType<T>[] = [];
        // 列顺序：序号 → 展开 → 选中 → 数据
        if (numberColumn) cols.push(numberColumn);
        const expandColumn = readExpandColumn();
        const selectionColumn = readSelectionColumn();
        if (expandColumn) cols.push(expandColumn);
        if (selectionColumn) cols.push(selectionColumn);
        cols.push(...columns);
        return cols;
    }, () => [numberColumn, readSelectionColumn(), readExpandColumn(), columns]);

    // Before-update exposes the previous controlled inputs. Compare after the
    // commit, before playing, so unchanged inputs never trigger a transition.
    const controlledExpansion = () => [expandedRowKeys, expandedRowIds, expandedGroupIds];
    const prepareControlledMotion = () => {
        const before = controlledExpansion();
        const order = animateSort ? sortColumnsProp : undefined;
        if (!order && !before.some(keys => keys != null)) return;
        prepareRowMotion.current?.(() => {
            if (order && animateSort && (order.length !== sortColumns.length || order.some((sort, i) =>
                sort.columnName !== sortColumns[i].columnName || sort.direction !== sortColumns[i].direction))) return 'sort';
            return controlledExpansion().some((keys, index) => keys !== before[index]) ? 'expand' : null;
        });
    };
    useBeforeUpdate(prepareControlledMotion);
    const sortFromHeader = (name: string, multi: boolean) => {
        if (animateSort) prepareRowMotion.current?.(() => 'sort');
        handleSort(name, multi);
    };

    // ====== 树形数据 ======
    const { flatRows, treeRowMetaMap, isTree, toggleTreeRow } = useTreeData<T>({
        rows: sortedRows, treeData, getChildRows, expandedRowIds, defaultExpandedRowIds,
        defaultTreeExpandAll, onExpandedRowIdsChange
    });

    // ====== 行分组（树形模式下跳过分组） ======
    const { groupBy, displayRows: groupedDisplayRows, isGrouped, toggleGroup } = useRowGroup<T>({
        rows: flatRows, groupBy: isTree ? [] : groupByProp, expandedGroupIds,
        defaultExpandedGroupIds, defaultExpandAll, onExpandedGroupIdsChange
    });

    // ====== 行展开（详情面板）：在分组后向 displayRows 插入展开内容行 ======
    const { displayRows: targetRows, expandedKeySet, isExpansion, toggleExpandRow } = useRowExpansion<T>({
        displayRows: groupedDisplayRows, expandedRowRender, isRowExpandable,
        expandedRowKeys, defaultExpandedRowKeys, onExpandedRowKeysChange,
        expandedRowHeight, getExpandedRowHeight
    });
    // The virtual grid owns final geometry. Only mounted rows participate in motion.
    const readDisplayRows = () => targetRows;

    // displayRows 确定后同步序号映射（直接写 ref，不触发 re-render）
    if (!indexedRows && (groupByProp?.length || expandedRowRender)) syncRowNumbers(readDisplayRows());

    // ====== 列宽与布局（bottomColumnsRef 在 table 层创建并共享给多个 hook） ======
    const bottomColumnsRef = useRef<ColumnType<T>[]>([]);

    const { resizedWidths, syncColumnWidths, scheduleResizeReveal, handleResizeMouseDown, handleResizeKeyDown, gridTemplateColumnsRef } = useColumnResize({
        bottomColumnsRef, onColumnResize, rootRef: interactionRootRef,
        canPreview: index => maxDepth === 1 && !bottomColumns[index]?.fixed
            && !showSummary && !isFilterEnabled && !isExpansion && !isGrouped && !isTree
            && !indexedRows && !mergeCells.length && !editType
            && bottomColumns.every(column => column.width != null)
    });

    const {
        sColumns,
        bottomColumns, maxDepth, headerCells, headerCellOriginByRow, topLevelHeaderCellOriginByColumn, headerGridTemplateRows,
        gridTemplateColumns,
        fixedLeftColumnsIdx, fixedRightColumnsIdx, actualHeight,
        stickyLeftOffsets, stickyRightOffsets, columnByName,
        gridTemplateRows, uniformRows, skipCellSet, mergeCellMap, mergeCellsByCoveredRow, mergeCellsByCoveredColumn, getCellKey
    } = useColumnLayout<T>({
        get columns() { return readEffectiveColumns(); }, width, resizedWidths, isGrouped, isTree, isExpansion, groupBy, headerRowHeight,
        get displayRows() { return readDisplayRows(); }, getRowHeight, groupRowHeight, defaultRowHeight, mergeCells, bottomColumnsRef
    });

    const fixedAxis = () => readIndexedAxis() ?? uniformRows;
    useLayoutEffect(() => { syncColumnWidths(bottomColumns); }, () => [bottomColumns]);

    // 供 handleResizeMouseDown 读取当前列宽
    useLayoutEffect(() => { gridTemplateColumnsRef.current = gridTemplateColumns; }, () => [gridTemplateColumns]);

    // ====== 树形列解析 ======
    const readResolvedTreeColumn = bind(() => {
        if (!isTree) return undefined;
        return treeColumnProp ?? bottomColumns.find(col => col.fixed !== 'right' && col.name !== SELECTION_COLUMN_NAME && col.name !== ROW_NUMBER_COLUMN_NAME)?.name;
    }, () => [isTree, treeColumnProp, bottomColumns]);

    const readTreeToggleHandlers = bind(() => new Map<Key, () => void>(), () => [toggleTreeRow]);

    // 获取指定行/列应注入的树形 props。
    const getTreeCellProps = (row: T | InternalGroupRow<T> | InternalExpandedRow<T>, columnIndex: number) => {
        if (!isTree || isExpandedContentRow(row) || isGroupRow(row) || !readResolvedTreeColumn()) return undefined;
        const column = bottomColumns[columnIndex];
        if (!column || column.name !== readResolvedTreeColumn()) return undefined;
        const meta = treeRowMetaMap.get((row as T).id);
        if (!meta) return undefined;
        let onTreeToggle = readTreeToggleHandlers().get((row as T).id);
        if (!onTreeToggle) {
            onTreeToggle = () => { prepareRowMotion.current?.(); toggleTreeRow((row as T).id); };
            readTreeToggleHandlers().set((row as T).id, onTreeToggle);
        }
        return {
            treeNode: {
                ...meta,
                toggleLabel: meta.isExpanded ? messages.table.collapseChildren : messages.table.expandChildren,
            },
            onTreeToggle
        };
    };

    // ====== 行编辑 ======
    const { isRowEditMode, currentEditingRowId, editorValues, saving, errors, startRowEdit, setColumnValue, commitRowEdit, cancelRowEdit } = useRowEdit({
        editType, editingRowId, defaultEditingRowId, onEditingRowIdChange, onRowCommit, onRowCancel,
        isInteractionActive, rootRef: interactionRootRef
    });

    const rowEditFocusRef = useEditFocus(() => currentEditingRowId, interactionRootRef, isInteractionActive);

    // ====== 单元格编辑 ======
    const { undoDataVersion, editedCellKeys, handleCellCommit, handleUndo, handleRedo, pasteRecords } = useCellEdit<T>({
        get displayRows() { return readDisplayRows(); }, cellEditRecords, onCellEditRecordsChange, onUndo, onRedo, onCellsChange
    });

    // ====== cell-edit 键盘导航 ======
    const { editingCellPos, startCellEdit, exitCellEdit, navigateCellEdit } = useCellEditNav<T>({
        editType, get displayRows() { return readDisplayRows(); }, bottomColumnsRef, skipCellSet, getCellKey,
        selectionColumnName: SELECTION_COLUMN_NAME,
    });
    const cellEditFocusRef = useEditFocus(() => editingCellPos === null ? null
        : makeCellIdentityKey(editingCellPos.rowId, editingCellPos.columnName), interactionRootRef, isInteractionActive);

    // ====== 单元格选区（同时处理 Ctrl+Z/C/Esc 键盘事件） ======
    const {
        handleCellMouseDown, handleCellMouseEnter, getCellSelectionState, selectSingleCell,
        anchorCell, rowIdToIndex, pasteError, committedSelectCells, dragRect
    } = useCellSelection<T>({
        get displayRows() { return readDisplayRows(); }, indexedRows: indexedData, get indexedRowCount() { return readIndexedAxis()?.count; },
        findBrowseStart: readIndexedAxis() ? () => Math.floor(tableHandle.position.current.top / indexedHeight) : undefined,
        bottomColumnsRef, selectCells, onSelectCellsChange,
        editing: currentEditingRowId != null || editingCellPos != null,
        isCovered: (r, c) => skipCellSet.has(getCellKey(r, c)),
        onNavigate: (r, c) => revealCell(r, c),
        selectionViewport: () => ({
            virtual: virtualRef.current, left: readFixedLeftWidth(), right: readFixedRightWidth(),
            top: reservedTopPx, bottom: showSummary ? summaryRowHeight : 0,
        }),
        onPasteRecords: onCellsChange ? pasteRecords : undefined,
        onCtrlY: handleRedo,
        onCopy, onCtrlZ: handleUndo, isInteractionActive, rootRef: interactionRootRef
    });

    // ====== 行事件（点击 / 双击） ======
    // 依赖选区的锚点：键盘触发行点击时，以"最后点选的单元格所在行"为目标行。
    const { hasRowEvents, getRowEventProps } = useRowEvents<T>({
        onRowClick,
        onRowDoubleClick,
        isRowEditMode,
        startRowEdit,
        currentEditingRowId,
        getRow: getDisplayRow,
        anchorCell,
        rowIdToIndex,
        isInteractionActive,
        rootRef: interactionRootRef,
    });

    const handleCellEditNavigate = (rowIndex: number, columnIndex: number, direction: CellNavDirection) => {
        if (direction === 'escape') {
            exitCellEdit();
        } else {
            const next = navigateCellEdit(rowIndex, columnIndex, direction);
            if (next) selectSingleCell(next.rowIndex, next.columnIndex);
        }
    };

    const getCellNavProps = (rowIndex: number, columnIndex: number) => {
        if (editType !== 'cell') return undefined;
        const row = readDisplayRows()[rowIndex];
        const column = bottomColumns[columnIndex];
        return {
            isActivatedByNav: editingCellPos !== null && row != null && column != null
                && !isGroupRow(row) && !isExpandedContentRow(row)
                && editingCellPos.rowId === row.id
                && editingCellPos.columnName === column.name,
            onCellEditStart: startCellEdit,
            onCellEditNavigate: handleCellEditNavigate,
        };
    };

    // ====== 过滤栏 ======
    const { filterKeywordMap, isFilterEnabled, handleFilterValueChange } = useTableFilter<T>({
        filterBar, filters, bottomColumns, onFilterChange
    });

    // ====== 关键字高亮 / 跳转 ======
    const reservedTopPx = maxDepth * headerRowHeight + (isFilterEnabled ? filterRowHeight : 0);
    const readFixedLeftWidth = bind(() => fixedLeftColumnsIdx.reduce((acc, idx) => acc + gridTemplateColumns[idx], 0), () => [fixedLeftColumnsIdx, gridTemplateColumns]);
    const readFixedRightWidth = bind(() => fixedRightColumnsIdx.reduce((acc, idx) => acc + gridTemplateColumns[idx], 0), () => [fixedRightColumnsIdx, gridTemplateColumns]);

    const { virtualRef, activeMatchMeta } = useKeywordMatch<T>({
        highlightKeyword: indexedRows ? undefined : highlightKeyword, activeMatchIndex, get displayRows() { return readDisplayRows(); }, bottomColumns,
        skipCellSet, getCellKey, reservedTopPx, get fixedLeftWidth() { return readFixedLeftWidth(); }, onMatchCountChange
    });
    const tableHandle = useTableHandle({
        ref, rootRef: interactionRootRef, virtualRef, get displayRows() { return readDisplayRows(); }, targetRows, rowHeights: gridTemplateRows,
        get indexedAxis() { return fixedAxis(); }, indexedRows: indexedData,
        viewportHeight: height, reservedTopHeight: reservedTopPx, reservedBottomHeight: showSummary ? summaryRowHeight : 0,
    });

    useRowDrag<T>(interactionRootRef, () => ({
        enabled: movable, rows, top: reservedTopPx, bottom: showSummary ? summaryRowHeight : 0, virtual: virtualRef.current,
        commit(row, position) {
            if (canMoveRow?.(row) === false) return;
            if (animateSort) prepareRowMotion.current?.(() => 'sort');
            onRowMove?.(row, position);
        },
    }));
    useColumnDrag(interactionRootRef, () => ({
        enabled: draggableColumns, columns: sColumns, widths: gridTemplateColumns, virtual: virtualRef.current,
        left: readFixedLeftWidth(), right: readFixedRightWidth(),
        onColumnOrderChange, onGroupColumnOrderChange,
    }));

    const cellIdPrefix = useId();
    // Only a mounted virtual cell can be the grid's active descendant.
    const activeCellRef = (cell: HTMLDivElement | null) => {
        const grid = cell?.closest('[role="grid"]');
        if (!grid || !cell) return;
        const id = cell.id;
        grid.setAttribute('aria-activedescendant', id);
        return () => { if (grid.getAttribute('aria-activedescendant') === id) grid.removeAttribute('aria-activedescendant'); };
    };
    function getDisplayRow(index: number) {
        return indexedData ? indexedData.get(index) : readDisplayRows()[index];
    }

    function revealCell(r: number, c: number) {
        const position = tableHandle.position.current;
        const offsets = fixedAxis() ? undefined : offsetsFor(gridTemplateRows);
        const rowHeight = fixedAxis()?.itemSize ?? gridTemplateRows[r];
        const rowStart = offsets ? offsets[r] : r * rowHeight;
        const viewport = height - reservedTopPx - (showSummary ? summaryRowHeight : 0);
        const axis = fixedAxis();
        const total = axis ? axis.count * rowHeight : offsets?.[gridTemplateRows.length] ?? 0;
        if (viewport <= 0) return;
        const top = getRowScrollTop(rowStart, rowHeight, position.top, viewport, total, 'nearest');
        let left = position.left;
        if (!bottomColumns[c].fixed) {
            const start = offsetsFor(gridTemplateColumns)[c] - readFixedLeftWidth();
            left = getRowScrollTop(start, gridTemplateColumns[c], left, width - readFixedLeftWidth() - readFixedRightWidth(),
                actualHeight - readFixedLeftWidth() - readFixedRightWidth(), 'nearest');
        }
        // 键盘导航即使没有离开视口，也要终止未完成的滚轮缓动。
        const nearby = Math.abs(top - position.top) <= viewport / 2 && Math.abs(left - position.left) <= width / 2;
        tableHandle.reveal({ left, top }, smoothWheel && nearby);
    }

    // RcVirtual 补充视口中的行列时会调用 renderWindow，沿用本次 Table 渲染的状态。
    // 该对象因此在一次 Table render 生命周期内稳定，供行和单元格的 memo 比较使用。
    const virtualRenderVersion = bind(() => ({}), () => [revision]);

    // ====== 渲染：分组 banner 行 ======
    const renderGroupBannerRow = (rowIndex: number, groupRow: InternalGroupRow<T>, columnRange: [number, number],
        { leftSpacer, rightSpacer }: ColumnSpacers, rowVersion: object): Child => {
        const { meta } = groupRow.dataRef;
        const handleToggle = () => { prepareRowMotion.current?.(); toggleGroup(meta.groupId); };
        const valueText = meta.value == null || meta.value === "" ? messages.table.emptyValue : String(meta.value);

        const renderBannerContent = (currentColumn: ColumnType<T>, columnIndex: number, isGroupColumn: boolean) => {
            const defaultBanner = (
                <div
                    className={css`
                        display: inline-flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: ${token.group.gap};
                        width: 100%;
                        height: 100%;
                        padding-inline: ${token.group['padding-inline']};
                        box-sizing: border-box;
                        cursor: pointer;
                        font-weight: ${token.group['font-weight']};
                        color: ${token.group.color};
                        &:focus-visible {
                            outline: ${token.selection['border-width']} solid ${token.selection['border-color']};
                            outline-offset: ${token.selection['outline-offset']};
                        }
                    `}
                    role="button"
                    tabIndex={0}
                    aria-expanded={meta.expanded}
                    onClick={handleToggle}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleToggle(); }
                    }}
                >
                    <span
                        className={css`
                            overflow: hidden;
                            text-overflow: ellipsis;
                            white-space: nowrap;
                            display: inline-flex;
                            align-items: center;
                            gap: ${token.group.text.gap};
                        `}
                    >
                        <span>{valueText}</span>
                        <span
                            className={css`
                                color: ${token.group.count.color};
                                font-size: ${token.group.count["font-size"]};
                            `}
                        >({meta.count})</span>
                    </span>
                    <span
                        aria-hidden
                        className={css`
                            display: inline-flex;
                            align-items: center;
                            justify-content: center;
                            width: ${token.group.chevron.width};
                            height: ${token.group.chevron.width};
                            color: ${token.group.chevron.color};
                            transition: ${token.group.chevron.transition};
                        `}
                        style={{ transform: meta.expanded ? "rotate(0deg)" : direction === 'rtl' ? "rotate(90deg)" : "rotate(-90deg)" }}
                    >
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </span>
                </div>
            );

            if (renderGroupCell) {
                return renderGroupCell({
                    group: meta,
                    column: columnByName.get(meta.columnName),
                    currentColumn,
                    columnIndex,
                    isGroupColumn,
                    onToggle: handleToggle,
                    indent: meta.level * 16,
                    originalElement: defaultBanner
                });
            }
            return isGroupColumn ? defaultBanner : null;
        };

        const buildGroupCell = (columnIndex: number, opts?: { fixed?: "left" | "right" }): Child => {
            const column = bottomColumns[columnIndex];
            if (!column) return null;
            const isMatchColumn = column.name === meta.columnName;
            const positionStyle: CSSProperties = {
                width: px(gridTemplateColumns[columnIndex]),
                ...(opts?.fixed === "left" ? { left: px(stickyLeftOffsets[columnIndex]) } : null),
                ...(opts?.fixed === "right" ? { right: px(stickyRightOffsets[columnIndex]) } : null)
            };
            return (
                <div
                    key={`table-group-cell-${rowIndex}-${columnIndex}`}
                    dir={direction}
                    className={cx.call(undefined, css`
                        display: inline-flex;
                        align-items: center;
                        box-sizing: border-box;
                        vertical-align: top;
                        height: 100%;
                        box-shadow: inset 0 -1px 0 ${token.root["border-color"]};
                        background-color: ${token.group['background-color']};
                    `, opts?.fixed && css`
                        position: sticky;
                        z-index: 9;
                    `)}
                    style={positionStyle}
                    role="gridcell"
                    aria-colindex={columnIndex + 1}
                >
                    {renderBannerContent(column, columnIndex, isMatchColumn)}
                </div>
            );
        };

        const mainCells: Child[] = [];
        for (let columnIndex = columnRange[0]; columnIndex <= columnRange[1]; columnIndex += 1) {
            const column = bottomColumns[columnIndex];
            if (!column || column.fixed === "left" || column.fixed === "right") continue;
            mainCells.push(buildGroupCell(columnIndex));
        }

        return (
            <BodyRow
                key={`table-group-row-${meta.groupId}`}
                data-table-group-row=""
                style={{ height: px(fixedAxis()?.itemSize ?? gridTemplateRows[rowIndex]), width: px(actualHeight) }}
                role="row"
                renderVersion={rowVersion}
                virtualWindowKey={`${columnRange[0]}:${columnRange[1]}`}
            >
                {fixedLeftColumnsIdx.map((columnIndex) => buildGroupCell(columnIndex, { fixed: "left" }))}
                {leftSpacer}
                {mainCells}
                {rightSpacer}
                {fixedRightColumnsIdx.map((columnIndex) => buildGroupCell(columnIndex, { fixed: "right" }))}
            </BodyRow>
        );
    };

    // Cached only for this render version and the currently mounted rows/columns.
    // All direct cells share these listeners. Read coordinates only on input,
    // never while constructing a new virtual row.
    const directCellListener = (listener: typeof handleCellMouseDown) => (event: DOMEvent<HTMLDivElement, MouseEvent>) => {
        const cell = event.currentTarget;
        const row = cell.parentElement?.getAttribute("data-row-index");
        const column = cell.getAttribute("aria-colindex");
        if (row != null && column != null) listener(Number(row), Number(column) - 1, event);
    };
    const onDirectMouseDown = directCellListener(handleCellMouseDown);
    const onDirectMouseEnter = directCellListener(handleCellMouseEnter);

    // Within a width update only primitive, unfocused cells can be shared.
    // The window owns the cache, so no offscreen rows or old renderers accumulate.
    type TextCell = {
        value: string | number; name: string; className: string; width: string | null | undefined;
        align: string; direction: string; element: Child;
    };
    const mountedText = useRef(new Map<number, Map<number, TextCell>>());
    type MountedRow = { element: Child; cells: Map<number, Child>; window: object };
    const prepareBodyColumns = (columnRenderStart: number, columnEnd: number) => {
        // Text cells need no component state, edit effects or per-cell data bindings.
        // Cell editing is opt-in per column. Only row editing affects its read-only siblings.
        const plainRows = !mergeCellMap.size && !isTree && editType !== "row" && !editedCellKeys.size;
        const prepareColumn = (columnIndex: number, fixed?: "left" | "right") => {
            const column = bottomColumns[columnIndex];
            const isLastColumn = columnIndex === bottomColumns.length - 1
                || (!fixed && fixedRightColumnsIdx.length > 0 && columnIndex === fixedRightColumnsIdx[0] - 1);
            const style = {
                width: px(gridTemplateColumns[columnIndex]),
                left: fixed === "left" ? px(stickyLeftOffsets[columnIndex]) : undefined,
                right: fixed === "right" ? px(stickyRightOffsets[columnIndex]) : undefined,
            };
            const align = Array.isArray(column.align) ? column.align[1] : column.align ?? "left";
            const custom = !!column.render;
            const canRender = !custom || (indexedRows && column.name === SELECTION_COLUMN_NAME) || (!highlightKeyword && !rowSelection && !isExpansion && !isGrouped
                && column.name !== ROW_NUMBER_COLUMN_NAME);
            const text = plainRows && !column.editRender && align && canRender ? {
                accessor: getDataValueAccessor(column.name),
                style: custom ? style : { ...style, textAlign: align },
                align,
                className: cx(baseCellStyle, custom ? flexCellStyle : directTextCellStyle, fixed ? css`position: sticky;` : css`position: relative;`,
                    getBorderStyle(fixed, isLastColumn), !custom && plainCellPaddingStyle, fixed && fixedCellBgWithRowVar),
            } : undefined;
            return { columnIndex, column, fixed, isLastColumn, style, text, key: makeColumnKey(column.name) };
        };
        const windowColumns = [];
        for (let columnIndex = columnRenderStart; columnIndex <= columnEnd; columnIndex += 1) {
            if (!bottomColumns[columnIndex].fixed) windowColumns.push(prepareColumn(columnIndex));
        }
        const pinnedLeft = fixedLeftColumnsIdx.map(index => prepareColumn(index, "left"));
        const pinnedRight = fixedRightColumnsIdx.map(index => prepareColumn(index, "right"));
        return { windowColumns, pinnedLeft, pinnedRight };
    };

    // ====== 渲染：body ======
    const generateBodyElement = (
        rowRange: [number, number], columnRange: [number, number], padding: VirtualPadding, spacers: ColumnSpacers, rowVersion: object,
        rowElements: Map<number, MountedRow>, columnWindow: object, columnsForWindow: typeof prepareBodyColumns,
    ) => {
        const mergeIntersectsRenderedColumns = (mergeCell: MergeCell) => {
            const mergeEnd = mergeCell.columnIndex + mergeCell.colSpan;
            if (mergeCell.columnIndex <= columnRange[1] && mergeEnd >= columnRange[0]) return true;
            return fixedLeftColumnsIdx.some(index => index >= mergeCell.columnIndex && index <= mergeEnd)
                || fixedRightColumnsIdx.some(index => index >= mergeCell.columnIndex && index <= mergeEnd);
        };

        const getBodyRenderStart = (startRowIndex: number) => {
            let renderStart = startRowIndex;
            const coveringMergeCells = mergeCellsByCoveredRow.get(startRowIndex) ?? [];
            coveringMergeCells.forEach((mergeCell) => {
                if (!mergeIntersectsRenderedColumns(mergeCell)) return;
                renderStart = Math.min(renderStart, mergeCell.rowIndex);
            });
            return renderStart;
        };

        const getBodyColumnRenderStart = (startColumnIndex: number) => {
            let renderStart = startColumnIndex;
            const coveringMergeCells = mergeCellsByCoveredColumn.get(startColumnIndex) ?? [];
            coveringMergeCells.forEach((mergeCell) => {
                const mergeEndRow = mergeCell.rowIndex + mergeCell.rowSpan;
                const intersectsRenderedRows = mergeCell.rowIndex <= rowRange[1] && mergeEndRow >= rowRange[0];
                if (!intersectsRenderedRows) return;
                if (bottomColumns[mergeCell.columnIndex]?.fixed) return;
                renderStart = Math.min(renderStart, mergeCell.columnIndex);
            });
            return renderStart;
        };

        const getBodyTopPaddingCompensation = (renderStart: number, startRowIndex: number) => {
            let offset = 0;
            for (let r = renderStart; r < startRowIndex; r += 1) offset += gridTemplateRows[r];
            return offset;
        };

        const renderStart = getBodyRenderStart(rowRange[0]);
        const columnRenderStart = getBodyColumnRenderStart(columnRange[0]);
        const topPaddingCompensation = getBodyTopPaddingCompensation(renderStart, rowRange[0]);
        let leftPaddingCompensation = 0;
        for (let c = columnRenderStart; c < columnRange[0]; c += 1) {
            if (bottomColumns[c]?.fixed) continue;
            leftPaddingCompensation += gridTemplateColumns[c] ?? 0;
        }
        const bodyLeftSpacer = horizontalSpacer("left", padding.left - leftPaddingCompensation);
        const bodyRows: Child[] = [verticalSpacer("top", padding.top - topPaddingCompensation)];
        const { windowColumns, pinnedLeft, pinnedRight } = columnsForWindow(columnRenderStart, columnRange[1]);
        const keyword = highlightKeyword?.toLowerCase();
        const hasMergeCells = mergeCellMap.size > 0;

        const range = { startIndex: rowRange[0], endIndex: rowRange[1] + 1 };
        const rowIndexOffset = maxDepth + (isFilterEnabled ? 1 : 0) + 1;
        const hasSelection = !!dragRect || committedSelectCells.length > 0;
        const cacheText = resizable && !hasMergeCells && !indexedRows && !isTree && !isGrouped && !isExpansion && !editType;
        const cache = mountedText.current;
        for (const index of cache.keys()) {
            if (!cacheText || index < renderStart || index > rowRange[1]) cache.delete(index);
        }
        for (const index of rowElements.keys()) {
            if (index < renderStart || index > rowRange[1]) rowElements.delete(index);
        }
        for (let rowIndex = renderStart; rowIndex <= rowRange[1]; rowIndex += 1) {
            const retained = rowElements.get(rowIndex);
            if (retained?.window === columnWindow && !hasMergeCells) {
                bodyRows.push(retained.element);
                continue;
            }
            const currentRow = getDisplayRow(rowIndex);
            if (!currentRow) {
                if (indexedRows) {
                    const content = indexedRows.renderPlaceholder
                        ? indexedRows.renderPlaceholder(rowIndex, range)
                        : (rowIndex === range.startIndex || indexedData?.has(rowIndex - 1))
                            ? <span role="status">{messages.common.loading}</span> : null;
                    bodyRows.push(
                        <div key={`placeholder-${rowIndex}`} data-table-row-placeholder={rowIndex}
                            role="row" aria-rowindex={rowIndexOffset + rowIndex}
                            className={placeholderRowStyle} style={{ height: px(indexedHeight), width: px(actualHeight) }}>
                            {content != null && <div key="placeholder-cell" role="gridcell" aria-colindex={1}
                                aria-colspan={Math.max(1, bottomColumns.length)} dir={direction}
                                className={placeholderContentStyle} style={{ width: px(width) }}>
                                {content}
                            </div>}
                        </div>
                    );
                }
                continue;
            }
            if (isGroupRow(currentRow)) {
                bodyRows.push(renderGroupBannerRow(rowIndex, currentRow, columnRange, spacers, rowVersion));
                continue;
            }
            if (isExpandedContentRow(currentRow)) {
                // 展开内容行：单个贴左固定容器，宽度等于视口宽，横向滚动时始终完整可见
                bodyRows.push(
                    <BodyRow
                        key={`table-expanded-row-${String(currentRow.id)}`}
                        data-table-detail=""
                        className={css`overflow: clip;`}
                        style={{ height: px(fixedAxis()?.itemSize ?? gridTemplateRows[rowIndex]), width: px(actualHeight) }}
                        role="row"
                        renderVersion={rowVersion}
                        virtualWindowKey="expanded"
                    >
                        <ExpandedRowContent width={actualHeight} colSpan={bottomColumns.length} direction={direction}>
                            {expandedRowRender?.(currentRow.dataRef.sourceRow)}
                        </ExpandedRowContent>
                    </BodyRow>
                );
                continue;
            }

            const isEditingThisRow = isRowEditMode && currentEditingRowId === (currentRow as T).id;
            const isRowSelected = rowSelection != null && selectedRowIds.has((currentRow as T).id);

            const getRowEditCellProps = (col: ColumnType<T>) => isEditingThisRow ? {
                isRowEditing: true,
                rowSaving: saving,
                rowEditError: errors?.fieldErrors?.[col.name],
                rowEditorValue: editorValues[col.name] ?? null,
                onRowEditorValueChange: (value: unknown) => setColumnValue(col.name, value),
                onRowCancel: cancelRowEdit,
            } : undefined;

            const activeCellProps = (c: number) => anchorCell?.rowId === currentRow.id && anchorCell.columnIndex === c
                ? { id: cellIdPrefix + '-' + rowIndex + '-' + c, ref: activeCellRef } : undefined;
            const cells = new Map<number, Child>();
            const previous = cache.get(rowIndex);
            const plain = cacheText ? new Map<number, TextCell>() : undefined;
            if (plain) cache.set(rowIndex, plain);
            const reuse = hasMergeCells ? undefined : retained?.cells;
            const makeCell = ({ columnIndex, column, fixed, key, style, isLastColumn, text }: (typeof windowColumns)[number]) => {
                const existing = reuse?.get(columnIndex);
                if (existing !== undefined) {
                    const cached = previous?.get(columnIndex);
                    if (cached) plain?.set(columnIndex, cached);
                    cells.set(columnIndex, existing);
                    return existing;
                }
                const currentCellKey = hasMergeCells ? getCellKey(rowIndex, columnIndex) : undefined;
                const isSkipCell = currentCellKey !== undefined && skipCellSet.has(currentCellKey);
                const mergeCell = currentCellKey === undefined ? undefined : mergeCellMap.get(currentCellKey);
                const selection = !hasSelection || (isEditingThisRow && !fixed) ? undefined : getCellSelectionState(rowIndex, columnIndex, mergeCell);
                const values = column.render ? undefined : text?.accessor.getAll(currentRow.dataRef);
                const value = values?.length === 1 ? values[0] : values?.length === 0 ? "" : undefined;
                if (text && (column.render || ((typeof value === "string" || typeof value === "number")
                    && (!keyword || !String(value).toLowerCase().includes(keyword))))) {
                    const active = activeCellProps(columnIndex);
                    const reusable = plain && !fixed && !column.render && !selection && !active;
                    const cached = reusable ? previous?.get(columnIndex) : undefined;
                    if (cached && cached.value === value && cached.name === column.name && cached.className === text.className
                        && cached.width === style.width && cached.align === text.align && cached.direction === direction) {
                        plain?.set(columnIndex, cached);
                        cells.set(columnIndex, cached.element);
                        return cached.element;
                    }
                    const content = column.render
                        ? renderReadOnlyContent({ row: currentRow as T, column, rowIndex, columnIndex, align: text.align, keyword: highlightKeyword })
                        : value as Child;
                    const cell = !selection && !active
                        ? <div key={key} dir={direction} data-col-index={fixed ? undefined : columnIndex}
                            className={text.className} style={text.style} role="gridcell"
                            aria-colindex={columnIndex + 1} aria-selected={false}
                            onMouseDown={onDirectMouseDown} onMouseEnter={onDirectMouseEnter}>{content}</div>
                        : <div key={key} dir={direction} data-col-index={fixed ? undefined : columnIndex}
                            className={selection?.selected && !selection.isAnchor ? cx(text.className, selectedCellStyle) : text.className}
                            style={text.style}
                            role="gridcell" aria-colindex={columnIndex + 1} aria-selected={selection?.selected ?? false}
                            onMouseDown={onDirectMouseDown}
                            onMouseEnter={onDirectMouseEnter}
                            {...active}
                        >{content}{selection?.selected && selectionOutline(selection)}</div>;
                    if (reusable) plain.set(columnIndex, {
                        value: value as string | number, name: column.name, className: text.className,
                        width: style.width, align: text.align, direction, element: cell,
                    });
                    cells.set(columnIndex, cell);
                    return cell;
                }
                const cell = (
                    <TableBodyCell
                        key={key}
                        dir={direction}
                        data-col-index={fixed ? undefined : columnIndex}
                        fixed={fixed}
                        className={fixed && !isSkipCell ? (isEditingThisRow ? fixedCellRowEditBgStyle : fixedCellBgWithRowVar) : undefined}
                        row={currentRow as T}
                        rowIndex={rowIndex}
                        columnIndex={columnIndex}
                        column={column}
                        isSkipCell={isSkipCell}
                        mergeCell={mergeCell}
                        gridTemplateColumns={gridTemplateColumns}
                        gridTemplateRows={gridTemplateRows}
                        editType={editType}
                        isLastColumn={isLastColumn}
                        isEdited={editedCellKeys.size > 0 && editedCellKeys.has(makeCellIdentityKey(currentRow.id, column.name))}
                        onCellCommit={handleCellCommit}
                        selection={selection}
                        dataVersion={undoDataVersion}
                        renderVersion={column.name === SELECTION_COLUMN_NAME ? readSelectionRenderVersion() : undefined}
                        tableRenderVersion={rowVersion}
                        highlightKeyword={highlightKeyword}
                        activeOccurrenceInCell={activeMatchMeta?.rowIndex === rowIndex && activeMatchMeta?.columnIndex === columnIndex ? activeMatchMeta.occurrenceInCell : undefined}
                        onCellMouseDown={isEditingThisRow ? undefined : handleCellMouseDown}
                        onCellMouseEnter={isEditingThisRow ? undefined : handleCellMouseEnter}
                        style={style}
                        {...activeCellProps(columnIndex)}
                        {...getTreeCellProps(currentRow, columnIndex)}
                        {...getRowEditCellProps(column)}
                        {...getCellNavProps(rowIndex, columnIndex)}
                    />
                );
                cells.set(columnIndex, cell);
                return cell;
            };

            const rowHeight = fixedAxis()?.itemSize ?? gridTemplateRows[rowIndex];
            // Build once so evaluating row children cannot recreate cells or invoke renderers again.
            const leftCells = pinnedLeft.map(makeCell);
            const centerCells = windowColumns.map(makeCell);
            const rightCells = pinnedRight.map(makeCell);
            const rowElement = (
                <BodyRow
                    key={makeRowKey((currentRow as T).id)}
                    // 数据行在 DOM 中的定位锚点（供测试与使用方的自动化脚本使用）
                    data-row-index={rowIndex}
                    aria-rowindex={rowIndexOffset + rowIndex}
                    aria-busy={isEditingThisRow && saving || undefined}
                    data-table-row-editing={isEditingThisRow || undefined}
                    role="row"
                    aria-selected={rowSelection ? isRowSelected : undefined}
                    className={cx.call(undefined, isEditingThisRow ? rowEditingRowStyle : undefined,
                        // 可点击示能只给真正可点的数据行：编辑态的行此时不响应行点击
                        hasRowEvents && !isEditingThisRow ? clickableRowStyle : undefined,
                        isRowSelected ? selectedRowStyle : undefined,
                    )}
                    style={{
                        height: px(rowHeight),
                        "--rc-table-row-line-height": `${rowHeight}px`,
                        width: px(actualHeight),
                        ...(isRowSelected ? { [ROW_BG_VAR]: token['row-selection']['background-color-selected'] } : null)
                    } as CSSProperties & Record<`--${string}`, string | number>}
                    {...getRowEventProps(currentRow as T, rowIndex, isEditingThisRow)}
                    renderVersion={rowVersion}
                    virtualWindowKey={`${columnRenderStart}:${columnRange[0]}:${columnRange[1]}`}
                >
                    {isEditingThisRow && <div key="edit-border" className={rowEditBorderOverlayStyle} aria-hidden />}
                    {leftCells}
                    {bodyLeftSpacer}
                    {centerCells}
                    {spacers.rightSpacer}
                    {rightCells}
                    {isEditingThisRow && (
                        <div
                            key="edit-actions"
                            dir={direction}
                            className={rowEditActionsWrapperStyle}
                            // Keep controls after the editors in DOM/Tab order.
                            // actualHeight is the resolved sum of column widths
                            // (the legacy name for row inline width, not viewport
                            // width or block height). The zero-width RTL anchor
                            // starts at physical left without altering cell widths;
                            // its inline-end sticky constraint then tracks that edge.
                            style={direction === 'rtl' ? { marginLeft: px(-actualHeight) } : undefined}
                        >
                            <div
                                key="controls"
                                className={rowEditActionsInnerStyle}
                                data-table-row-edit-actions=""
                                onMouseDown={e => e.stopPropagation()}
                                onKeyDown={event => {
                                    // Native button activation still runs; its
                                    // Enter/Space must not trigger grid shortcuts.
                                    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
                                }}
                            >
                                <Button key="commit"
                                    type="button"
                                    appearance="primary"
                                    size={rowEditActionSizes[size]}
                                    disabled={saving}
                                    onClick={commitRowEdit}
                                >
                                    {saving ? messages.common.loading : messages.common.confirm}
                                </Button>
                                <Button key="cancel"
                                    type="button"
                                    appearance="outlined"
                                    size={rowEditActionSizes[size]}
                                    disabled={saving}
                                    onClick={cancelRowEdit}
                                >
                                    {messages.common.cancel}
                                </Button>
                            </div>
                        </div>
                    )}
                </BodyRow>
            );
            rowElements.set(rowIndex, { element: rowElement, cells, window: columnWindow });
            bodyRows.push(rowElement);
        }

        bodyRows.push(verticalSpacer("bottom", padding.bottom));
        return bodyRows;
    };

    // ====== 底部汇总 / 合计行 ======
    const { generateSummaryElement } = useSummary<T>({
        showSummary, summaryRowHeight, rows, bottomColumns,
        fixedLeftColumnsIdx, fixedRightColumnsIdx, gridTemplateColumns,
        stickyLeftOffsets, stickyRightOffsets, actualHeight,
        selectionColumnName: SELECTION_COLUMN_NAME,
        get renderVersion() { return virtualRenderVersion(); }, direction
    });

    // ====== 渲染：过滤栏单元格 ======
    const renderFilterCell = (columnIndex: number, fixed?: "left" | "right") => {
        const column = bottomColumns[columnIndex];
        const canFilter = column?.filterable !== false;
        const keyword = column ? (filterKeywordMap[column.name] ?? ""): "";
        return (
            <div
                key={`table-filter-cell-${columnIndex}`}
                dir={direction}
                className={cx.call(undefined, css`
                    display: inline-flex;
                    align-items: center;
                    box-sizing: border-box;
                    vertical-align: top;
                    height: 100%;
                    padding: ${token['filter-cell'].padding};
                    background-color: ${token.header['background-color']};
                `, fixed && css`
                    position: sticky;
                    z-index: 11;
                `, columnIndex === bottomColumns.length - 1 ? filterCellBottomOnlyShadow : filterCellBorderShadow,
                filterCellClassName, column?.filterCellClassName)}
                style={{
                    width: px(gridTemplateColumns[columnIndex]),
                    left: px(fixed === "left" ? stickyLeftOffsets[columnIndex] : undefined),
                    right: px(fixed === "right" ? stickyRightOffsets[columnIndex] : undefined)
                }}
                role="gridcell"
                aria-colindex={columnIndex + 1}
            >
                {canFilter ? (
                    column?.filterEditor
                        ? column.filterEditor({
                            column, columnIndex, value: keyword,
                            onValueChange: (nextValue) => handleFilterValueChange(columnIndex, nextValue)
                        })
                        : renderDefaultFilterEditor
                            ? renderDefaultFilterEditor({
                                column, columnIndex, value: keyword,
                                onValueChange: (nextValue) => handleFilterValueChange(columnIndex, nextValue)
                            })
                            : null
                ): null}
            </div>
        );
    };

    // ====== 渲染：表头 ======
    type HeaderWindow = Map<number, Child>;
    const generateHeaderElement = (previous: HeaderWindow, next: HeaderWindow, columnRange: [number, number], leftPadding: number, { leftSpacer, rightSpacer }: ColumnSpacers, rowVersion: object) => {
        const getMergeCell = (cell?: HeaderCellType<T> | null) => cell
            ? { rowIndex: cell.rowIndex, columnIndex: cell.columnIndex, rowSpan: cell.rowSpan, colSpan: cell.colSpan }
            : undefined;

        const getBottomBorderStyle = (rowIndex: number, maxRowIndex: number) =>
            rowIndex === maxRowIndex
                ? css`box-shadow: inset 0 -1px 0 ${token.root["border-color"]};`
                : "";

        const getHeaderRowRenderStart = (rowIndex: number, startColumnIndex: number) => {
            const originIndex = headerCellOriginByRow[rowIndex]?.[startColumnIndex] ?? -1;
            if (originIndex < 0 || originIndex >= startColumnIndex) return startColumnIndex;
            const originCell = headerCells[rowIndex]?.[originIndex] ?? null;
            return originCell?.fixed ? startColumnIndex : originIndex;
        };

        const getHeaderRowLeftPaddingCompensation = (renderStart: number, startColumnIndex: number) => {
            let offset = 0;
            for (let c = renderStart; c < startColumnIndex; c += 1) {
                const column = bottomColumns[c];
                if (column?.fixed === "left" || column?.fixed === "right") continue;
                offset += gridTemplateColumns[c];
            }
            return offset;
        };

        const nodeRows: Child[] = [];

        for (let r = 0; r < maxDepth; r += 1) {
            const renderStart = getHeaderRowRenderStart(r, columnRange[0]);
            const leftPaddingCompensation = getHeaderRowLeftPaddingCompensation(renderStart, columnRange[0]);

            const makeHeaderCell = (columnIndex: number, extraClassName?: string, extraStyle?: CSSProperties) => {
                const index = r * bottomColumns.length + columnIndex;
                const retained = previous.get(index);
                if (retained !== undefined) {
                    next.set(index, retained);
                    return retained;
                }
                const cell = headerCells[r]?.[columnIndex] ?? null;
                const isSkipCell = cell === null;
                const isLeafColumn = !cell?.column?.children?.length;
                const colResizable = cell?.column?.resizable;
                const showResizeHandle = (resizable || colResizable === true) && colResizable !== false && !isSkipCell && isLeafColumn;

                const columnName = cell?.column?.name ?? '';

                // 顶层（r=0）父单元格
                // 分组的非第一个子列在 r=0 行是 skip cell（null），向左追溯找到父分组 cell
                const topLevelOrigin = topLevelHeaderCellOriginByColumn[columnIndex] ?? -1;
                const topLevelCell = topLevelOrigin >= 0
                    ? headerCells[0]?.[topLevelOrigin] ?? null
                    : null;
                const topLevelColumnName = topLevelCell?.column?.name ?? '';
                const topLevelFixed = topLevelCell?.fixed;

                // 当前单元格的拖拽 scope：r=0 为顶层（null），r>0 为其父分组名
                const currentScope = r === 0 ? null : topLevelColumnName;

                // 拖拽源：
                //   r=0 非固定非 skip → 顶层列/分组可拖
                //   r=1 非固定非 skip 且父分组有子列 → 组内子列可拖（仅在同一分组内重排）
                const isTopLevelDraggable = draggableColumns && r === 0 && !isSkipCell && !topLevelFixed;
                const isChildDraggable = draggableColumns && r === 1 && !isSkipCell && !topLevelFixed
                    && !!(topLevelCell?.column?.children?.length);

                const isSelectionCol = cell?.column?.name === SELECTION_COLUMN_NAME;
                const selectionHeaderContent = (() => {
                    if (indexedRows || !isSelectionCol || isSkipCell || rowSelection?.type !== 'checkbox') return undefined;
                    return (
                        <div key="select-all" className={selectionCellStyle}>
                            <Checkbox key="selection"
                                checked={isAllSelected}
                                indeterminate={isIndeterminate}
                                aria-label={isAllSelected ? messages.table.deselectAll : messages.table.selectAll}
                                size={size}
                                onCheckedChange={(checked, details) => { if (checked) selectAllRows(details.event); else clearAllRows(details.event); }}
                            />
                        </div>
                    );
                })();

                // Keep span geometry on the live column root, even when its title is reused.
                const mergeCell = getMergeCell(cell);
                const span = mergeCell && !isSkipCell && (mergeCell.colSpan || mergeCell.rowSpan)
                    ? getMergedCellSize({ mergeCell, gridTemplateColumns, gridTemplateRows: headerGridTemplateRows })
                    : undefined;
                const element = (
                    <TableHeaderCell
                        dir={direction}
                        key={`table-header-cell-${r}-${columnIndex}-${columnName}`}
                        className={extraClassName}
                        columnIndex={columnIndex}
                        rowIndex={r}
                        maxRowIndex={maxDepth - 1}
                        column={cell?.column}
                        isSkipCell={isSkipCell}
                        isLastColumn={(() => { const lastIdx = columnIndex + (cell?.colSpan ?? 0); return lastIdx === bottomColumns.length - 1 || (fixedRightColumnsIdx.length > 0 && lastIdx === fixedRightColumnsIdx[0] - 1); })()}
                        mergeCell={mergeCell}
                        fixed={extraStyle?.left != null ? "left" : extraStyle?.right != null ? "right" : undefined}
                        resizeWidth={showResizeHandle ? gridTemplateColumns[columnIndex] : undefined}
                        resizeRange={showResizeHandle ? Math.max(actualHeight, gridTemplateColumns[columnIndex]) : undefined}
                        onResizeReveal={scheduleResizeReveal}
                        onResizeMouseDown={showResizeHandle ? (e) => handleResizeMouseDown(columnIndex, e): undefined}
                        onResizeKeyboard={showResizeHandle ? (delta) => handleResizeKeyDown(columnIndex, delta): undefined}
                        style={{
                            width: px(gridTemplateColumns[columnIndex]),
                            "--table-header-span-width": span && mergeCell?.colSpan ? px(span.width) : "100%",
                            "--table-header-span-height": span && mergeCell?.rowSpan ? px(span.height) : "100%",
                            ...extraStyle,
                        }}
                        dragName={isTopLevelDraggable || isChildDraggable ? columnName : undefined}
                        dragGroup={isChildDraggable ? currentScope : undefined}
                        isSortable={!isSelectionCol && isLeafColumn && !isSkipCell && isSortable(columnName)}
                        animateSort={animateSort}
                        sortState={!isSelectionCol && isLeafColumn && !isSkipCell ? getSortState(columnName): null}
                        onSortClick={!isSelectionCol && isLeafColumn && !isSkipCell && isSortable(columnName) ? (isMulti) => sortFromHeader(columnName, isMulti): undefined}
                        customContent={selectionHeaderContent}
                        renderVersion={rowVersion}
                    />
                );
                next.set(index, element);
                return element;
            };

            const cells: Child[] = [];
            for (let columnIndex = renderStart; columnIndex <= columnRange[1]; columnIndex += 1) {
                if (bottomColumns[columnIndex].fixed === "left" || bottomColumns[columnIndex].fixed === "right") continue;
                cells.push(makeHeaderCell(columnIndex));
            }

            nodeRows.push(
                <BodyRow
                    key={`table-header-row-${r}`}
                    role="row"
                    className={getBottomBorderStyle(r, maxDepth - 1)}
                    style={{ height: px(headerRowHeight), width: px(actualHeight) }}
                    renderVersion={rowVersion}
                    virtualWindowKey={`${renderStart}:${columnRange[0]}:${columnRange[1]}`}
                >
                    {fixedLeftColumnsIdx.map((columnIndex) => makeHeaderCell(
                        columnIndex,
                        css`z-index: 11;`,
                        { left: px(stickyLeftOffsets[columnIndex]) }
                    ))}
                    {horizontalSpacer("left", leftPadding - leftPaddingCompensation)}
                    {cells}
                    {rightSpacer}
                    {fixedRightColumnsIdx.map((columnIndex) => makeHeaderCell(
                        columnIndex,
                        css`z-index: 11;`,
                        { right: px(stickyRightOffsets[columnIndex]) }
                    ))}
                </BodyRow>
            );
        }

        // Share one stacking context so pinned cells at every depth cover scrolling spans.
        const header = (
            <div key="table-header" role="rowgroup"
                className={css`position: sticky; top: 0; z-index: 11;`}
                style={{ width: px(actualHeight) }}
            >
                {nodeRows}
            </div>
        );
        const result: Child[] = [header];
        if (isFilterEnabled) {
            const filterCells: Child[] = [];
            for (let columnIndex = columnRange[0]; columnIndex <= columnRange[1]; columnIndex += 1) {
                if (bottomColumns[columnIndex].fixed === "left" || bottomColumns[columnIndex].fixed === "right") continue;
                filterCells.push(renderFilterCell(columnIndex));
            }
            result.push(
                <BodyRow
                    key="table-header-filter-row"
                    data-table-filter-row=""
                    role="row"
                    className={css`position: sticky; z-index: 10;`}
                    style={{ height: px(filterRowHeight), width: px(actualHeight), top: px(maxDepth * headerRowHeight) }}
                    renderVersion={rowVersion}
                    virtualWindowKey={`${columnRange[0]}:${columnRange[1]}`}
                >
                    {fixedLeftColumnsIdx.map((columnIndex) => renderFilterCell(columnIndex, "left"))}
                    {leftSpacer}
                    {filterCells}
                    {rightSpacer}
                    {fixedRightColumnsIdx.map((columnIndex) => renderFilterCell(columnIndex, "right"))}
                </BodyRow>
            );
        }

        return result;
    };

    const viewRowCount = readIndexedAxis()?.count ?? targetRows.length;
    const readEmptyNode = bind(() => (readIndexedAxis()?.count ?? rows.length) === 0
        ? (empty === undefined ? <Empty /> : empty)
        : null, () => [readIndexedAxis()?.count ?? rows.length, empty]);

    // Budget roughly three quarters of a scrollable viewport per side, bounded even for very narrow columns.
    const columnBuffer = () => {
        const pinned = readFixedLeftWidth() + readFixedRightWidth();
        const count = bottomColumns.length - fixedLeftColumnsIdx.length - fixedRightColumnsIdx.length;
        const extent = actualHeight - pinned;
        if (!smoothWheel || extent <= 0 || count <= 0) return 1;
        return Math.max(1, Math.min(5, Math.round((width - pinned) * count / extent * 0.75)));
    };

    const readWindowRenderer = bind<VirtualWindowProps["renderWindow"]>(() => {
        const rowVersion = virtualRenderVersion();
        const rowElements = new Map<number, MountedRow>();
        // Retain a single plan per renderer, including any leading merged columns.
        let plan: { start: number; end: number; columns: ReturnType<typeof prepareBodyColumns> } | undefined;
        const columnsForWindow = (start: number, end: number) => {
            if (!plan || plan.start !== start || plan.end !== end) {
                plan = { start, end, columns: prepareBodyColumns(start, end) };
            }
            return plan.columns;
        };
        let headers: Child[] = [];
        let mountedHeaders: HeaderWindow = new Map();
        let previousColumns: readonly number[] | undefined;
        return (rowRange, columnRange, windowPadding) => {
            // Rows already span the full width. Only trailing controls need an explicit right gap.
            const padding = { ...windowPadding, left: windowPadding.left - readFixedLeftWidth(), right: windowPadding.right - readFixedRightWidth() };
            const window = [columnRange[0], columnRange[1], padding.left, padding.right];
            const spacers = {
                leftSpacer: horizontalSpacer("left", padding.left),
                rightSpacer: fixedRightColumnsIdx.length > 0 || editType === "row"
                    ? horizontalSpacer("right", padding.right) : null,
            };
            if (!previousColumns || window.some((value, index) => value !== previousColumns?.[index])) {
                previousColumns = window;
                const next: HeaderWindow = new Map();
                headers = generateHeaderElement(mountedHeaders, next, columnRange, padding.left, spacers, rowVersion);
                mountedHeaders = next;
            }
            return [
                indexedRows?.onRangeChange && rowRange[1] >= rowRange[0] && height > reservedTopPx + (showSummary ? summaryRowHeight : 0)
                    ? <ReportRowRange key="table-row-range" startIndex={rowRange[0]} endIndex={rowRange[1] + 1}
                        onChange={indexedRows.onRangeChange} />
                    : null,
                ...headers,
                ...generateBodyElement(rowRange, columnRange, padding, spacers, rowVersion, rowElements, previousColumns, columnsForWindow),
                generateSummaryElement({ columnRange, ...spacers }),
            ].filter(child => child != null && child !== false);
        };
    }, () => [
        virtualRenderVersion(), readDisplayRows(), indexedData, indexedRows, gridTemplateColumns, gridTemplateRows, uniformRows, headerRowHeight,
        filterRowHeight, isFilterEnabled, filterKeywordMap, sortColumns, bottomColumns, showSummary, summaryRowHeight,
        direction, density, locale, selectedRowIds, rowSelection, isAllSelected, isIndeterminate, expandedKeySet,
        currentEditingRowId, editorValues, saving, errors, editingCellPos, undoDataVersion, editedCellKeys,
        anchorCell, committedSelectCells, dragRect, highlightKeyword, activeMatchMeta, treeRowMetaMap, editType,
        mergeCellMap, width, height, reservedTopPx, readFixedLeftWidth(), readFixedRightWidth(),
    ]);

    const renderer = { get renderWindow() { return readWindowRenderer(); } };
    const tableElement = (
        <div
            {...restProps}
            dir={direction}
            ref={interactionRootRef}
            role={restProps.role ?? "grid"}
            tabIndex={restProps.tabIndex ?? 0}
            aria-rowcount={restProps["aria-rowcount"] ?? maxDepth + (isFilterEnabled ? 1 : 0) + viewRowCount + (showSummary ? 1 : 0)}
            aria-colcount={restProps["aria-colcount"] ?? bottomColumns.length}
            onMouseDownCapture={(event) => {
                activateInteraction();
                restProps.onMouseDownCapture?.(event);
            }}
            onPointerDownCapture={(event) => {
                activateInteraction();
                restProps.onPointerDownCapture?.(event);
            }}
            onClickCapture={(event) => {
                activateInteraction();
                restProps.onClickCapture?.(event);
            }}
            onDoubleClickCapture={(event) => {
                activateInteraction();
                restProps.onDoubleClickCapture?.(event);
            }}
            onFocusCapture={(event) => {
                activateInteraction();
                const ElementConstructor = event.currentTarget.ownerDocument.defaultView?.HTMLElement;
                if (ElementConstructor && event.target instanceof ElementConstructor) {
                    tableHandle.rememberFocus(event.target);
                    if (currentEditingRowId != null && event.target.closest('[data-table-row-editing]'))
                        rowEditFocusRef.current = event.target;
                    if (editingCellPos !== null && event.target.closest('[data-table-cell-editing]'))
                        cellEditFocusRef.current = event.target;
                }
                restProps.onFocusCapture?.(event);
            }}
            className={cx.call(undefined, tableRootStyle, densityStyles[density], readEmptyNode() !== null && emptyContainerStyle, restProps.className)}
            data-fixed-left={actualHeight > width && fixedLeftColumnsIdx.length > 0 || undefined}
            data-fixed-right={actualHeight > width && fixedRightColumnsIdx.length > 0 || undefined}
            style={{
                ...(typeof restProps.style === "object" ? restProps.style : {}),
                "--rc-table-fixed-left-width": `${readFixedLeftWidth()}px`,
                "--rc-table-fixed-right-width": `${readFixedRightWidth()}px`,
            } as CSSProperties & Record<`--${string}`, string | number>}
        >
            <RcVirtual
                gridRef={virtualRef}
                data-table-viewport=""
                data-table-sort-viewport={animateSort || undefined}
                smoothWheel={smoothWheel}
                onScrollPositionChange={tableHandle.onScrollPositionChange}
                // Table column indices, fixed left/right and scroll offsets are
                // physical data coordinates. Restore content direction at cell
                // boundaries instead of reversing this geometry in RTL.
                dir="ltr"
                className={css`
                    box-shadow: -1px 0 0 0 ${token.root["border-color"]},
                                0 1px 0 0 ${token.root["border-color"]},
                                1px 0 0 0 ${token.root["border-color"]};
                    box-sizing: border-box;
                    user-select: none;
                `}
                gridTemplateColumns={gridTemplateColumns}
                gridTemplateRows={fixedAxis() ?? gridTemplateRows}
                viewportWidth={width}
                viewportHeight={height}
                reservedTopHeight={reservedTopPx}
                reservedBottomHeight={showSummary ? summaryRowHeight : 0}
                overscanRowCount={indexedRows ? 4 : 2}
                overscanColumnCount={columnBuffer()}
                {...renderer}
            />
            {(animateSort || isTree || isExpansion || isGrouped) && <SortMotion key="sort-motion"
                prepare={prepareRowMotion} top={reservedTopPx} bottom={showSummary ? summaryRowHeight : 0} />}
            {pasteError && <div role="alert" className={feedbackStyle}>{pasteError}</div>}
            {errors && <div role="alert" className={feedbackStyle}>
                {errors.message}
                {Object.entries(errors.fieldErrors ?? {}).map(([name, message]) =>
                    <div key={name}>{columnByName.get(name)?.title ?? name} · {message}</div>)}
            </div>}
            <span ref={filterSizeRef} className={filterSizeProbeStyle} data-table-filter-size="" aria-hidden="true" />
            {() => readEmptyNode() !== null && (
                <div
                    className={emptyBodyStyle}
                    style={{ top: px(reservedTopPx), width: px(width) }}
                    role="status"
                    aria-live="polite"
                >
                    {readEmptyNode()}
                </div>
            )}
            <span className={tableFocusRingStyle} data-table-focus-ring="" aria-hidden="true" />
        </div>
    );
    return <RuntimeDirectionProvider direction={direction}>{tableElement}</RuntimeDirectionProvider>;
}

export default Table;
