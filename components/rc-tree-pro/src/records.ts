import type { TreeNodeId as Id } from '@crab-dev/rc-tree';
import type { TreeRecord } from './types.js';

// 无论服务端按什么顺序返回，先校验父链再交给 Tree，避免断链和环。
export function indexRecords<T extends TreeRecord>(rows: readonly T[]) {
    const index = new Map<Id, T>();
    for (const row of rows) {
        if (index.has(row.id)) throw new Error('Duplicate tree id ' + row.id);
        index.set(row.id, row);
    }
    // One reusable path, including for server responses ordered leaf first.
    const visited = new Set<Id>();
    const path = new Set<Id>();
    for (const row of rows) {
        if (row.parentId == null || visited.has(row.id)) continue;
        let item = row;
        while (item.parentId != null && !visited.has(item.id)) {
            if (path.has(item.id)) throw new Error('Circular tree path ' + item.id);
            path.add(item.id);
            const parent = index.get(item.parentId);
            if (!parent) throw new Error('Missing tree parent ' + item.parentId);
            item = parent;
        }
        for (const id of path) visited.add(id);
        path.clear();
    }
    return index;
}

export function matches<T extends TreeRecord>(rows: readonly T[], index: Map<Id, T>, keyword: string) {
    const ids = new Set<Id>();
    const query = keyword.toLowerCase();
    for (const row of rows) {
        if (!row.title.toLowerCase().includes(query)) continue;
        let current: T | undefined = row;
        while (current && !ids.has(current.id)) {
            ids.add(current.id);
            current = current.parentId == null ? undefined : index.get(current.parentId);
        }
    }
    return rows.filter(row => ids.has(row.id));
}

export function subtree(rows: readonly TreeRecord[], id: Id) {
    const children = new Map<Id, Id[]>();
    for (const row of rows) {
        if (row.parentId == null) continue;
        const list = children.get(row.parentId) ?? [];
        list.push(row.id);
        children.set(row.parentId, list);
    }
    const ids = new Set([id]);
    for (const key of ids) {
        for (const child of children.get(key) ?? []) ids.add(child);
    }
    return ids;
}
