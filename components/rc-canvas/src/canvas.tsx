import { invalidateTextFonts } from './renderer/text-atlas.js';
import { type CSSProperties, type Child, type RefTarget, mergeRefs, useEffect, useLayoutEffect, useRef, useState } from '@crab-dev/aot-dom';
import { CanvasContext, type CanvasContextValue, type HitEntry } from './context/canvas-context.js';
import { CanvasPaletteContext } from './context/palette-context.js';
import { WebGLRenderer } from './renderer/renderer.js';
import type { DrawCommand, LineCommand } from './renderer/draw-command.js';
import { identityMat3, invertMat3, applyMat3, applyMat3Vector } from './math/matrix.js';
import type { DragMoveEvent } from './drag-types.js';
import { clearColorCache } from './math/color.js';
import {
    DEFAULT_CANVAS_PALETTE,
    canvasPalettesEqual,
    clearCanvasColorResolutionCache,
    mergeCanvasPalette,
    resolveCanvasColor,
    resolveCanvasPalette,
} from './palette.js';
import type { CanvasPalette } from './palette.js';
import { getComposedParentElement, useDevicePixelRatio } from '@crab-dev/rc-hooks/internal';

export interface CanvasProps {
    width?: number;
    height?: number;
    /**
     * 自动填充父容器尺寸（ResizeObserver 驱动）。
     * 开启时 width/height 被忽略；父容器必须有明确的 CSS 尺寸。
     */
    fillParent?: boolean;
    /** 绘图分辨率；默认跟随当前文档的实际 devicePixelRatio，显式值优先。 */
    dpr?: number;
    children?: Child;
    ref?: RefTarget<HTMLCanvasElement>;
    className?: string;
    style?: CSSProperties;
    /**
     * WebGL 绘制层与 Canvas 交互 chrome 的缺省色板。
     * 默认及局部覆盖均以语义令牌为基础并跟随主题；各图元显式颜色 prop 始终优先。
     * 支持 var()/color-mix()/系统色；显式传 DEFAULT_CANVAS_PALETTE 可保留旧版配色。
     */
    palette?: Partial<CanvasPalette>;
    /** 点击空白区域（无命中形状）时触发，常用于取消选中 */
    onEmptyClick?: () => void;
    /** 键盘按下时触发（容器 div 默认 tabIndex=0） */
    onKeyDown?: (e: KeyboardEvent) => void;
    /** 键盘释放时触发 */
    onKeyUp?: (e: KeyboardEvent) => void;
    /**
     * 容器 div 的 tabIndex。消费方在 Canvas 外自建键盘通道
     * （如 aria-hidden 包裹绘制层）时传 -1 将其移出 Tab 流。
     * @default 0
     */
    tabIndex?: number;
    /** 当前命令已完成一次 WebGL 绘制后通知，可用于准备新画面后再切换显示。 */
    onRender?: () => void;
}

/** 是否为需要逐帧重绘的动画命令（当前仅流动虚线 Line：flowSpeed ≠ 0）。 */
function isAnimatedCommand(cmd: Omit<DrawCommand, 'id'>): boolean {
    return cmd.kind === 'line' && !!(cmd as Omit<LineCommand, 'id'>).flowSpeed;
}

/** 字典序比较两个 zIndexPath（与 renderer 保持一致）。 */
function compareZIndexPaths(a: number[], b: number[]): number {
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
        const av = i < a.length ? a[i] : -Infinity;
        const bv = i < b.length ? b[i] : -Infinity;
        if (av !== bv) return av - bv;
    }
    return 0;
}

interface TopHit {
    id: number;
    entry: HitEntry;
}

function collectThemeTargets(element: Element): Element[] {
    const targets: Element[] = [];
    let current: Element | null = element;

    while (current) {
        if (!targets.includes(current)) targets.push(current);
        current = getComposedParentElement(current);
    }

    return targets;
}

const THEME_ATTRIBUTES = ['class', 'style', 'data-theme', 'data-color-scheme', 'data-crab-design'] as const;

function getThemeSnapshot(targets: readonly Element[]): string {
    return JSON.stringify(targets.map(target =>
        THEME_ATTRIBUTES.map(attribute => target.getAttribute(attribute)),
    ));
}

/** 在 hitRegistry 中找 zIndexPath 最大（最顶层）的命中 entry，未命中返回 null。 */
function findTopHit(
    registry: Map<number, HitEntry>,
    cx: number,
    cy: number,
): TopHit | null {
    let topId: number | null = null;
    let topEntry: HitEntry | null = null;
    for (const [id, entry] of registry.entries()) {
        if (!entry.containsPoint(cx, cy)) continue;
        if (topEntry === null || compareZIndexPaths(entry.zIndexPath, topEntry.zIndexPath) > 0) {
            topId = id;
            topEntry = entry;
        }
    }
    return topEntry !== null ? { id: topId!, entry: topEntry } : null;
}

function Canvas({
    width: propWidth,
    height: propHeight,
    fillParent = false,
    dpr,
    children,
    ref: externalRef,
    className,
    style,
    palette,
    onEmptyClick,
    onKeyDown,
    onKeyUp,
    tabIndex = 0,
    onRender,
}: CanvasProps) {
    const notifyRender = () => onRender?.();
    // fillParent 模式下由 ResizeObserver 驱动容器尺寸
    const [containerSize, setContainerSize] = useState({ width: propWidth ?? 0, height: propHeight ?? 0 });
    const effectiveWidth = fillParent ? containerSize.width : (propWidth ?? 0);
    const effectiveHeight = fillParent ? containerSize.height : (propHeight ?? 0);

    // Mutable DOM owner: subscribe in an effect, without reading a ref in render.
    const containerDivRef = useRef<HTMLDivElement | null>(null);
    const observedRatio = useDevicePixelRatio(containerDivRef, () => dpr === undefined);
    const readDpr = () => dpr ?? observedRatio();
    // 首次挂载提供画布尺寸；后续位图尺寸只在绘制任务中更新，避免 DOM 提交先清空可见像素。
    const [initialBitmapSize] = useState(() => ({
        width: Math.round(effectiveWidth * readDpr()),
        height: Math.round(effectiveHeight * readDpr()),
    }));
    // 可变实例状态：将连续测量结果合并到下一次绘制，与重绘一起提交。
    const resizePendingRef = useRef(true);

    // 可变实例状态 ref：持有 <canvas> DOM 节点
    const internalCanvasRef = useRef<HTMLCanvasElement | null>(null);
    // 可变实例状态 ref：持有容器 div，供 portal overlay 使用
    const colorProbeRef = useRef<HTMLSpanElement | null>(null);
    const rawPalette = () => mergeCanvasPalette(palette);
    const paletteKey = () => Object.values(rawPalette()).join('\u0000');
    const [resolvedPalette, setResolvedPalette] = useState<CanvasPalette>(DEFAULT_CANVAS_PALETTE);
    const [paletteRevision, setPaletteRevision] = useState(0);
    // 可变实例状态 ref：持有 WebGLRenderer 实例，跨渲染不触发 rerender
    const rendererRef = useRef<WebGLRenderer | null>(null);
    // 可变实例状态 ref：DrawCommand 队列
    const commandMapRef = useRef<Map<number, DrawCommand>>(new Map());
    // 可变实例状态 ref：ID 单调递增分配器（DrawCommand 与 HitEntry 共用）
    const nextIdRef = useRef(0);
    // 可变实例状态 ref：rAF 句柄
    const rafHandleRef = useRef(0);
    // 可变实例状态 ref：脏标记，命令队列或视图矩阵变更时置 true，tick 渲染后清零
    const dirtyRef = useRef(true);
    // 可变实例状态 ref：动画命令计数（flowSpeed ≠ 0 的 Line），> 0 时渲染循环持续重绘
    const animatedCountRef = useRef(0);
    // 可变实例状态 ref：prefers-reduced-motion 偏好，reduce 时流动动画降级为静态
    const reducedMotionRef = useRef(false);
    // 可变实例状态 ref：commands 版本号，仅 register/update/unregister 时递增
    const commandsVersionRef = useRef(0);
    // 可变实例状态 ref：待上传纹理 / 字形缓存
    const pendingGlyphsRef = useRef<Map<string, { data: Uint8Array; w: number; h: number }>>(new Map());
    const pendingTexturesRef = useRef<Map<string, HTMLImageElement | ImageBitmap>>(new Map());
    // 可变实例状态：按消费者计数，图片或文字更新后及时释放不再使用的纹理。
    const textureReferencesRef = useRef(new Map<string, number>());
    // 可变实例状态 ref：hit-test 注册表
    const hitRegistryRef = useRef<Map<number, HitEntry>>(new Map());
    // 可变实例状态 ref：viewMatrix（world → canvas），由 Viewport 写入，tick 时注入 GPU
    const viewMatrixRef = useRef<Float32Array>(identityMat3());
    // 可变实例状态 ref：viewMatrix 的逆矩阵缓存
    const invViewMatrixRef = useRef<Float32Array | null>(null);
    // 可变实例状态 ref：canvas 事件订阅总线
    const eventBusRef = useRef<Map<string, Set<(e: Event) => void>>>(new Map());
    // 可变实例状态 ref：当前悬停图元的 id，null = 无悬停
    const hoveredIdRef = useRef<number | null>(null);
    // 可变实例状态 ref：pointerdown 时的快照，用于区分 click vs drag
    const clickStateRef = useRef<{
        pointerId: number;
        startLx: number;
        startLy: number;
        hitId: number | null;
    } | null>(null);
    // 可变实例状态 ref：上次 click 的时间/位置（用于 dblclick 检测）
    const lastClickRef = useRef<{ hitId: number; time: number; lx: number; ly: number } | null>(null);
    // 可变实例状态 ref：canvas 逻辑尺寸，供 Minimap / fitView 读取
    const canvasSizeRef = useRef({ width: effectiveWidth, height: effectiveHeight });
    // 可变实例状态 ref：设备像素比，供 Text bitmap 模式光栅化读取。
    // 初值渲染期求值：子组件（Text）的 effect 先于 Canvas 的 effect 执行，
    // 首次生成字形时必须已经拿到正确 dpr。
    const dprRef = useRef(readDpr());
    // Mutable subscription bus: viewport changes do not rerender the component tree.
    const sceneListenersRef = useRef(new Set<() => void>());
    const viewListenersRef = useRef(new Set<() => void>());
    const textListenersRef = useRef(new Set<(reason: 'scale' | 'dpr' | 'fonts') => void>());
    const textTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => {
        const document = containerDivRef.current?.ownerDocument;
        let active = true;
        const refreshFonts = () => {
            if (!active || !document) return;
            invalidateTextFonts(document);
            textListenersRef.current.forEach(listener => listener('fonts'));
        };
        void document?.fonts?.ready.then(refreshFonts);
        document?.fonts?.addEventListener('loadingdone', refreshFonts);
        return () => {
            active = false;
            clearTimeout(textTimerRef.current);
            document?.fonts?.removeEventListener('loadingdone', refreshFonts);
        };
    }, []);
    // 可变实例状态 ref：Viewport 注入的 seekPan 回调
    const seekPanRef = useRef<((panX: number, panY: number) => void) | null>(null);
    const viewportControlsRef = useRef<CanvasContextValue['viewportControlsRef']['current']>(null);
    // 可变实例状态 ref：Viewport 注入的 applyZoom 回调
    const applyZoomRef = useRef<((deltaY: number, pivotX: number, pivotY: number) => void) | null>(null);
    // 可变实例状态 ref：Viewport 注入的 fitView 回调
    const fitViewRef = useRef<((padding?: number) => void) | null>(null);

    const refreshPalette = () => {
        clearColorCache();
        clearCanvasColorResolutionCache(colorProbeRef.current);
        const next = resolveCanvasPalette(rawPalette(), colorProbeRef.current);
        setResolvedPalette(previous => canvasPalettesEqual(previous, next) ? previous : next);
        setPaletteRevision(previous => previous + 1);
        dirtyRef.current = true;
    };

    useLayoutEffect(() => {
        const handleThemeChange = () => refreshPalette();

        refreshPalette();

        const container = containerDivRef.current;
        const themeTargets = container ? collectThemeTargets(container) : [];
        let themeSnapshot = getThemeSnapshot(themeTargets);
        const observer = typeof MutationObserver === 'function'
            ? new MutationObserver(() => {
                const nextSnapshot = getThemeSnapshot(themeTargets);
                if (nextSnapshot === themeSnapshot) return;
                themeSnapshot = nextSnapshot;
                handleThemeChange();
            })
            : null;
        if (container && observer) {
            for (const target of themeTargets) {
                observer.observe(target, {
                    attributes: true,
                    attributeFilter: [...THEME_ATTRIBUTES],
                });
            }
        }

        const mediaQueries = typeof matchMedia === 'function'
            ? [matchMedia('(forced-colors: active)')]
            : [];
        for (const query of mediaQueries) query.addEventListener?.('change', handleThemeChange);

        return () => {
            observer?.disconnect();
            for (const query of mediaQueries) query.removeEventListener?.('change', handleThemeChange);
        };
    }, () => [paletteKey()]);

    // 可变实例状态 ref：当前活跃拖拽状态
    const dragStateRef = useRef<{
        pointerId: number;
        entryId: number;
        startCanvasX: number;
        startCanvasY: number;
        prevCanvasX: number;
        prevCanvasY: number;
        invertedParentMatrix: Float32Array;
        entry: HitEntry;
    } | null>(null);

    // 逻辑坐标计算：通过 getBoundingClientRect 归一化，始终用 canvasSizeRef（fillParent 兼容）
    const toLogical = (e: PointerEvent): { lx: number; ly: number } => {
        const node = internalCanvasRef.current;
        if (!node) return { lx: 0, ly: 0 };
        const { width: w, height: h } = canvasSizeRef.current;
        const rect = node.getBoundingClientRect();
        return {
            lx: (e.clientX - rect.left) * (w / rect.width),
            ly: (e.clientY - rect.top) * (h / rect.height),
        };
    };

    // mount 时初始化 WebGL context、渲染循环和 pointer 事件，unmount 时清理
    useEffect(() => {
        const node = internalCanvasRef.current;
        if (!node) return;
        // preserveDrawingBuffer: true 允许 toDataURL() 在帧结束后读取
        const gl = node.getContext('webgl2', { preserveDrawingBuffer: true });
        if (!gl) {
            console.error('[rc-canvas] WebGL2 is not supported in this environment.');
            return;
        }
        const initializeRenderer = () => {
            if (gl.isContextLost()) return;
            const { width: w, height: h } = canvasSizeRef.current;
            const renderer = new WebGLRenderer(gl, w, h, dprRef.current);
            renderer.reducedMotion = reducedMotionRef.current;
            rendererRef.current = renderer;
            // 上下文恢复后 GPU 资源全部失效，重建当前仍被消费的纹理和字形。
            for (const [key, g] of pendingGlyphsRef.current) renderer.uploadGlyph(key, g.data, g.w, g.h);
            for (const [key, source] of pendingTexturesRef.current) renderer.uploadTexture(key, source);
            dirtyRef.current = true;
        };
        const onContextLost = (event: Event) => {
            event.preventDefault();
            rendererRef.current = null;
            dirtyRef.current = true;
        };
        node.addEventListener('webglcontextlost', onContextLost);
        node.addEventListener('webglcontextrestored', initializeRenderer);
        initializeRenderer();

        // wheel 事件分发给 eventBus 订阅者（Viewport 通过 subscribeCanvasEvent 注册）
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            eventBusRef.current.get('wheel')?.forEach(h => h(e));
        };
        node.addEventListener('wheel', onWheel, { passive: false });

        // prefers-reduced-motion：reduce 时流动虚线降级为静态虚线
        // （渲染循环回到按需模式，renderer 侧将 flowSpeed 视为 0）
        let motionQuery: MediaQueryList | null = null;
        const onMotionChange = () => {
            const reduce = motionQuery?.matches ?? false;
            reducedMotionRef.current = reduce;
            if (rendererRef.current) rendererRef.current.reducedMotion = reduce;
            dirtyRef.current = true;
        };
        if (typeof window.matchMedia === 'function') {
            motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            onMotionChange();
            motionQuery.addEventListener('change', onMotionChange);
        }

        const tick = () => {
            const renderer = rendererRef.current;
            // 存在动画命令且未开启"减弱动态"偏好时持续重绘；否则按脏标记按需渲染
            if (renderer && !gl.isContextLost() && (dirtyRef.current || (animatedCountRef.current > 0 && !reducedMotionRef.current))) {
                if (resizePendingRef.current) {
                    const { width, height } = canvasSizeRef.current;
                    const ratio = dprRef.current;
                    const bitmapWidth = Math.round(width * ratio), bitmapHeight = Math.round(height * ratio);
                    // 写 width/height 会清空 WebGL 绘图缓冲区，即使写入相同值也会清空。
                    // 仅在同一任务即将重绘时调整，保留此前完整画面直到此刻。
                    if (node.width !== bitmapWidth) node.width = bitmapWidth;
                    if (node.height !== bitmapHeight) node.height = bitmapHeight;
                    renderer.resize(width, height, ratio);
                    resizePendingRef.current = false;
                }
                renderer.setViewMatrix(viewMatrixRef.current);
                renderer.render(commandMapRef.current, commandsVersionRef.current);
                if (!gl.isContextLost()) { dirtyRef.current = false; notifyRender(); }
            }
            rafHandleRef.current = requestAnimationFrame(tick);
        };
        rafHandleRef.current = requestAnimationFrame(tick);

        // ─── pointer 事件处理 ────────────────────────────────────────────────

        const onPointerDown = (e: PointerEvent) => {
            if (dragStateRef.current !== null) return;

            const { lx, ly } = toLogical(e);
            const invView = invViewMatrixRef.current;
            const [wx, wy] = invView ? applyMat3(invView, lx, ly) : [lx, ly];
            const result = findTopHit(hitRegistryRef.current, wx, wy);
            const hit = result?.entry ?? null;

            clickStateRef.current = { pointerId: e.pointerId, startLx: lx, startLy: ly, hitId: result?.id ?? null };

            if (!hit) return;
            if (!hit.onDragStart && !hit.onDrag && !hit.onDragEnd) return;

            const inv = invertMat3(hit.parentMatrix);
            if (!inv) return;

            node.setPointerCapture(e.pointerId);

            const prevHoveredId = hoveredIdRef.current;
            if (prevHoveredId !== null) {
                hitRegistryRef.current.get(prevHoveredId)?.onMouseLeave?.({ canvasX: lx, canvasY: ly, nativeEvent: e });
                hoveredIdRef.current = null;
            }

            dragStateRef.current = {
                pointerId: e.pointerId,
                entryId: result!.id,
                startCanvasX: lx,
                startCanvasY: ly,
                prevCanvasX: lx,
                prevCanvasY: ly,
                invertedParentMatrix: inv,
                entry: hit,
            };

            hit.onDragStart?.({ canvasX: lx, canvasY: ly, nativeEvent: e });
        };

        const onPointerMove = (e: PointerEvent) => {
            const { lx, ly } = toLogical(e);
            const drag = dragStateRef.current;

            if (drag && e.pointerId === drag.pointerId) {
                const canvasDx = lx - drag.startCanvasX;
                const canvasDy = ly - drag.startCanvasY;
                const frameDx = lx - drag.prevCanvasX;
                const frameDy = ly - drag.prevCanvasY;
                const invView = invViewMatrixRef.current;
                const [worldDx, worldDy] = invView
                    ? applyMat3Vector(invView, frameDx, frameDy)
                    : [frameDx, frameDy];
                const [localDx, localDy] = applyMat3Vector(drag.invertedParentMatrix, worldDx, worldDy);
                drag.prevCanvasX = lx;
                drag.prevCanvasY = ly;
                const event: DragMoveEvent = {
                    canvasX: lx, canvasY: ly,
                    canvasDx, canvasDy,
                    canvasFrameDx: frameDx,
                    canvasFrameDy: frameDy,
                    localDx, localDy,
                    nativeEvent: e,
                };
                drag.entry.onDrag?.(event);
            } else {
                const invView = invViewMatrixRef.current;
                const [wx, wy] = invView ? applyMat3(invView, lx, ly) : [lx, ly];
                const result = findTopHit(hitRegistryRef.current, wx, wy);
                const newId = result?.id ?? null;
                const prevId = hoveredIdRef.current;
                if (prevId !== newId) {
                    if (prevId !== null) {
                        hitRegistryRef.current.get(prevId)?.onMouseLeave?.({ canvasX: lx, canvasY: ly, nativeEvent: e });
                    }
                    if (newId !== null) {
                        result!.entry.onMouseEnter?.({ canvasX: lx, canvasY: ly, nativeEvent: e });
                    }
                    hoveredIdRef.current = newId;
                }
                node.style.cursor = result?.entry.cursor ?? '';
            }
        };

        const onPointerUp = (e: PointerEvent) => {
            const drag = dragStateRef.current;
            if (drag && e.pointerId === drag.pointerId) {
                const { lx, ly } = toLogical(e);
                dragStateRef.current = null;
                node.style.cursor = '';
                if (e.type !== 'lostpointercapture') node.releasePointerCapture(e.pointerId);
                drag.entry.onDragEnd?.({ canvasX: lx, canvasY: ly, nativeEvent: e });
            }

            // click / dblclick 判断
            const click = clickStateRef.current;
            if (click && e.pointerId === click.pointerId) {
                const { lx, ly } = toLogical(e);
                if (e.type === 'pointerup' && Math.hypot(lx - click.startLx, ly - click.startLy) < 4) {
                    const hit = click.hitId === null ? undefined : hitRegistryRef.current.get(click.hitId);
                    const now = performance.now();
                    const last = lastClickRef.current;
                    const isDbl = last !== null && last.hitId === click.hitId &&
                        (now - last.time) < 300 &&
                        Math.hypot(lx - last.lx, ly - last.ly) < 8;

                    if (isDbl && hit?.onDblClick) {
                        hit.onDblClick({ canvasX: lx, canvasY: ly, nativeEvent: e });
                        lastClickRef.current = null;
                    } else {
                        if (hit?.onClick) {
                            hit.onClick({ canvasX: lx, canvasY: ly, nativeEvent: e });
                        } else if (click.hitId === null) {
                            onEmptyClick?.();
                        }
                        lastClickRef.current = hit?.onDblClick && click.hitId !== null
                            ? { hitId: click.hitId, time: now, lx, ly }
                            : null;
                    }
                } else {
                    lastClickRef.current = null;
                }
                clickStateRef.current = null;
            }
        };

        const onPointerLeave = (e: PointerEvent) => {
            const { lx, ly } = toLogical(e);
            const prevId = hoveredIdRef.current;
            if (prevId !== null) {
                hitRegistryRef.current.get(prevId)?.onMouseLeave?.({ canvasX: lx, canvasY: ly, nativeEvent: e });
                hoveredIdRef.current = null;
                node.style.cursor = '';
            }
        };

        node.addEventListener('pointerdown', onPointerDown);
        node.addEventListener('pointermove', onPointerMove);
        node.addEventListener('pointerup', onPointerUp);
        node.addEventListener('pointercancel', onPointerUp);
        node.addEventListener('lostpointercapture', onPointerUp);
        node.addEventListener('pointerleave', onPointerLeave);

        return () => {
            cancelAnimationFrame(rafHandleRef.current);
            motionQuery?.removeEventListener('change', onMotionChange);
            rendererRef.current?.dispose();
            rendererRef.current = null;
            node.removeEventListener('webglcontextlost', onContextLost);
            node.removeEventListener('webglcontextrestored', initializeRenderer);
            // 挂载副作用仅在实例卸载时清理，此时画布可能仍在 DOM 中。
            // 同步释放上下文配额，避免新缩略图挤掉仍在使用的主画布。
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            node.removeEventListener('wheel', onWheel);
            dragStateRef.current = null;
            clickStateRef.current = null;
            node.removeEventListener('pointerdown', onPointerDown);
            node.removeEventListener('pointermove', onPointerMove);
            node.removeEventListener('pointerup', onPointerUp);
            node.removeEventListener('pointercancel', onPointerUp);
            node.removeEventListener('lostpointercapture', onPointerUp);
            node.removeEventListener('pointerleave', onPointerLeave);
        };
    }, []);

    // 有效尺寸变化时更新 renderer 和 canvasSizeRef / dprRef
    useLayoutEffect(() => {
        canvasSizeRef.current = { width: effectiveWidth, height: effectiveHeight };
        viewListenersRef.current.forEach(listener => listener());
        const dprChanged = dprRef.current !== readDpr();
        dprRef.current = readDpr();
        if (dprChanged) textListenersRef.current.forEach(listener => listener('dpr'));
        resizePendingRef.current = true;
        dirtyRef.current = true;
    }, () => [effectiveWidth, effectiveHeight, readDpr()]);

    // fillParent 模式：ResizeObserver 监听容器 div
    useEffect(() => {
        if (!fillParent) return;
        const div = containerDivRef.current;
        if (!div) return;
        const ro = new ResizeObserver(entries => {
            const entry = entries[0];
            if (!entry) return;
            const { width, height } = entry.contentRect;
            setContainerSize({ width: Math.round(width), height: Math.round(height) });
        });
        ro.observe(div);
        return () => ro.disconnect();
    });

    // 键盘事件：在容器 div 上监听，通过 eventBus 分发，同时调用 prop 回调
    useEffect(() => {
        const div = containerDivRef.current;
        if (!div) return;
        const onKD = (e: KeyboardEvent) => {
            eventBusRef.current.get('keydown')?.forEach(h => h(e));
            onKeyDown?.(e);
        };
        const onKU = (e: KeyboardEvent) => {
            eventBusRef.current.get('keyup')?.forEach(h => h(e));
            onKeyUp?.(e);
        };
        div.addEventListener('keydown', onKD);
        div.addEventListener('keyup', onKU);
        return () => {
            div.removeEventListener('keydown', onKD);
            div.removeEventListener('keyup', onKU);
        };
    }, []);

    // 合并内部 ref 和外部 ref
    const mergedRefCallback = mergeRefs(internalCanvasRef, externalRef);

    // 面向库消费方的稳定化（例外白名单）：ctxValue 只在 mount 时创建一次
    const ctxValueRef = useRef<CanvasContextValue | null>(null);
    if (ctxValueRef.current === null) {
        ctxValueRef.current = {
            resolveColor(css, fallback, field) {
                return resolveCanvasColor(css, colorProbeRef.current, fallback, field);
            },
            register(cmd) {
                const id = nextIdRef.current++;
                commandMapRef.current.set(id, { ...cmd, id } as DrawCommand);
                commandsVersionRef.current++;
                sceneListenersRef.current.forEach(listener => listener());
                dirtyRef.current = true;
                if (isAnimatedCommand(cmd)) animatedCountRef.current++;
                return id;
            },
            update(id, cmd) {
                const prev = commandMapRef.current.get(id);
                commandMapRef.current.set(id, { ...cmd, id } as DrawCommand);
                commandsVersionRef.current++;
                sceneListenersRef.current.forEach(listener => listener());
                dirtyRef.current = true;
                animatedCountRef.current +=
                    (isAnimatedCommand(cmd) ? 1 : 0) - (prev && isAnimatedCommand(prev) ? 1 : 0);
            },
            unregister(id) {
                const prev = commandMapRef.current.get(id);
                commandMapRef.current.delete(id);
                commandsVersionRef.current++;
                sceneListenersRef.current.forEach(listener => listener());
                dirtyRef.current = true;
                if (prev && isAnimatedCommand(prev)) animatedCountRef.current--;
            },
            uploadTexture(key, source) {
                rendererRef.current?.uploadTexture(key, source);
                textureReferencesRef.current.set(key, (textureReferencesRef.current.get(key) ?? 0) + 1);
                pendingTexturesRef.current.set(key, source);
                dirtyRef.current = true;
            },
            uploadGlyph(key, data, w, h) {
                textureReferencesRef.current.set(key, (textureReferencesRef.current.get(key) ?? 0) + 1);
                const previous = pendingGlyphsRef.current.get(key);
                pendingGlyphsRef.current.set(key, { data, w, h });
                if (previous?.data !== data) rendererRef.current?.uploadGlyph(key, data, w, h);
                dirtyRef.current = true;
            },
            releaseTexture(key) {
                const remaining = (textureReferencesRef.current.get(key) ?? 0) - 1;
                if (remaining > 0) {
                    textureReferencesRef.current.set(key, remaining);
                    return;
                }
                textureReferencesRef.current.delete(key);
                pendingTexturesRef.current.delete(key);
                pendingGlyphsRef.current.delete(key);
                rendererRef.current?.releaseTexture(key);
                dirtyRef.current = true;
            },
            registerHit(id, entry) {
                hitRegistryRef.current.set(id, entry);
            },
            unregisterHit(id) {
                hitRegistryRef.current.delete(id);
                // Capture belongs to the canvas, not to a draw command. Controlled
                // scenes can replace the command on every move. Keep the captured
                // handler and transform until release, cancellation or capture loss.
                if (hoveredIdRef.current === id) {
                    hoveredIdRef.current = null;
                }
            },
            updateHit(id, entry) {
                hitRegistryRef.current.set(id, entry);
                if (dragStateRef.current?.entryId === id) {
                    dragStateRef.current.entry = entry;
                    const inv = invertMat3(entry.parentMatrix);
                    if (inv) dragStateRef.current.invertedParentMatrix = inv;
                }
            },
            nextId() {
                return nextIdRef.current++;
            },
            viewMatrixRef,
            commandMapRef,
            canvasSizeRef,
            dprRef,
            seekPanRef,
            viewportControlsRef,
            applyZoomRef,
            fitViewRef,
            containerRef: containerDivRef,
            exportPNG() {
                return internalCanvasRef.current?.toDataURL('image/png') ?? '';
            },
            subscribeScene(listener) {
                sceneListenersRef.current.add(listener);
                return () => { sceneListenersRef.current.delete(listener); };
            },
            subscribeView(listener) {
                viewListenersRef.current.add(listener);
                return () => { viewListenersRef.current.delete(listener); };
            },
            subscribeTextEnvironment(listener) {
                textListenersRef.current.add(listener);
                return () => { textListenersRef.current.delete(listener); };
            },
            setViewMatrix(mat) {
                const previous = viewMatrixRef.current;
                if ([0, 1, 3, 4].some(index => previous[index] !== mat[index])) {
                    clearTimeout(textTimerRef.current);
                    textTimerRef.current = setTimeout(() => {
                        textListenersRef.current.forEach(listener => listener('scale'));
                    }, 100);
                }
                viewMatrixRef.current = mat;
                viewListenersRef.current.forEach(listener => listener());
                invViewMatrixRef.current = invertMat3(mat);
                dirtyRef.current = true;
            },
            subscribeCanvasEvent(type, handler) {
                const bus = eventBusRef.current;
                if (!bus.has(type)) bus.set(type, new Set());
                const handlers = bus.get(type)!;
                handlers.add(handler as (e: Event) => void);
                return () => handlers.delete(handler as (e: Event) => void);
            },
            parentMatrix: identityMat3(),
            parentZIndexPath: [],
        };
    }
    const ctxValue = ctxValueRef.current;

    return (
        <CanvasPaletteContext.Provider value={{ palette: resolvedPalette, revision: paletteRevision }}>
            <CanvasContext.Provider value={ctxValue}>
                <div
                    ref={containerDivRef}
                    className={className}
                    style={fillParent
                        ? { position: 'relative', isolation: 'isolate', width: '100%', height: '100%', ...style }
                        : { position: 'relative', isolation: 'isolate', display: 'inline-block', ...style }}
                    tabIndex={tabIndex}
                >
                    <span
                        ref={colorProbeRef}
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            inlineSize: 0,
                            blockSize: 0,
                            overflow: 'hidden',
                            visibility: 'hidden',
                            pointerEvents: 'none',
                        }}
                    />
                    <canvas
                        ref={mergedRefCallback}
                        style={{ display: 'block', width: effectiveWidth + "px", height: effectiveHeight + "px", touchAction: 'none' }}
                        width={initialBitmapSize.width}
                        height={initialBitmapSize.height}
                    />
                    {children}
                </div>
            </CanvasContext.Provider>
        </CanvasPaletteContext.Provider>
    );
}

export default Canvas;
