import type { Key } from '@crab-dev/aot-dom';

export type RowPosition<K extends Key = Key> = { index: number } | { beforeId: K } | { afterId: K };

/** Resolve a gap in the given list. For moves the caller removes the source first. */
export function rowPositionIndex<K extends Key>(keys: readonly K[], position: RowPosition<K>): number {
    if ('index' in position) {
        if (!Number.isInteger(position.index) || position.index < 0 || position.index > keys.length) {
            throw new RangeError('Invalid row index');
        }
        return position.index;
    }
    const index = keys.indexOf('beforeId' in position ? position.beforeId : position.afterId);
    if (index < 0) throw new Error('Unknown row anchor');
    return index + Number('afterId' in position);
}

/** Return a new controlled row list. Existing ids are moved, new ids inserted. */
export function placeRow<T extends { id: Key }>(rows: readonly T[], row: T, position: RowPosition): T[] {
    const next = rows.filter(item => item.id !== row.id);
    next.splice(rowPositionIndex(next.map(item => item.id), position), 0, row);
    return next;
}
