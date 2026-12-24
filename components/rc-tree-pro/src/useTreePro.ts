import { bind, useCell } from '@crab-dev/aot-dom';
import type { TreeNodeId as Id } from '@crab-dev/rc-tree';
import { connectTree, onDiscard, type TreeRecord, type TreeProInstance, type TreeDataSource } from './types.js';

export function useTreePro<T extends TreeRecord = TreeRecord>(): TreeProInstance<T> {
    const [source, connect] = useCell<TreeDataSource<T> | undefined>(undefined);
    const [selected, select] = useCell<Id[]>([]);
    const [checked, check] = useCell<Id[]>([]);
    const [expanded, setExpanded] = useCell<Id[]>([]);
    const [override, setOverride] = useCell<{ rows: readonly T[]; keys: Id[] } | null>(null);
    const keys = bind(() => {
        const data = source();
        if (!data?.keyword) return expanded();
        const custom = override();
        if (custom?.rows === data.nodes) return custom.keys;
        const parents = new Set<Id>();
        for (const row of data.nodes) if (row.parentId != null) parents.add(row.parentId);
        return [...parents];
    }, () => [source(), source()?.keyword, source()?.nodes, expanded(), override()]);
    function change(next: Id[]) {
        const data = source();
        if (data?.keyword) setOverride({ rows: data.nodes, keys: next });
        else setExpanded(next);
    }
    let navigation = 0;
    const tree: TreeProInstance<T> = {
        get selectedKeys() { return selected(); },
        get checkedKeys() { return checked(); },
        get expandedKeys() { return keys(); },
        getNode: id => source()?.get(id),
        select, check,
        async expand(id) {
            const data = source();
            const row = data?.get(id);
            if (!data || !row || row.disabled) return false;
            if (!keys().includes(id)) change([...keys(), id]);
            if (data.keyword || !row.hasChildren) return true;
            const ok = await data.load(id);
            if (!ok && data === source()) setExpanded(old => old.filter(key => key !== id));
            return ok;
        },
        collapse(id) {
            navigation++;
            change(keys().filter(key => key !== id));
        },
        async search(keyword) {
            navigation++;
            return source()?.search(keyword) ?? false;
        },
        async locate(path) {
            const data = source();
            if (!data || !path.length) return false;
            const token = ++navigation;
            if (data.keyword) await data.search('');
            if (!await data.load(null)) return false;
            for (const [i, id] of path.entries()) {
                const item = data.get(id);
                if (token !== navigation || !item || item.disabled || (item.parentId ?? null) !== (path[i - 1] ?? null)) return false;
                if (i === path.length - 1) select([id]);
                else if (!await tree.expand(id)) return false;
            }
            return true;
        },
        [connectTree](data) {
            connect(data);
            const unsubscribe = data[onDiscard](removed => {
                navigation++;
                const keep = (ids: Id[]) => removed ? ids.filter(id => !removed.has(id)) : [];
                setExpanded(keep);
                check(keep);
                select(keep);
                setOverride(null);
            });
            return () => {
                navigation++;
                unsubscribe();
                connect(undefined);
            };
        },
    };
    return tree;
}
