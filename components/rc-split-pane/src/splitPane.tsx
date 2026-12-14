import { cx } from '@crab-dev/css';
import { bind, useEffect, type CSSProperties } from '@crab-dev/aot-dom';
import { useDragResize, useEventCallback } from '@crab-dev/rc-hooks';
import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import type { SplitPaneProps } from './types.js';
import { rootStyle, rootVerticalStyle, paneStyle, primaryPaneStyle, flexPaneStyle, separatorStyle, separatorHorizontalStyle, separatorVerticalStyle, separatorDisabledStyle } from "./splitPane.styles.js";
/** 读取记住的尺寸；无记录 / 脏数据 / 存储不可用（隐私模式等）一律返回 null */
function readPersisted(key: string | undefined): number | null {
    if (key === undefined) {
        return null;
    }
    try {
        const raw = window.localStorage.getItem(key);
        const value = raw === null ? Number.NaN : Number(raw);
        return Number.isFinite(value) ? value : null;
    } catch {
        return null;
    }
}

/**
 * 可拖拽调整尺寸的分栏面板。
 *
 * - 指针拖拽（Pointer Events，触屏 / 触控笔可用）与键盘调整（方向键步进、
 *   Home/End 到边界、Enter 复位）两条通道；分隔条为 `role="separator"`，
 *   带 `aria-valuenow` 汇报当前尺寸；
 * - 双击分隔条复位到 `defaultSize`；
 * - `persistKey` 记住用户调整的尺寸，下次挂载优先恢复（失败静默）；
 * - 拖拽机制来自 `@crab-dev/rc-hooks` 的 `useDragResize`（window 级监听、
 *   全局 user-select/cursor 锁、min/max 夹取）。
 */
const SplitPane = (props: SplitPaneProps) => {
    const { messages } = useLocale();
    const config = useConfig();
    const horizontal = props.direction !== 'vertical';
    const primaryFirst = props.primary !== 'second';
    const growsForward = primaryFirst !== (horizontal && config.direction === 'rtl');
    const min = props.min ?? 0;
    const step = props.step ?? 16;

    // persistKey 的恢复值只在首次挂载读一次：之后它是「输出」而非「输入」，
    // 跟着 size 变化重读会造成自激
    const initialSize = readPersisted(props.persistKey) ?? props.defaultSize;

    const { size: currentSize, dragging, setSize, handleProps } = useDragResize({
        get size() { return props.size; },
        defaultSize: initialSize,
        get min() { return min; },
        get max() { return props.max; },
        get axis() { return horizontal ? 'x' as const : 'y' as const; },
        // 主面板在分隔条的哪一侧决定拖拽方向与尺寸增减的映射
        get edge() { return growsForward ? 'end' as const : 'start' as const; },
        get onChange() { return props.onSizeChange; },
    });

    // 复位目标是 prop 的 defaultSize 而非恢复值：双击语义是「回到设计默认」，
    // 不是「回到上次记住的位置」
    const resetToDefault = useEventCallback(() => setSize(props.defaultSize));

    // 拖拽结束 / 键盘调整后记住尺寸；防抖合并拖拽过程的高频变化
    useEffect(() => {
        const key = props.persistKey;
        if (key === undefined || dragging) {
            return;
        }
        const timer = window.setTimeout(() => {
            try {
                window.localStorage.setItem(key, String(currentSize));
            } catch {
                // 配额耗尽 / 隐私模式：记不住可以接受，绝不报错
            }
        }, 300);
        return () => window.clearTimeout(timer);
    });

    const onKeyDown = (event: KeyboardEvent) => {
        if (props.disabled) {
            return;
        }
        const grow = horizontal ? 'ArrowRight' : 'ArrowDown';
        const shrink = horizontal ? 'ArrowLeft' : 'ArrowUp';
        // primary=second 时分隔条向正方向移动意味着主面板变小，方向感反转
        const sign = growsForward ? 1 : -1;
        switch (event.key) {
            case grow:
                setSize(currentSize + sign * step);
                break;
            case shrink:
                setSize(currentSize - sign * step);
                break;
            case 'Home':
                setSize(min);
                break;
            case 'End':
                if (props.max === undefined) {
                    return;
                }
                setSize(props.max);
                break;
            case 'Enter':
                resetToDefault();
                break;
            default:
                return;
        }
        event.preventDefault();
    };

    const primarySizeStyle = bind<CSSProperties>(() => horizontal
        ? { width: `${currentSize}px` }
        : { height: `${currentSize}px` }, () => [horizontal, currentSize]);

    return (
        <div ref={props.ref} className={cx.call(undefined, rootStyle, !horizontal && rootVerticalStyle, props.className)} style={props.style}>
            <div
                className={cx.call(undefined, paneStyle, primaryFirst ? primaryPaneStyle : flexPaneStyle)}
                style={primaryFirst ? primarySizeStyle() : undefined}
            >
                {props.children[0]}
            </div>
            <div
                role="separator"
                aria-orientation={horizontal ? 'vertical' : 'horizontal'}
                aria-label={props['aria-label'] ?? messages.splitPane.resize}
                aria-valuenow={Math.round(currentSize)}
                aria-valuemin={Math.round(min)}
                aria-valuemax={props.max !== undefined ? Math.round(props.max) : undefined}
                aria-disabled={props.disabled || undefined}
                tabIndex={props.disabled ? undefined : 0}
                data-dragging={dragging ? '' : undefined}
                className={cx.call(undefined, separatorStyle,
                    horizontal ? separatorHorizontalStyle : separatorVerticalStyle,
                    props.disabled && separatorDisabledStyle,
                )}
                onPointerDown={props.disabled ? undefined : handleProps.onPointerDown}
                onDoubleClick={props.disabled ? undefined : resetToDefault}
                onKeyDown={onKeyDown}
            />
            <div
                className={cx.call(undefined, paneStyle, !primaryFirst ? primaryPaneStyle : flexPaneStyle)}
                style={!primaryFirst ? primarySizeStyle() : undefined}
            >
                {props.children[1]}
            </div>
        </div>
    );
};

export default SplitPane;
