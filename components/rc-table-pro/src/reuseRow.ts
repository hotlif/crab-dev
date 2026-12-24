// Only compare plain records. Custom instances and nested values retain identity semantics.
function equalRecord(a: unknown, b: unknown, row = false): boolean {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object'
        || Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype) return false;
    const keys = Reflect.ownKeys(a);
    if (keys.length !== Reflect.ownKeys(b).length) return false;
    for (const key of keys) {
        if (!Object.hasOwn(b, key)) return false;
        const left = Reflect.get(a, key);
        const right = Reflect.get(b, key);
        if (row && key === 'dataRef' ? !equalRecord(left, right) : !Object.is(left, right)) return false;
    }
    return true;
}

export function reuseRow<T extends object>(previous: T | undefined, next: T): T {
    return previous && equalRecord(previous, next, true) ? previous : next;
}
