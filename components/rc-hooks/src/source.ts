/** Immutable values can be passed directly. Read live scalar inputs at the point of use. */
export type Source<T> = T | (() => T);

export function readSource<T>(source: Source<T>): T {
    return typeof source === 'function' ? (source as () => T)() : source;
}
