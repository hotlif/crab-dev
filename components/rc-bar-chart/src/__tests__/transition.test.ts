import { flushSync } from '@crab-dev/aot-dom';
import { describe, it, expect, beforeEach, afterEach, mock } from '@crab-dev/wake/test';
import { renderHook } from '@crab-dev/wake/test/dom';
import { easeOutCubic, barProgress, sampleBars, staggerStep, totalSpan, barKey, useBarTransition, type BarGeom, type BarTransitionOptions, } from '../hooks/useBarTransition.js';
import type { BarRect } from '../layout.js';
const bar = (over: Partial<BarRect> = {}): BarRect => ({
    x: 0,
    y: 100,
    width: 20,
    height: 100,
    categoryIndex: 0,
    seriesIndex: 0,
    value: 10,
    dataEnd: 'top',
    ...over,
});
describe('easeOutCubic', () => {
    it('端点固定为 0 与 1', () => {
        expect(easeOutCubic(0)).toBeCloseTo(0);
        expect(easeOutCubic(1)).toBeCloseTo(1);
    });
    it('起步快于收尾（out 缓动）', () => {
        expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
    });
});
describe('barProgress', () => {
    it('elapsed=0 时进度为 0', () => {
        expect(barProgress(0, 0, 50)).toBeCloseTo(0);
    });
    it('超过时长后钳制为 1', () => {
        expect(barProgress(0, 10000, 50)).toBeCloseTo(1);
    });
    it('类目错峰：靠后的类目在同一时刻进度更小', () => {
        const early = barProgress(0, 100, 50);
        const late = barProgress(3, 100, 50);
        expect(early).toBeGreaterThan(late);
    });
});
describe('staggerStep / totalSpan', () => {
    it('类目多时压缩每档错峰，总量有上限', () => {
        expect(staggerStep(2)).toBe(50);
        expect(staggerStep(100)).toBeLessThan(50);
    });
    it('总跨度随类目数增加（含错峰累计）', () => {
        expect(totalSpan(1, 50)).toBeLessThan(totalSpan(5, 50));
    });
});
describe('sampleBars', () => {
    const target = [bar({ categoryIndex: 0, y: 40, height: 160 })];
    it('elapsed=0、无起点：从基线（height=0）生长', () => {
        const [b] = sampleBars(target, new Map(), 200, 'vertical', 0, 50);
        expect(b.height).toBeCloseTo(0);
        expect(b.y).toBeCloseTo(200); // zeroY
    });
    it('时长走完：精确抵达目标几何', () => {
        const [b] = sampleBars(target, new Map(), 200, 'vertical', 10000, 50);
        expect(b.height).toBeCloseTo(160);
        expect(b.y).toBeCloseTo(40);
    });
    it('给定起点几何：从旧几何补间而非基线（数据更新场景）', () => {
        const from = new Map<string, BarGeom>([
            [barKey(target[0]), { x: 0, y: 120, width: 20, height: 80 }],
        ]);
        const [b] = sampleBars(target, from, 200, 'vertical', 0, 50);
        expect(b.y).toBeCloseTo(120);
        expect(b.height).toBeCloseTo(80);
    });
    it('横向位置也补间：系列显隐引起的重排平滑滑动', () => {
        const moved = [bar({ x: 60, width: 24 })];
        const from = new Map<string, BarGeom>([
            [barKey(moved[0]), { x: 0, y: 40, width: 20, height: 160 }],
        ]);
        const [start] = sampleBars(moved, from, 200, 'vertical', 0, 50);
        expect(start.x).toBeCloseTo(0);
        const [end] = sampleBars(moved, from, 200, 'vertical', 10000, 50);
        expect(end.x).toBeCloseTo(60);
        expect(end.width).toBeCloseTo(24);
    });
    it('horizontal 轴向：缺省起点贴零值基线、宽度为 0（沿 x 生长）', () => {
        const hTarget = [bar({ x: 100, y: 30, width: 80, height: 20, dataEnd: 'right' })];
        const [start] = sampleBars(hTarget, new Map(), 100, 'horizontal', 0, 50);
        expect(start.x).toBeCloseTo(100); // zeroPos
        expect(start.width).toBeCloseTo(0);
        expect(start.y).toBeCloseTo(30);
        expect(start.height).toBeCloseTo(20);
        const [end] = sampleBars(hTarget, new Map(), 100, 'horizontal', 10000, 50);
        expect(end.width).toBeCloseTo(80);
    });
    it('透传非几何字段（value / dataEnd / x / width / 下标）', () => {
        const [b] = sampleBars(target, new Map(), 200, 'vertical', 300, 50);
        expect(b.value).toBe(10);
        expect(b.dataEnd).toBe('top');
        expect(b.categoryIndex).toBe(0);
        expect(b.width).toBe(20);
    });
});
describe('useBarTransition（resize 即时同步与 ready 门控）', () => {
    // 手动驱动 rAF：收集回调、cancel 真正移除，验证「resize 后无残留动画帧」
    let rafCallbacks: Map<number, (time: number) => void>;
    let rafId: number;
    beforeEach(() => {
        rafCallbacks = new Map();
        rafId = 0;
        mock.spyOn(globalThis, 'requestAnimationFrame').implement(cb => {
            rafCallbacks.set(++rafId, cb);
            return rafId;
        });
        mock.spyOn(globalThis, 'cancelAnimationFrame').implement(id => {
            rafCallbacks.delete(id);
        });
    });
    afterEach(() => {
        mock.restoreAll();
    });
    const runFrame = () => {
        const cbs = [...rafCallbacks.values()];
        rafCallbacks.clear();
        for (const cb of cbs)
            cb(performance.now());
    };
    /** 宽度 w 下的目标几何：x 随宽度变化，模拟 computeLayout 对 width 的依赖 */
    const barsAt = (w: number): BarRect[] => [bar({ x: w / 10, y: 40, width: 20, height: 160 })];
    const opts = (w: number, over: Partial<BarTransitionOptions> = {}): BarTransitionOptions => ({
        zeroPos: 200,
        orientation: 'vertical',
        categoryCount: 1,
        animate: true,
        width: w,
        height: 320,
        ...over,
    });
    it('入场首帧为基线零厚，动画帧沿值轴生长（x 不滑移）', async () => {
        const { result } = await renderHook(() => useBarTransition(() => barsAt(600), () => opts(600)));
        expect(result.current()[0].height).toBe(0);
        expect(result.current()[0].y).toBe(200);
        flushSync(() => runFrame());
        expect(result.current()[0].x).toBe(60);
        expect(result.current()[0].height).toBeLessThan(160);
    });
    it('宽度变化（容器 resize）：立即同步新布局终态，不补间不错峰', async () => {
        const { result, rerender } = await renderHook(props => useBarTransition(() => barsAt(props.w), () => opts(props.w)), { initialProps: { w: 600 } });
        await rerender({ w: 900 });
        expect(result.current()[0]).toMatchObject({ x: 90, y: 40, width: 20, height: 160 });
        // 入场动画已被取消：不存在把几何拉回旧布局的残留帧
        flushSync(() => runFrame());
        expect(result.current()[0].x).toBe(90);
        expect(result.current()[0].height).toBe(160);
    });
    it('数据变化（宽度不变）：从当前几何补间，柱不瞬移到终态', async () => {
        const { result, rerender } = await renderHook(props => useBarTransition(() => props.bars, () => opts(600)), { initialProps: { bars: [bar({ y: 40, height: 160 })] } });
        await rerender({ bars: [bar({ y: 20, height: 180 })] });
        // 补间分支不同步落终态（首帧尚未执行），区别于 resize 的立即同步
        expect(result.current()[0].height).not.toBe(180);
    });
    it('ready=false 时入场待命；ready=true 后以真实布局从基线生长', async () => {
        const { result, rerender } = await renderHook(props => useBarTransition(() => barsAt(props.w), () => opts(props.w, { ready: props.ready })), { initialProps: { w: 600, ready: false } });
        // 待命：不启动动画
        expect(rafCallbacks.size).toBe(0);
        await rerender({ w: 900, ready: true });
        flushSync(() => runFrame());
        // 从 900 布局的基线生长（x=90），而非从 600 布局的 x=60 滑移过去
        expect(result.current()[0].x).toBe(90);
        expect(result.current()[0].height).toBeLessThan(160);
    });
    /** 两个错峰档位相距最远的类目（0 与 3），categoryCount=4 */
    const spreadBars: BarRect[] = [
        bar({ categoryIndex: 0, x: 10, y: 40, height: 160 }),
        bar({ categoryIndex: 3, x: 90, y: 40, height: 160 }),
    ];
    it('staggered 缺省（分组）：同一时刻靠后类目生长落后（自左向右涌现）', async () => {
        const nowSpy = mock.spyOn(performance, 'now').return(1000);
        const { result } = await renderHook(() => useBarTransition(() => spreadBars, () => opts(600, { categoryCount: 4 })));
        nowSpy.return(1300); // elapsed=300ms，类目 3 错峰 150ms 后仅走了 150ms
        flushSync(() => runFrame());
        expect(result.current()[1].height).toBeLessThan(result.current()[0].height);
    });
    it('staggered=false（堆叠）：全类目同帧同步生长，无错峰', async () => {
        const nowSpy = mock.spyOn(performance, 'now').return(1000);
        const { result } = await renderHook(() => useBarTransition(() => spreadBars, () => opts(600, { categoryCount: 4, staggered: false })));
        nowSpy.return(1300);
        flushSync(() => runFrame());
        expect(result.current()[0].height).toBeGreaterThan(0);
        expect(result.current()[1].height).toBeCloseTo(result.current()[0].height);
    });
    it('卸载后重新挂载：重挂载视作全新入场，动画正常启动而非停留基线空白', async () => {
        const nowSpy = mock.spyOn(performance, 'now').return(1000);
        const first = await renderHook(() => useBarTransition(() => barsAt(600), () => opts(600)));
        await first.unmount();
        expect(rafCallbacks.size).toBe(0);
        const { result } = await renderHook(() => useBarTransition(() => barsAt(600), () => opts(600)));
        // 第一次挂载排的 rAF 已随卸载取消；重挂载后必须重新排帧
        expect(rafCallbacks.size).toBeGreaterThan(0);
        nowSpy.return(1300);
        flushSync(() => runFrame());
        expect(result.current()[0].height).toBeGreaterThan(0);
        expect(result.current()[0].height).toBeLessThan(160);
    });
});
