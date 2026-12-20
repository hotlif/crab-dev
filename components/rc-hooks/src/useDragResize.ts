import { useCell, useEffect, useRef, type DOMEvent } from "@crab-dev/aot-dom";
import { useControllableValue } from "./useControllableValue.js";
import { useEventCallback } from "./useEventCallback.js";

// 同一文档共用光标和文本选择锁，只有正在拖动的把手可以释放。
const resizing = new WeakSet<Document>();

export interface DragResizeOptions {
    /** 受控尺寸（px）：非 `undefined` 即进入受控模式 */
    size?: number;
    /** 非受控模式的初始尺寸（px），同时是 `reset()` 的复位目标 */
    defaultSize: number;
    /** 尺寸下限（px） */
    min?: number;
    /** 尺寸上限（px） */
    max?: number;
    /** 轴向：`x` 调宽（默认），`y` 调高 */
    axis?: "x" | "y";
    /**
     * 把手位于被调整目标的哪一缘，决定拖拽方向与尺寸增减的映射：
     * - `end`（默认）：右 / 下缘，向正方向拖增大；
     * - `start`：左 / 上缘，向负方向拖增大（目标在把手的正方向一侧）。
     */
    edge?: "start" | "end";
    /** 尺寸变化回调（拖拽过程中逐帧触发） */
    onChange?: (size: number) => void;
    /** 拖拽开始 / 结束回调；消费方常用来在拖拽期间临时关闭过渡动画 */
    onDraggingChange?: (dragging: boolean) => void;
}

export interface DragResizeResult {
    /** 当前尺寸（px，已夹在 min/max 内） */
    size: number;
    /** 是否正在拖拽 */
    dragging: boolean;
    /** 编程式设置尺寸（自动夹取），供键盘步进等场景 */
    setSize: (size: number) => void;
    /** 复位到 defaultSize */
    reset: () => void;
    /** 铺到分隔条元素上的事件 props */
    handleProps: {
        onPointerDown: (event: DOMEvent<HTMLElement, PointerEvent>) => void;
    };
}

/**
 * 拖拽分隔条调整面板尺寸。
 *
 * 骨架里的几个细节都是实战踩出来的，不是装饰：
 * - **move/up 监听挂 window 而非把手**——拖快了指针必然甩出把手，仍要跟手；
 *   同时尝试 `setPointerCapture`（指针拖出窗口外也不丢，jsdom 等无此 API 的环境静默跳过）；
 * - **拖拽期间锁全局 `user-select` 与 `cursor`**——不锁的话会顺手选中路过的整片文字，
 *   光标也会在离开把手的瞬间变回默认样式；
 * - **方向系数由 `edge` 参数化**——把手在目标的左缘还是右缘决定 delta 符号，
 *   消费方不必再各写一份只差正负号的拷贝。
 *
 * 用 Pointer Events 而非 mouse 事件：触屏 / 触控笔同样可拖（把手元素记得配
 * `touch-action: none`，否则触屏拖动会触发页面滚动）。
 */
export function useDragResize(options: DragResizeOptions): DragResizeResult {
    const clamp = (value: number) => Math.min(options.max ?? Infinity, Math.max(options.min ?? 0, value));
    const pair = useControllableValue<number>({
        get value() { return options.size; },
        defaultValue: clamp(options.defaultSize),
        get onValueChange() { return options.onChange; },
    });
    const [dragging, setDraggingState] = useCell(false);
    const setDragging = useEventCallback((next: boolean) => {
        setDraggingState(next);
        options.onDraggingChange?.(next);
    });

    const setSize = useEventCallback((next: number) => {
        pair[1](clamp(next));
    });

    const reset = useEventCallback(() => {
        pair[1](clamp(options.defaultSize));
    });

    // 进行中拖拽的清理函数；组件卸载时兜底执行，不让 window 监听与全局样式锁泄漏
    const cleanupRef = useRef<(() => void) | null>(null);
    useEffect(() => () => cleanupRef.current?.(), []);

    const onPointerDown = useEventCallback((event: DOMEvent<HTMLElement, PointerEvent>) => {
        // 鼠标仅响应主键；触屏 / 触控笔的 button 同为 0，天然放行
        if (event.button !== 0) {
            return;
        }
        const { currentTarget: handle, pointerId } = event;
        const doc = handle.ownerDocument;
        const view = doc.defaultView;
        if (!view || resizing.has(doc)) return;
        event.preventDefault();

        const { axis = "x", edge = "end" } = options;
        const startPos = axis === "x" ? event.clientX : event.clientY;
        const startSize = clamp(pair[0]);
        const sign = edge === "end" ? 1 : -1;

        try {
            handle.setPointerCapture?.(pointerId);
        } catch {
            // 捕获失败无碍：window 监听是主通道，capture 只是出窗兜底
        }

        resizing.add(doc);
        const previousUserSelect = doc.body.style.userSelect;
        const previousCursor = doc.body.style.cursor;
        doc.body.style.userSelect = "none";
        doc.body.style.cursor = axis === "x" ? "col-resize" : "row-resize";

        const onMove = (moveEvent: globalThis.PointerEvent) => {
            if (moveEvent.pointerId !== pointerId) return;
            const current = axis === "x" ? moveEvent.clientX : moveEvent.clientY;
            pair[1](clamp(startSize + sign * (current - startPos)));
        };
        const onEnd = (endEvent: PointerEvent) => {
            if (endEvent.pointerId === pointerId) cleanup();
        };
        const cleanup = () => {
            view.removeEventListener("pointermove", onMove);
            view.removeEventListener("pointerup", onEnd);
            view.removeEventListener("pointercancel", onEnd);
            view.removeEventListener("blur", cleanup);
            handle.removeEventListener("lostpointercapture", onEnd);
            if (handle.hasPointerCapture?.(pointerId)) handle.releasePointerCapture(pointerId);
            resizing.delete(doc);
            doc.body.style.userSelect = previousUserSelect;
            doc.body.style.cursor = previousCursor;
            cleanupRef.current = null;
            setDragging(false);
        };
        cleanupRef.current = cleanup;
        view.addEventListener("pointermove", onMove);
        view.addEventListener("pointerup", onEnd);
        view.addEventListener("pointercancel", onEnd);
        view.addEventListener("blur", cleanup);
        handle.addEventListener("lostpointercapture", onEnd);
        setDragging(true);
    });

    return {
        get size() { return clamp(pair[0]); },
        get dragging() { return dragging(); },
        setSize, reset, handleProps: { onPointerDown },
    };
}
