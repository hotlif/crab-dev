import { css, cx } from "@crab-dev/css";
import { useLocale } from '@crab-dev/rc-config-provider';
import token from "./token.js";
import { MIN_COL_WIDTH } from "./hooks/useColumnResize.js";
import type { Align, ColumnType, MergeCell, Row, SortDirection } from "./types.js";
import { type HTMLAttributes, type DOMEvent, type Child } from "@crab-dev/aot-dom";

import { draggableStyle, sortableRootStyle, titleInnerBaseStyle, sortTitleInnerStyle, sortIconWrapStyle, sortIconIdleStyle, sortIconActiveStyle, sortBadgeStyle, fixedRightSpanStyle, fixedRightSpanWithBottomStyle, skipCellStyle } from "./headerCell.styles.js";
interface TableHeaderCellProps<T extends Row> extends HTMLAttributes<HTMLDivElement> {
    columnIndex: number,
    rowIndex: number,
    maxRowIndex: number,
    column?: ColumnType<T>
    fixed?: "left" | "right"
    mergeCell?: MergeCell
    isSkipCell: boolean
    isLastColumn?: boolean
    resizeWidth?: number
    resizeRange?: number
    onResizeMouseDown?: (e: DOMEvent<HTMLDivElement, MouseEvent>) => void
    onResizeReveal?: (handle: HTMLElement) => void
    onResizeKeyboard?: (delta: number) => void
    dragName?: string
    dragGroup?: string | null
    isSortable?: boolean
    animateSort?: boolean
    sortState?: { direction: SortDirection; priority: number } | null
    onSortClick?: (isMulti: boolean) => void
    /** 自定义单元格内容；非 skip cell 时替换默认的 title/排序渲染 */
    customContent?: Child
    /** 同一轮 Table render 内稳定，用于忽略虚拟横向滚动产生的新事件包装函数。 */
    renderVersion?: object
}


const sortIconStyle = css`
    & > g {
        transform-origin: center;
    }
    &[data-animate] > g {
        transition: opacity ${token.motion.rows.transition}, transform ${token.motion.rows.transition};
    }
    &[data-direction="desc"] > g:last-child { transform: rotate(180deg); }
    & > g[opacity="0"] { transform: scale(0.65); }
    @media (prefers-reduced-motion: reduce) {
        &[data-animate] > g { transition: none; }
    }
`;

function SortIcon({ direction, animateSort }: { direction: SortDirection | null; animateSort?: boolean }): Child {
    const idle = <><path d="m8 9 4-4 4 4"/><path d="m8 15 4 4 4-4"/></>;
    const ascending = <><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></>;
    return (
        <svg
            width="16" height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
            className={cx(sortIconStyle, direction != null && sortIconActiveStyle)}
            data-direction={direction ?? undefined}
            data-animate={animateSort ? "" : undefined}
        >
            <g opacity={direction == null ? 1 : 0}>{idle}</g>
            <g opacity={direction == null ? 0 : 1}>{ascending}</g>
        </svg>
    );
}

function TableHeaderCell<T extends Row>({
    column,
    columnIndex,
    className,
    isSkipCell,
    mergeCell,
    fixed,
    rowIndex,
    maxRowIndex,
    isLastColumn,
    resizeWidth,
    resizeRange,
    onResizeMouseDown,
    onResizeKeyboard,
    onResizeReveal,
    dragName,
    dragGroup,
    isSortable,
    animateSort,
    sortState,
    onSortClick,
    customContent,
    renderVersion: _renderVersion,
    ...restProps
}: TableHeaderCellProps<T>): Child {
    const { messages } = useLocale();

    const getMergedHeaderCellBorderStyle = () => {
        const reachesBottom = rowIndex + (mergeCell?.rowSpan ?? 0) === maxRowIndex;
        if (fixed === 'right') return reachesBottom ? fixedRightSpanWithBottomStyle : fixedRightSpanStyle;
        if (isLastColumn) {
            if (reachesBottom) {
                return css`
                    box-shadow: inset 0 1px 0 ${token.root["border-color"]},
                                inset 0 -1px 0 ${token.root["border-color"]};
                `;
            }
            return css`
                box-shadow: inset 0 1px 0 ${token.root["border-color"]};
            `;
        }
        if (reachesBottom) {
            return css`
                box-shadow: inset 0 1px 0 ${token.root["border-color"]},
                            inset -1px 0 0 ${token.cell.separator["border-color"]},
                            inset 0 -1px 0 ${token.root["border-color"]};
            `;
        }
        return css`
            box-shadow: inset 0 1px 0 ${token.root["border-color"]},
                        inset -1px 0 0 ${token.cell.separator["border-color"]};
        `;
    }

    const renderChildrenElement = () => {
        if (isSkipCell) return null;

        const handleSortKeyDown = (e: DOMEvent<HTMLDivElement, KeyboardEvent>) => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSortClick?.(e.shiftKey); }
        };

        const rawAlign = column?.align;
        const headerAlign: Align = rawAlign
            ? (Array.isArray(rawAlign) ? rawAlign[0] : rawAlign)
            : "left";

        const titleSpanStyle = css`
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            flex: 1;
            min-width: 0;
        `;

        // 使用同一图标槽呈现未排序、升序和降序状态。
        const stableIconEl = isSortable && (
            <span
                className={cx.call(undefined, sortIconWrapStyle, !sortState && sortIconIdleStyle)}
            >
                <SortIcon direction={sortState?.direction ?? null} animateSort={animateSort} />
                {sortState && sortState.priority > 0 && (
                    <span className={sortBadgeStyle}>{sortState.priority}</span>
                )}
            </span>
        );

        const titleElement = (
            <div
                className={cx.call(undefined, titleInnerBaseStyle, isSortable && sortTitleInnerStyle)}
                role={isSortable ? "button" : undefined}
                tabIndex={isSortable ? 0 : undefined}
                onClick={isSortable ? (e) => onSortClick?.(e.shiftKey): undefined}
                onKeyDown={isSortable ? handleSortKeyDown : undefined}
            >
                <span className={titleSpanStyle} title={typeof column?.title === 'string' ? column.title : undefined} style={{ textAlign: headerAlign }}>{column?.title}</span>
                {stableIconEl}
            </div>
        );

        if (mergeCell || customContent !== undefined) {
            return (
                <div
                    className={cx.call(undefined, css`
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: var(--table-header-span-width, 100%);
                        height: var(--table-header-span-height, 100%);
                        box-sizing: border-box;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        background-color: ${token.header['background-color']};
                    `, getMergedHeaderCellBorderStyle())}
                    data-table-span=""
                >
                    {customContent !== undefined ? customContent : titleElement}
                </div>
            );
        }

        return titleElement;
    }

    const isDraggable = dragName != null && !isSkipCell;

    return (
        <div
            className={cx.call(undefined, css`
                display: inline-flex;
                align-items: center;
                box-sizing: border-box;
                vertical-align: top;
                height: 100%;
                color: ${token.header.color};
                font-weight: ${token.header['font-weight']};
            `,
            fixed ? css`position: sticky;` : css`position: relative;`,
            isDraggable && draggableStyle,
            isSortable && sortableRootStyle,

            isSkipCell && skipCellStyle,
            className)}
            data-column-index={columnIndex}
            data-table-column={dragName}
            data-table-group={dragGroup ?? undefined}
            tabIndex={isDraggable ? 0 : undefined}
            aria-keyshortcuts={isDraggable ? "Space Enter ArrowLeft ArrowRight Escape" : undefined}
            {...restProps}
            role={isSkipCell ? undefined : "columnheader"}
            aria-hidden={isSkipCell || undefined}
            aria-colindex={isSkipCell ? undefined : columnIndex + 1}
            aria-sort={isSortable ? (sortState ? (sortState.direction === "asc" ? "ascending" : "descending"): "none"): undefined}
        >
            {renderChildrenElement()}
            {onResizeMouseDown && !isSkipCell && (
                <div key="resize"
                    className={css`
                        position: absolute;
                        right: 0;
                        top: 0;
                        height: 100%;
                        width: ${token['resize-handle'].width};
                        cursor: col-resize;
                        touch-action: none;
                        z-index: 1;
                        &::after {
                            content: '';
                            position: absolute;
                            top: 0;
                            bottom: 0;
                            right: 0;
                            width: ${token['resize-handle'].indicator.width};
                            background-color: ${token['resize-handle'].color};
                            opacity: 0;
                            transform: scaleY(.4);
                            transition: ${token['resize-handle'].indicator.transition};
                        }
                        &:hover:not([data-resize-released])::after, &:focus-visible::after, &[data-resizing]::after {
                            opacity: 1;
                            transform: scaleY(1);
                        }
                        @media (prefers-reduced-motion: reduce) {
                            &::after { transition: none; }
                        }
                        &:focus-visible {
                            outline: ${token.root["outline-width-focus"]} solid ${token.root["outline-color-focus"]};
                            outline-offset: calc(-1 * ${token.root["outline-width-focus"]});
                        }
                    `}
                    onMouseDown={onResizeMouseDown}
                    onPointerEnter={event => event.currentTarget.removeAttribute('data-resize-released')}
                    onPointerDown={event => {
                        if (event.isPrimary && event.button === 0) onResizeMouseDown(event);
                    }}
                    role="separator"
                    aria-orientation="vertical"
                    aria-valuemin={Math.min(MIN_COL_WIDTH, resizeWidth ?? MIN_COL_WIDTH)}
                    aria-valuemax={resizeRange}
                    aria-valuenow={resizeWidth}
                    aria-valuetext={resizeWidth !== undefined ? resizeWidth + " px" : undefined}
                    onFocus={event => {
                        if (!fixed && event.currentTarget.matches(':focus-visible')) onResizeReveal?.(event.currentTarget);
                    }}
                    aria-label={messages.table.resizeColumn(typeof column?.title === 'string' ? column.title : messages.table.currentColumn)}
                    tabIndex={0}
                    onKeyDown={(event) => {
                        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                        event.preventDefault();
                        event.stopPropagation();
                        const step = event.shiftKey ? 1 : 10;
                        onResizeKeyboard?.(event.key === "ArrowLeft" ? -step : step);
                        if (!fixed) onResizeReveal?.(event.currentTarget);
                    }}
                    onDragStart={e => e.stopPropagation()}
                />
            )}
        </div>
    )
}

export default TableHeaderCell;
