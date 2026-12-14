/**
 * 柱几何过渡动画。
 *
 * 纯函数部分（easing / 单帧采样）不依赖组件运行时与 DOM，便于独立单测；
 * hook 部分用 requestAnimationFrame 驱动，每帧重算显示几何并触发重渲染，
 * 由 rc-canvas 的 Rect（props 变化即刷新绘制命令）落到一次 GPU 重绘。
 *
 * 生长统一公式：每根柱的上边 y 与高度 height 同时从「起点」补间到「终点」。
 * - 入场：起点 = 基线（y = zeroY, height = 0），柱从零值线生长到目标高度；
 * - 数据更新：起点 = 上一帧显示几何，柱从旧几何平滑补间到新几何。
 * 该式对分组 / 堆叠、正 / 负值一致成立（负值段的 y、height 同样朝基线收缩）。
 *
 * 补间与错峰只响应数据形态变化（数值更新 / 系列显隐）；画布 width / height
 * 变化视为容器 resize，直接同步终态——尺寸跟随不是数据变化，若走补间会让
 * 画面呈现自左向右的波浪式重排（错峰）与追赶容器的橡皮筋迟滞。
 *
 * 类目错峰只用于分组 / 单系列（`staggered`，涌现次序呼应「类目间对比」的语义）；
 * 堆叠表达的是整体的构成结构，逐类目涌现会呈现为整面「自左向右扫动」，与语义
 * 冲突，因此堆叠模式关闭错峰、全类目同步生长。
 */

import { useCell, useEffect, useLayoutEffect, useRef } from '@crab-dev/aot-dom';
import { useMediaQuery } from '@crab-dev/rc-hooks';
import type { BarRect, ChartOrientation } from '../layout.js';

/** 入场 / 更新的基准时长（ms） */
const DURATION = 600;
/** 每类目错峰延迟（ms），形成自左向右的涌现（仅 staggered 模式，堆叠不错峰） */
const STAGGER = 50;
/** 错峰总量上限（ms）：类目多时压缩每档延迟，避免整体过长 */
const MAX_TOTAL_STAGGER = 300;

export interface BarGeom {
    x: number;
    y: number;
    width: number;
    height: number;
}

/** ease-out-cubic：起步快、收尾稳，符合「物体落定」的物理直觉 */
export function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
}

export function barKey(bar: { categoryIndex: number; seriesIndex: number }): string {
    return `${bar.categoryIndex}-${bar.seriesIndex}`;
}

/** 每类目错峰后的实际档距（ms） */
export function staggerStep(categoryCount: number): number {
    return Math.min(STAGGER, MAX_TOTAL_STAGGER / Math.max(1, categoryCount));
}

/** 动画总跨度（ms）：最后一个错峰档的柱走完 DURATION 的时刻 */
export function totalSpan(categoryCount: number, stagger: number): number {
    return DURATION + Math.max(0, categoryCount - 1) * stagger;
}

/** 某根柱在 elapsed 时刻的 eased 进度（含类目错峰），钳制到 [0, 1] */
export function barProgress(categoryIndex: number, elapsed: number, stagger: number): number {
    const t = (elapsed - categoryIndex * stagger) / DURATION;
    return easeOutCubic(Math.min(1, Math.max(0, t)));
}

/** 入场缺省起点：贴在零值基线上的零厚矩形（沿值轴生长，类目轴方向取终值） */
export function baselineGeom(bar: BarRect, zeroPos: number, orientation: ChartOrientation): BarGeom {
    return orientation === 'horizontal'
        ? { x: zeroPos, y: bar.y, width: 0, height: bar.height }
        : { x: bar.x, y: zeroPos, width: bar.width, height: 0 };
}

/**
 * 采样某一帧的显示几何：从 fromMap 补间到 target。
 * 缺省起点为基线零厚（类目轴方向取终值），因此入场只沿值轴生长；
 * 数据更新 / 系列显隐时四个字段全补间，柱在类目轴方向也平滑重排。
 */
export function sampleBars(
    target: BarRect[],
    fromMap: Map<string, BarGeom>,
    zeroPos: number,
    orientation: ChartOrientation,
    elapsed: number,
    stagger: number,
): BarRect[] {
    return target.map(bar => {
        const e = barProgress(bar.categoryIndex, elapsed, stagger);
        const from = fromMap.get(barKey(bar)) ?? baselineGeom(bar, zeroPos, orientation);
        return {
            ...bar,
            x: from.x + (bar.x - from.x) * e,
            y: from.y + (bar.y - from.y) * e,
            width: from.width + (bar.width - from.width) * e,
            height: from.height + (bar.height - from.height) * e,
        };
    });
}

/** 几何签名：仅当柱的位置 / 尺寸实际改变时才重启动画 */
function signature(bars: BarRect[], zeroPos: number): string {
    let s = `${zeroPos}`;
    for (const b of bars) s += `|${b.categoryIndex}:${b.seriesIndex}:${b.x}:${b.y}:${b.width}:${b.height}`;
    return s;
}

function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined'
        && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface BarTransitionOptions {
    /** 零值基线在值轴方向上的坐标 */
    zeroPos: number;
    orientation: ChartOrientation;
    categoryCount: number;
    animate: boolean;
    /** 画布宽度：变化视为容器 resize，直接同步终态而非补间 */
    width: number;
    /** 画布高度：同 width，变化即 resize */
    height: number;
    /** width="auto" 首测完成前为 false：入场待命，测定后再从真实布局的基线生长 */
    ready?: boolean;
    /** 是否按类目错峰（自左向右涌现），默认 true；堆叠模式应传 false 同步生长 */
    staggered?: boolean;
}

/**
 * 返回当前帧应渲染的柱几何。`animate` 关闭或系统偏好「减弱动态」时直接返回终态。
 */
export function useBarTransition(readBars: () => BarRect[], readOptions: () => BarTransitionOptions): () => BarRect[] {
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

    // 首帧即为基线态，避免「先闪终态再回落」；reduce / 关闭动画时直接终态
    const [display, setDisplay] = useCell<BarRect[]>(() => {
        const bars = readBars();
        const { animate, zeroPos, orientation } = readOptions();
        return animate && !prefersReducedMotion()
            ? bars.map(b => ({ ...b, ...baselineGeom(b, zeroPos, orientation) }))
            : bars;
    });

    // 可变实例状态 ref：rAF 句柄，跨渲染持有、不应触发重渲染
    const rafRef = useRef(0);
    // 可变实例状态 ref：当前帧显示几何，供动画被打断时作为新起点续接
    const displayRef = useRef<BarRect[]>(display());
    // 可变实例状态 ref：上次 target 签名，用于判定是否需要重启动画
    const sigRef = useRef<string>('');
    // 可变实例状态 ref：上次画布尺寸，区分「容器 resize」与「数据变化」
    const sizeRef = useRef<{ width: number; height: number } | null>(null);

    useLayoutEffect(() => {
        const bars = readBars();
        const { zeroPos, orientation, categoryCount, animate, width, height, ready = true, staggered = true } = readOptions();
        // 宽度未测定（width="auto" 首测前）：不消费入场，避免动画在回退宽度下启动
        // 后立刻被真实宽度打断、从错误布局的中间几何滑移过去
        if (!ready) return;

        const sig = signature(bars, zeroPos);
        const resized = sizeRef.current !== null
            && (sizeRef.current.width !== width || sizeRef.current.height !== height);
        sizeRef.current = { width, height };

        const isFirst = sigRef.current === '';

        // resize 直接落终态：柱即时跟随新布局，补间 / 错峰只留给数据变化
        if (!animate || reducedMotion() || prefersReducedMotion() || resized) {
            cancelAnimationFrame(rafRef.current);
            sigRef.current = sig;
            // Layout may return an equivalent new array on every render. Avoid
            // scheduling another render once both geometry and values are final.
            if (signature(displayRef.current, zeroPos) !== sig || bars.some((bar, index) =>
                bar.value !== displayRef.current[index]?.value || bar.dataEnd !== displayRef.current[index]?.dataEnd)) {
                displayRef.current = bars;
                setDisplay(bars);
            }
            return;
        }
        if (sig === sigRef.current) return;
        sigRef.current = sig;

        // 首次入场从基线生长；后续更新从当前显示几何补间
        const fromMap = new Map<string, BarGeom>();
        if (!isFirst) {
            for (const b of displayRef.current) {
                fromMap.set(barKey(b), { x: b.x, y: b.y, width: b.width, height: b.height });
            }
        }

        const stagger = staggered ? staggerStep(categoryCount) : 0;
        const span = totalSpan(categoryCount, stagger);
        const start = performance.now();

        cancelAnimationFrame(rafRef.current);
        const tick = () => {
            const elapsed = performance.now() - start;
            if (elapsed >= span) {
                displayRef.current = bars;
                setDisplay(bars); // 精确落到终态，消除累计误差
                return;
            }
            const sampled = sampleBars(bars, fromMap, zeroPos, orientation, elapsed, stagger);
            displayRef.current = sampled;
            setDisplay(sampled);
            rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
    }, () => {
        const { zeroPos, orientation, categoryCount, animate, width, height, ready, staggered } = readOptions();
        return [readBars(), zeroPos, orientation, categoryCount, animate, width, height, ready, staggered, reducedMotion()];
    });

    // 卸载时停止动画，并重置签名与尺寸记录：重挂载即视作
    // 全新入场。否则签名去重会拦下重挂后的 effect，而 rAF 已在卸载时取消——
    // 动画永不启动，画面停留在基线零厚（空白），直到下一次数据变化
    useEffect(() => () => {
        cancelAnimationFrame(rafRef.current);
        sigRef.current = '';
        sizeRef.current = null;
    }, []);

    return display;
}
