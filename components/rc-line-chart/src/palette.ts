import type { LineChartSeries } from './types.js';
import token from './token.js';

export interface LineChartPalette {
    /** 系列按输入顺序取色。局部覆盖保留其余系列的主题色。 */
    series: readonly string[];
    gridline: string;
    baseline: string;
    axisLabel: string;
    canvasBackground: string;
}

const seriesColors = [
    token.palette.series[1].color,
    token.palette.series[2].color,
    token.palette.series[3].color,
    token.palette.series[4].color,
    token.palette.series[5].color,
    token.palette.series[6].color,
    token.palette.series[7].color,
    token.palette.series[8].color,
] as const;

export const MAX_SERIES: number = seriesColors.length;

export const SEMANTIC_LINE_CHART_PALETTE: LineChartPalette = {
    series: seriesColors,
    gridline: token.palette.gridline.color,
    baseline: token.palette.baseline.color,
    axisLabel: token.palette['axis-label'].color,
    canvasBackground: token.palette.canvas['background-color'],
};

export function mergeLineChartPalette(override?: Partial<LineChartPalette>): LineChartPalette {
    if (!override) return SEMANTIC_LINE_CHART_PALETTE;
    return {
        ...SEMANTIC_LINE_CHART_PALETTE,
        ...override,
        series: seriesColors.map((fallback, index) => override.series?.[index] ?? fallback),
    };
}

// 同名系列按出现顺序区分；重排其他系列不会改变图例选择或键盘焦点。
export function computeEntries(series: readonly LineChartSeries[], palette: LineChartPalette): {
    item: LineChartSeries; index: number; key: string; color: string;
}[] {
    const occurrences = new Map<string, number>();
    return series.slice(0, MAX_SERIES).map((item, index) => {
        const occurrence = occurrences.get(item.name) ?? 0;
        occurrences.set(item.name, occurrence + 1);
        return { item, index, key: `${occurrence}:${item.name}`, color: item.color ?? palette.series[index]! };
    });
}
