import { useEffect } from "@crab-dev/aot-dom";
import type { NumberEditChangeDetails } from '../types.js';

export type StepDirection = 1 | -1;

export interface UseSpinnerOptions {
    /** 单步触发回调（方向 +1 / -1，是否走大步长） */
    onStep: (direction: StepDirection, large: boolean, event?: NumberEditChangeDetails['event']) => void;
    /** 是否禁用（disabled / readOnly，或已到达对应边界） */
    disabled?: boolean;
    /** 长按后进入连续步进前的初始延迟（ms），默认 400（多尔蒂阈值内） */
    initialDelay?: number;
    /** 连续步进的最小间隔（ms），默认 60 */
    minInterval?: number;
}

export interface SpinnerHandlers {
    /** 按下步进按钮：立即走一步，随后长按进入加速连续步进 */
    start: (direction: StepDirection, large?: boolean, event?: NumberEditChangeDetails['event']) => void;
    /** 松开 / 移出：停止连续步进 */
    stop: () => void;
}

/**
 * 步进按钮的长按连续加速逻辑。
 *
 * 鼠标 / 触摸按住 +/- 时：先立即走一步 → 停顿 `initialDelay` → 进入连续步进，
 * 间隔从 200ms 逐次收窄至 `minInterval`（加速手感）。键盘单次步进不经此 Hook。
 */
export function useSpinner(options: UseSpinnerOptions): SpinnerHandlers {
    // 每个组件实例有自己的定时器，长按时读取最新禁用状态和步进回调。
    let timer: ReturnType<typeof setTimeout> | undefined;
    let interval = 200;

    const clear = (): void => {
        if (timer !== undefined) {
            clearTimeout(timer);
            timer = undefined;
        }
    };

    const start = (direction: StepDirection, large = false, event?: NumberEditChangeDetails['event']): void => {
        if (options.disabled) {
            return;
        }
        clear();
        options.onStep(direction, large, event); // 立即走一步
        interval = 200;
        const schedule = (delay: number): void => {
            timer = setTimeout(() => {
                if (options.disabled) {
                    clear();
                    return;
                }
                options.onStep(direction, large, event);
                interval = Math.max(options.minInterval ?? 60, Math.round(interval * 0.8));
                schedule(interval);
            }, delay);
        };
        schedule(options.initialDelay ?? 400);
    };

    useEffect(() => clear, []);
    return { start, stop: clear };
}
