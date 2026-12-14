import { useBeforeUpdate, useLayoutEffect } from '@crab-dev/aot-dom';
import { readSource, type Source } from './source.js';

/** 第一次读取返回 undefined，之后返回上一次提交的值。 */
export function usePrevious<T>(value: Source<T>): () => T | undefined {
    let latest: T;
    let previous: T | undefined;
    useBeforeUpdate(() => { previous = latest; });
    useLayoutEffect(() => { latest = readSource(value); });
    return () => previous;
}
