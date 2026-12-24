import { px } from "../geometry.js";
import { bind, type Child } from "@crab-dev/aot-dom";
import { css, cx } from "@crab-dev/css";

import BodyRow from "../bodyRow.js";
import token from "../token.js";
import type { ColumnType, Row } from "../types.js";

// 底部汇总行整体贴住可视区底部（横向固定列单元格在其内部各自 sticky）
const summaryRowStyle = css`
    position: sticky;
    bottom: 0;
    z-index: 10;
`;

// 汇总单元格：背景与表头一致，加粗以区别于普通数据行
const summaryCellBaseStyle = css`
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    vertical-align: top;
    height: 100%;
    overflow: hidden;
    padding-inline: ${token.summary['padding-inline']};
    background-color: ${token.header['background-color']};
    color: ${token.summary.color};
    font-weight: ${token.summary['font-weight']};
`;

// 固定列汇总单元格：横向 sticky 跟随 X 轴滚动，盖在主体单元格之上
const summaryCellStickyStyle = css`
    position: sticky;
    z-index: 11;
`;

// 顶边（与数据区分隔）+ 右边（列分隔）
const summaryCellBorderStyle = css`
    box-shadow: inset 0 1px 0 ${token.root["border-color"]},
                inset -1px 0 0 ${token.root["border-color"]};
`;
// 最后一列：仅顶边
const summaryCellLastBorderStyle = css`
    box-shadow: inset 0 1px 0 ${token.root["border-color"]};
`;
// 固定右列：右边被自身 sticky 背景覆盖，改用左边分隔
const summaryCellRightFixedBorderStyle = css`
    box-shadow: inset 0 1px 0 ${token.root["border-color"]},
                inset 1px 0 0 ${token.root["border-color"]};
`;

function getSummaryJustify<T extends Row>(column: ColumnType<T>): "center" | "right" | "left" {
    const align = Array.isArray(column.align) ? column.align[1] : column.align;
    return align === "center" ? "center" : align === "right" ? "right" : "left";
}

interface SummaryCellProps {
    columnIndex: number
    width: number
    justifyContent: "center" | "right" | "left"
    direction: 'ltr' | 'rtl'
    fixed?: "left" | "right"
    offset?: number
    borderStyle: string
    content: Child
}

function SummaryCell({
    columnIndex, width, justifyContent, direction, fixed, offset, borderStyle, content
}: SummaryCellProps) {
    return (
        <div
            dir={direction}
            className={cx(summaryCellBaseStyle, borderStyle, fixed && summaryCellStickyStyle)}
            style={{
                width: px(width),
                justifyContent,
                left: px(fixed === "left" ? offset : undefined),
                right: px(fixed === "right" ? offset : undefined)
            }}
            role="gridcell"
            aria-colindex={columnIndex + 1}
        >
            {content}
        </div>
    );
}

export function useSummary<T extends Row>({
        showSummary, summaryRowHeight, rows, bottomColumns,
        fixedLeftColumnsIdx, fixedRightColumnsIdx, gridTemplateColumns,
        stickyLeftOffsets, stickyRightOffsets, actualHeight,
        selectionColumnName, renderVersion, direction
    }: {
    /** Content direction; virtual row geometry remains physical LTR. */
    direction: 'ltr' | 'rtl'
    /** 是否显示汇总行 */
    showSummary: boolean
    /** 汇总行高度 */
    summaryRowHeight: number
    /** 表格全量数据行，供 summaryRender 计算聚合值 */
    rows: T[]
    /** 叶子列 */
    bottomColumns: ColumnType<T>[]
    /** 左 / 右固定列下标 */
    fixedLeftColumnsIdx: number[]
    fixedRightColumnsIdx: number[]
    /** 列宽数组 */
    gridTemplateColumns: number[]
    /** 固定列横向偏移 */
    stickyLeftOffsets: number[]
    stickyRightOffsets: number[]
    /** 行的总宽度 */
    actualHeight: number
    /** 行选择列的列名（该列不渲染汇总内容） */
    selectionColumnName: string
    /** 同一轮 Table render 内保持稳定，供虚拟滚动行 memo 使用。 */
    renderVersion: object
}): {
    generateSummaryElement: ({ columnRange }: {
        columnRange: [number, number];
        leftSpacer: Child;
        rightSpacer: Child;
    }) => Child;
} {

    const readSummaryContents = bind(() => {
        if (!showSummary) return [];
        return bottomColumns.map((column, columnIndex) => column.name === selectionColumnName
            ? null
            : column.summaryRender?.({ column, columnIndex, rows }) ?? null);
    }, () => [showSummary, bottomColumns, selectionColumnName, rows]);

    const renderSummaryCell = (columnIndex: number, fixed?: "left" | "right"): Child => {
        const column = bottomColumns[columnIndex];
        if (!column) return null;
        const isLastColumn = columnIndex === bottomColumns.length - 1
            || (fixedRightColumnsIdx.length > 0 && columnIndex === fixedRightColumnsIdx[0] - 1);
        const borderStyle = fixed === "right"
            ? summaryCellRightFixedBorderStyle
            : isLastColumn ? summaryCellLastBorderStyle : summaryCellBorderStyle;
        return (
            <SummaryCell
                direction={direction}
                key={`table-summary-cell-${columnIndex}`}
                columnIndex={columnIndex}
                width={gridTemplateColumns[columnIndex]}
                justifyContent={getSummaryJustify(column)}
                fixed={fixed}
                offset={fixed === "left" ? stickyLeftOffsets[columnIndex] : fixed === "right" ? stickyRightOffsets[columnIndex] : undefined}
                borderStyle={borderStyle}
                content={() => readSummaryContents()[columnIndex]}
            />
        );
    };

    const generateSummaryElement = ({ columnRange, leftSpacer, rightSpacer }: {
        columnRange: [number, number];
        leftSpacer: Child;
        rightSpacer: Child;
    }): Child => {
        if (!showSummary) return null;
        const mainCells: Child[] = [];
        for (let columnIndex = columnRange[0]; columnIndex <= columnRange[1]; columnIndex += 1) {
            const column = bottomColumns[columnIndex];
            if (!column || column.fixed === "left" || column.fixed === "right") continue;
            mainCells.push(renderSummaryCell(columnIndex));
        }
        return (
            <BodyRow
                key="table-summary-row"
                className={summaryRowStyle}
                style={{ height: px(summaryRowHeight), width: px(actualHeight) }}
                role="row"
                renderVersion={renderVersion}
                virtualWindowKey={`${columnRange[0]}:${columnRange[1]}`}
            >
                {fixedLeftColumnsIdx.map((columnIndex) => renderSummaryCell(columnIndex, "left"))}
                {leftSpacer}
                {mainCells}
                {rightSpacer}
                {fixedRightColumnsIdx.map((columnIndex) => renderSummaryCell(columnIndex, "right"))}
            </BodyRow>
        );
    };

    return { get generateSummaryElement() { return generateSummaryElement; } };
}
