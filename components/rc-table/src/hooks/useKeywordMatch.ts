import { bind, useEffect, useLayoutEffect, useRef, useState } from "@crab-dev/aot-dom";
import type { VirtualHandle } from "@crab-dev/rc-virtual";
import type { ColumnType, Row } from "../types.js";
import { isInternalRow } from "../util.js";
import type { InternalExpandedRow, InternalGroupRow } from "../util.js";
import { getDataValueAccessor } from "../valueAccess.js";

interface MatchEntry {
    rowIndex: number
    columnIndex: number
    occurrenceInCell: number
}

interface MatchBucket extends MatchEntry {
    count: number
    endExclusive: number
}

interface MatchNavigation extends MatchEntry {
    keyword: string
    activeMatchIndex: number | undefined
    rowId: Row["id"]
    columnName: string | undefined
    fixed: boolean
    topOffset: number
    leftOffset: number | undefined
}

interface MatchScanResult<T extends Row> {
    keyword: string
    displayRows: Array<T | InternalGroupRow<T> | InternalExpandedRow<T>>
    bottomColumns: ColumnType<T>[]
    skipCellSet: Set<string>
    getCellKey: (rowIndex: number, columnIndex: number) => string
    matchBuckets: MatchBucket[]
    matchCount: number
}

const SYNC_SCAN_CELL_LIMIT = 5_000;
const SCAN_CHUNK_CELL_LIMIT = 1_000;
const SCAN_CHUNK_TIME_BUDGET_MS = 6;

export function useKeywordMatch<T extends Row>({
        highlightKeyword, activeMatchIndex, displayRows, bottomColumns,
        skipCellSet, getCellKey, reservedTopPx, fixedLeftWidth, onMatchCountChange
    }: {
    highlightKeyword?: string
    activeMatchIndex?: number
    displayRows: Array<T | InternalGroupRow<T> | InternalExpandedRow<T>>
    bottomColumns: ColumnType<T>[]
    skipCellSet: Set<string>
    getCellKey: (rowIndex: number, columnIndex: number) => string
    reservedTopPx: number
    fixedLeftWidth: number
    onMatchCountChange?: (count: number) => void
}): {
    virtualRef: import("@crab-dev/aot-dom").Ref<VirtualHandle | null>;
    activeMatchMeta: MatchEntry | null;
} {

    const virtualRef = useRef<VirtualHandle | null>(null);
    // 跨渲染实例：保留实际定位的语义目标，避免刷新后的新扫描对象重复触发滚动。
    const lastNavigationRef = useRef<MatchNavigation | null>(null);

    const readKeyword = bind(() => highlightKeyword?.trim() ?? "", () => [highlightKeyword]);
    const readColumnAccessors = bind(
        () => bottomColumns.map(column => getDataValueAccessor(column.name)),
        () => [bottomColumns]
    );
    const [scanResult, setScanResult] = useState<MatchScanResult<T> | null>(null);

    useLayoutEffect(() => {
        if (!readKeyword()) {
            setScanResult(null);
            return;
        }
        let cancelled = false;
        let timerId: number | null = null;
        const lower = readKeyword().toLowerCase();
        const buckets: MatchBucket[] = [];
        let totalCount = 0;
        let rowIndex = 0;
        let columnIndex = 0;

        const commit = () => {
            if (cancelled) return;
            setScanResult({
                keyword: readKeyword(),
                displayRows,
                bottomColumns,
                skipCellSet,
                getCellKey,
                matchBuckets: buckets,
                matchCount: totalCount,
            });
        };

        const scanNextCell = (): boolean => {
            while (rowIndex < displayRows.length) {
                const row = displayRows[rowIndex];
                if (isInternalRow(row) || bottomColumns.length === 0) {
                    rowIndex += 1;
                    columnIndex = 0;
                    continue;
                }
                if (columnIndex >= bottomColumns.length) {
                    rowIndex += 1;
                    columnIndex = 0;
                    continue;
                }

                const currentColumnIndex = columnIndex;
                const column = bottomColumns[currentColumnIndex];
                columnIndex += 1;
                if (skipCellSet.has(getCellKey(rowIndex, currentColumnIndex))) return true;
                const searchText = column.getSearchText?.(row as T);
                const values = searchText != null
                    ? [searchText]
                    : readColumnAccessors()[currentColumnIndex].getAll((row as T).dataRef);
                let countInCell = 0;
                values.forEach(item => {
                    const text = typeof item === "string" ? item : typeof item === "number" ? String(item): null;
                    if (text == null) return;
                    const normalizedText = text.toLowerCase();
                    let from = 0;
                    while (true) {
                        const idx = normalizedText.indexOf(lower, from);
                        if (idx === -1) break;
                        countInCell += 1;
                        from = idx + lower.length;
                    }
                });
                if (countInCell > 0) {
                    totalCount += countInCell;
                    buckets.push({
                        rowIndex,
                        columnIndex: currentColumnIndex,
                        occurrenceInCell: 0,
                        count: countInCell,
                        endExclusive: totalCount,
                    });
                }
                return true;
            }
            return false;
        };

        const totalCellCount = displayRows.length * bottomColumns.length;
        if (totalCellCount <= SYNC_SCAN_CELL_LIMIT) {
            while (scanNextCell()) { /* 同步小表，保持既有回调时序 */ }
            commit();
            return () => { cancelled = true; };
        }

        const runChunk = () => {
            if (cancelled) return;
            const startedAt = performance.now();
            let processed = 0;
            while (
                processed < SCAN_CHUNK_CELL_LIMIT
                && performance.now() - startedAt < SCAN_CHUNK_TIME_BUDGET_MS
                && scanNextCell()
            ) {
                processed += 1;
            }
            if (rowIndex >= displayRows.length) {
                commit();
            } else {
                timerId = globalThis.setTimeout(runChunk, 0) as unknown as number;
            }
        };
        timerId = globalThis.setTimeout(runChunk, 0) as unknown as number;

        return () => {
            cancelled = true;
            if (timerId != null) globalThis.clearTimeout(timerId);
        };
    }, () => readKeyword() ? [readKeyword(), displayRows, bottomColumns, readColumnAccessors(), skipCellSet, getCellKey] : []);

    const isCurrentScan = scanResult != null
        && scanResult.keyword === readKeyword()
        && scanResult.displayRows === displayRows
        && scanResult.bottomColumns === bottomColumns
        && scanResult.skipCellSet === skipCellSet
        && scanResult.getCellKey === getCellKey;
    const readMatchBuckets = () => isCurrentScan ? scanResult.matchBuckets : [];
    const matchCount = isCurrentScan ? scanResult.matchCount : 0;

    useLayoutEffect(() => {
        if (!readKeyword() || isCurrentScan) onMatchCountChange?.(matchCount);
    }, () => [!readKeyword() || isCurrentScan, matchCount, onMatchCountChange]);

    const readActiveMatchMeta = bind((): MatchEntry | null => {
        if (activeMatchIndex == null || activeMatchIndex < 0 || activeMatchIndex >= matchCount) return null;
        let low = 0;
        const matchBuckets = readMatchBuckets();
        let high = matchBuckets.length - 1;
        while (low < high) {
            const mid = low + Math.floor((high - low) / 2);
            if (matchBuckets[mid].endExclusive > activeMatchIndex) high = mid;
            else low = mid + 1;
        }
        const bucket = matchBuckets[low];
        if (!bucket) return null;
        return {
            rowIndex: bucket.rowIndex,
            columnIndex: bucket.columnIndex,
            occurrenceInCell: activeMatchIndex - (bucket.endExclusive - bucket.count),
        };
    }, () => [activeMatchIndex, scanResult, isCurrentScan, matchCount]);

    useEffect(() => {
        const activeMatchMeta = readActiveMatchMeta();
        if (!activeMatchMeta) {
            const previous = lastNavigationRef.current;
            // 同一搜索刷新期间保留记录；导航意图变化或已完成且无匹配时重置。
            if (isCurrentScan || !readKeyword() || activeMatchIndex == null || activeMatchIndex < 0
                || (previous && (previous.keyword !== readKeyword() || previous.activeMatchIndex !== activeMatchIndex))) {
                lastNavigationRef.current = null;
            }
            return;
        }
        const col = bottomColumns[activeMatchMeta.columnIndex];
        const navigation: MatchNavigation = {
            ...activeMatchMeta,
            keyword: readKeyword(),
            activeMatchIndex,
            rowId: displayRows[activeMatchMeta.rowIndex].id,
            columnName: col?.name,
            fixed: Boolean(col?.fixed),
            topOffset: reservedTopPx,
            leftOffset: col?.fixed ? undefined : fixedLeftWidth,
        };
        const previous = lastNavigationRef.current;
        if (previous
            && previous.keyword === navigation.keyword
            && previous.activeMatchIndex === navigation.activeMatchIndex
            && previous.rowId === navigation.rowId
            && previous.columnName === navigation.columnName
            && previous.rowIndex === navigation.rowIndex
            && previous.columnIndex === navigation.columnIndex
            && previous.occurrenceInCell === navigation.occurrenceInCell
            && previous.fixed === navigation.fixed
            && previous.topOffset === navigation.topOffset
            && previous.leftOffset === navigation.leftOffset
        ) return;
        if (!virtualRef.current) return;
        virtualRef.current.scrollToCell({
            rowIndex: activeMatchMeta.rowIndex,
            columnIndex: col?.fixed ? undefined : activeMatchMeta.columnIndex,
            topOffset: navigation.topOffset,
            leftOffset: navigation.leftOffset,
        });
        lastNavigationRef.current = navigation;
    });

    return { get virtualRef() { return virtualRef; }, get activeMatchMeta() { return readActiveMatchMeta(); } };
}
