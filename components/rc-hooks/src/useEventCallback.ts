import { useEvent } from '@crab-dev/aot-dom';

/** 保持回调身份。在回调内读取当前 props 和状态。 */
export function useEventCallback<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
    return useEvent(fn);
}
