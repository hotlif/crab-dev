import type { VirtualAxis } from "../types.js";

interface VirtualItemParamType {

    /**
     * 可视窗口高度
     */
    viewportHeight: number,

    /**
     * 可视窗口宽度
     */
    viewportWidth: number,

    /**
     * 当前滚动估计左边的位置
     */
    currentScrollPositionLeft: number

    /**
     * 当前滚动距离顶部的位置
     */
    currentScrollPositionTop: number

    /**'
     * 定义网格列的宽度信息
     */
    gridTemplateColumns: VirtualAxis

    /**
     * 定义网格列的高度信息
     */
    gridTemplateRows: VirtualAxis

    /** 滚动容器内、不属于数据行的顶部常驻内容高度 */
    reservedTopHeight?: number

    /** 滚动容器内、不属于数据行的底部常驻内容高度 */
    reservedBottomHeight?: number

    /** 可视范围上下额外渲染的行数 */
    overscanRowCount?: number

    /** 可视范围左右额外渲染的列数 */
    overscanColumnCount?: number

    /** Scroll position used to select the last column window. */
    columnWindowAnchor?: number
    rowWindowAnchor?: number

}

export interface VirtualAxisMetrics {
    count: number
    cumulativeEnds: number[]
    totalSize: number
    uniformSize: number | null
    /** Distance between consecutive item starts on a uniform axis. */
    stride: number
}

const clampToNonNegativeFinite = (value: number) => {
    if (!Number.isFinite(value)) {
        return 0;
    }
    return Math.max(0, value);
};

const clampScrollPosition = (
    scrollPosition: number,
    totalSize: number,
    viewportSize: number
) => {
    const normalizedScrollPosition = clampToNonNegativeFinite(scrollPosition);
    const normalizedTotalSize = clampToNonNegativeFinite(totalSize);
    const normalizedViewportSize = clampToNonNegativeFinite(viewportSize);
    const maxScrollPosition = Math.max(0, normalizedTotalSize - normalizedViewportSize);

    return Math.min(normalizedScrollPosition, maxScrollPosition);
};

export const createVirtualAxisMetrics = (sizes: VirtualAxis): VirtualAxisMetrics => {
    if (!Array.isArray(sizes)) {
        const count = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(clampToNonNegativeFinite(sizes.count)));
        const uniformSize = clampToNonNegativeFinite(sizes.itemSize);
        const gap = clampToNonNegativeFinite(sizes.gap ?? 0);
        const stride = uniformSize + gap;
        const totalSize = count * uniformSize + Math.max(0, count - 1) * gap;
        return { count, uniformSize, stride, totalSize, cumulativeEnds: [] };
    }
    const cumulativeEnds = new Array<number>(sizes.length);
    let accumulator = 0;
    let uniformSize: number | null = null;
    let isUniform = sizes.length > 0;

    for (let index = 0; index < sizes.length; index += 1) {
        const size = sizes[index];
        const normalizedSize = Number.isFinite(size) && size >= 0 ? size : 0;
        if (index === 0) {
            uniformSize = normalizedSize;
        } else if (normalizedSize !== uniformSize) {
            isUniform = false;
        }
        accumulator += normalizedSize;
        cumulativeEnds[index] = accumulator;
    }

    return {
        count: sizes.length,
        cumulativeEnds: isUniform ? [] : cumulativeEnds,
        totalSize: isUniform ? sizes.length * (uniformSize ?? 0) : accumulator,
        uniformSize: isUniform ? uniformSize : null,
        stride: isUniform ? uniformSize ?? 0 : 0,
    };
};

const lowerBound = (sortedArray: number[], target: number) => {
    let left = 0;
    let right = sortedArray.length;

    while (left < right) {
        const medium = (left + right) >>> 1;
        if (sortedArray[medium] >= target) {
            right = medium;
        } else {
            left = medium + 1;
        }
    }

    return left;
};

const upperBound = (sortedArray: number[], target: number) => {
    let left = 0;
    let right = sortedArray.length;

    while (left < right) {
        const medium = (left + right) >>> 1;
        if (sortedArray[medium] > target) {
            right = medium;
        } else {
            left = medium + 1;
        }
    }

    return left;
};

const getVisibleRangeByBinarySearch = (
    metrics: VirtualAxisMetrics,
    viewportSize: number,
    scrollPosition: number,
    overscanCount: number
): [number, number] => {
    if (metrics.count === 0) {
        return [0, 0];
    }

    const normalizedViewportSize = clampToNonNegativeFinite(viewportSize);
    const normalizedScrollPosition = clampToNonNegativeFinite(scrollPosition);
    const normalizedOverscanCount = Math.floor(clampToNonNegativeFinite(overscanCount));
    const maxIndex = metrics.count - 1;

    let start: number;
    let end: number;
    if (metrics.stride > 0) {
        // A position in a gap belongs to its preceding item until the next item starts.
        start = Math.floor(normalizedScrollPosition / metrics.stride);
        end = Math.max(
            start,
            Math.ceil((normalizedScrollPosition + normalizedViewportSize) / metrics.stride) - 1
        );
    } else if (metrics.uniformSize === 0) {
        start = maxIndex;
        end = maxIndex;
    } else {
        start = upperBound(metrics.cumulativeEnds, normalizedScrollPosition);
        end = lowerBound(metrics.cumulativeEnds, normalizedScrollPosition + normalizedViewportSize);
    }

    if (start > maxIndex) {
        start = maxIndex;
    }

    if (end > maxIndex) {
        end = maxIndex;
    }

    if (end < start) {
        end = start;
    }

    return [
        Math.max(0, start - normalizedOverscanCount),
        Math.min(maxIndex, end + normalizedOverscanCount)
    ];
};

export const getVirtualItemStart = (metrics: VirtualAxisMetrics, index: number) => {
    if (index <= 0 || metrics.count === 0) {
        return 0;
    }
    if (metrics.uniformSize != null) {
        return index >= metrics.count ? metrics.totalSize : index * metrics.stride;
    }
    return metrics.cumulativeEnds[Math.min(index, metrics.cumulativeEnds.length) - 1] ?? 0;
};

export const getVirtualItemEnd = (metrics: VirtualAxisMetrics, index: number) => {
    if (index < 0 || metrics.count === 0) {
        return 0;
    }
    if (metrics.uniformSize != null) {
        return index >= metrics.count - 1 ? metrics.totalSize : index * metrics.stride + metrics.uniformSize;
    }
    return metrics.cumulativeEnds[Math.min(index, metrics.cumulativeEnds.length - 1)] ?? metrics.totalSize;
};

export const getVirtualItemIndex = (metrics: VirtualAxisMetrics, scrollPosition: number) => {
    if (metrics.count === 0) {
        return 0;
    }

    if (metrics.stride > 0) {
        const offset = clampToNonNegativeFinite(scrollPosition);
        return offset < metrics.totalSize ? Math.floor(offset / metrics.stride) : 0;
    }
    const index = upperBound(metrics.cumulativeEnds, scrollPosition);
    // 保持既有 API 语义：若坐标超过末项，回退到第 0 项。
    return index < metrics.count ? index : 0;
};

export const getVirtualItemSize = (metrics: VirtualAxisMetrics, index: number) => {
    if (!Number.isInteger(index) || index < 0 || index >= metrics.count) {
        return 0;
    }
    return metrics.uniformSize ?? getVirtualItemEnd(metrics, index) - getVirtualItemStart(metrics, index);
};

// 按数组引用或等高配置的数值缓存前缀和，滚动时只执行范围查找。
function useAxisMetrics(template: () => VirtualAxis) {
    let previous: VirtualAxis | undefined;
    let metrics: VirtualAxisMetrics | undefined;
    return () => {
        const axis = template();
        if (metrics && previous && (axis === previous || (
            !Array.isArray(axis) && !Array.isArray(previous) && axis.count === previous.count
            && axis.itemSize === previous.itemSize && (axis.gap ?? 0) === (previous.gap ?? 0)
        ))) return metrics;
        previous = axis;
        metrics = createVirtualAxisMetrics(axis);
        return metrics;
    };
}

export function useVirtualRangeReader(options: VirtualItemParamType) {
    const columns = useAxisMetrics(() => options.gridTemplateColumns);
    const rows = useAxisMetrics(() => options.gridTemplateRows);
    return () => computeRange(options, columns(), rows());
}

function computeRange({
    viewportHeight,
    viewportWidth,
    currentScrollPositionTop,
    currentScrollPositionLeft,
    reservedTopHeight = 0,
    reservedBottomHeight = 0,
    overscanRowCount = 0,
    overscanColumnCount = 0,
    columnWindowAnchor,
    rowWindowAnchor,
}: VirtualItemParamType, columnMetrics: VirtualAxisMetrics, rowMetrics: VirtualAxisMetrics) {
    const effectiveScrollPositionLeft = clampScrollPosition(
        currentScrollPositionLeft,
        columnMetrics.totalSize,
        viewportWidth
    );
    const effectiveScrollPositionTop = clampScrollPosition(
        currentScrollPositionTop,
        rowMetrics.totalSize
            + clampToNonNegativeFinite(reservedTopHeight)
            + clampToNonNegativeFinite(reservedBottomHeight),
        viewportHeight
    );

    const getGridColumnsRangeIndex = (): [number, number] => {
        if (columnWindowAnchor !== undefined && columnWindowAnchor !== effectiveScrollPositionLeft) {
            const anchor = clampScrollPosition(columnWindowAnchor, columnMetrics.totalSize, viewportWidth);
            const range = getVisibleRangeByBinarySearch(columnMetrics, viewportWidth, anchor, overscanColumnCount);
            const visibleRight = Math.min(columnMetrics.totalSize, effectiveScrollPositionLeft + clampToNonNegativeFinite(viewportWidth));
            if (getVirtualItemStart(columnMetrics, range[0]) <= effectiveScrollPositionLeft
                && getVirtualItemEnd(columnMetrics, range[1]) >= visibleRight) return range;
        }
        return getVisibleRangeByBinarySearch(
            columnMetrics,
            viewportWidth,
            effectiveScrollPositionLeft,
            overscanColumnCount
        );
    };

    // Sticky bands occupy viewport space but are not part of the data axis.
    const bodyHeight = Math.max(0, viewportHeight - clampToNonNegativeFinite(reservedTopHeight)
        - clampToNonNegativeFinite(reservedBottomHeight));
    const getGridRowsRangeIndex = (): [number, number] => {
        // Recheck coverage after resize or data changes. Never reuse a stale row extent.
        if (rowWindowAnchor !== undefined && rowWindowAnchor !== effectiveScrollPositionTop) {
            const range = getVisibleRangeByBinarySearch(rowMetrics, bodyHeight, rowWindowAnchor, overscanRowCount);
            const bottom = Math.min(rowMetrics.totalSize, effectiveScrollPositionTop + clampToNonNegativeFinite(bodyHeight));
            if (getVirtualItemStart(rowMetrics, range[0]) <= effectiveScrollPositionTop
                && getVirtualItemEnd(rowMetrics, range[1]) >= bottom) return range;
        }
        return getVisibleRangeByBinarySearch(
            rowMetrics,
            bodyHeight,
            effectiveScrollPositionTop,
            overscanRowCount
        );
    };

    return {
        rowRange: getGridRowsRangeIndex(),
        columnRange: getGridColumnsRangeIndex(),
        rowMetrics,
        columnMetrics,
        effectiveScrollPositionTop,
        effectiveScrollPositionLeft
    };
}

/** 公开字段按需读取，已返回的行列区间和尺寸指标保持快照语义。 */
export default function useVirtualItemRange(options: VirtualItemParamType) {
    const read = useVirtualRangeReader(options);
    return {
        get rowRange() { return read().rowRange; },
        get columnRange() { return read().columnRange; },
        get rowMetrics() { return read().rowMetrics; },
        get columnMetrics() { return read().columnMetrics; },
        get effectiveScrollPositionTop() { return read().effectiveScrollPositionTop; },
        get effectiveScrollPositionLeft() { return read().effectiveScrollPositionLeft; },
    };
}
