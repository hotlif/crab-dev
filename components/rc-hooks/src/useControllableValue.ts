import { useState } from "@crab-dev/aot-dom";
import { useEventCallback } from "./useEventCallback.js";

export interface ControllableValueOptions<T, A extends unknown[]> {
    /** 受控值：非 `undefined` 即进入受控模式，组件不再持有内部状态 */
    value?: T;
    /** 非受控模式下的初始值 */
    defaultValue?: T;
    /** 值变化回调；`setValue` 的额外参数（如事件对象、第二值）会原样透传给它 */
    onValueChange?: (value: T, ...args: A) => void;
}

/** 受控时仅通知请求。默认值只读取一次，切换模式时保留内部状态。 */
export function useControllableValue<T, A extends unknown[] = []>(
    options: ControllableValueOptions<T, A> & ({ value: T } | { defaultValue: T }),
): readonly [T, (next: T, ...args: A) => void];
export function useControllableValue<T, A extends unknown[] = []>(
    options: ControllableValueOptions<T, A>,
): readonly [T | undefined, (next: T, ...args: A) => void];
export function useControllableValue<T, A extends unknown[] = []>(
    options: ControllableValueOptions<T, A>,
): readonly [T | undefined, (next: T, ...args: A) => void] {
    const [inner, setInner] = useState<T | undefined>(() => options.defaultValue);
    const setValue = useEventCallback((next: T, ...args: A) => {
        if (options.value === undefined) setInner(() => next);
        options.onValueChange?.(next, ...args);
    });

    return [options.value === undefined ? inner : options.value, setValue] as const;
}
