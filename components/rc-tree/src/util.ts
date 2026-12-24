import { createRequestScope } from '@crab-dev/rc-hooks/internal';
import Decimal from "decimal.js";
import { LoadStateType, NodeType, type Node, OverStateEnum } from "./type.js";
import { type TreeProps } from "./tree.js";

const sortRules = (a: Node, b: Node) => {
    const aPriority = a.priority ?? 0;
    const bPriority = b.priority ?? 0;
    if (aPriority === bPriority) {
        return 0;
    } else if (aPriority < bPriority) {
        return -1;
    } else {
        return 1;
    }
}

export class TreeDataUtil {
    private readonly requests: ReturnType<typeof createRequestScope<Node["id"] | null>> = createRequestScope<Node["id"] | null>();

    cancelLoads(): void {
        this.requests.clear();
    }

    private treeData: TreeProps["treeData"];
    private onTreeNodeChange: TreeProps["onTreeNodeChange"];

    constructor(param: {
        treeData: TreeProps["treeData"],
        onTreeNodeChange: TreeProps["onTreeNodeChange"]
    }) {
        this.treeData = param.treeData;
        this.onTreeNodeChange = param.onTreeNodeChange;
    }

    /**
     * 删除数据
     * @param param  id 或者 ids 数组
     */
    delete(param: Node["id"] | Node["id"][]): void {
        if (Array.isArray(param)) {
            this.deleteByFilter(element => param.includes(element.id));
        } else {
            this.deleteByFilter(element => element.id === param);
        }
    }

    /**
     * 删除过滤的数据
     * @param predicate 过滤方法
     * @param thisArg 传入的 this
     */
    deleteByFilter(predicate: (value: Node, index: number, array: Node[]) => unknown, thisArg?: unknown): void {
        this.onTreeNodeChange((newTreeData) => {
            return newTreeData.filter((element, elementIndex, elementArray) => !predicate(element, elementIndex, elementArray), thisArg);
        })
    }

    /**
     * 插入数据
     * @param parent 父节点
     * @param nodes  要插入的数据
     */
    insert(parent: Node, nodes: Node[]): void {
        this.onTreeNodeChange((newTreeData) => [...newTreeData, ...nodes.map(elemenet => ({ ...elemenet, parent }))]);
    }

    /**
     * 修改节点数据
     */
    update(update: Node): void {
        const {
            id: uid,
            ...restUpdateInfo
        } = update;
        this.onTreeNodeChange(newTreeData => {
            for (let i = 0; i < newTreeData.length; i += 1) {
                if (newTreeData[i].id === uid) {
                    newTreeData[i] = {
                        ...newTreeData[i],
                        ...restUpdateInfo
                    }
                    break;
                }
            }
            return newTreeData.slice();
        });
    }


    /**
     * 重新加载指定父节点的子节点数据。
     *
     * 此方法会先将父节点的加载状态设置为“加载中”，然后调用 `loadData` 方法异步加载子节点数据。
     * 加载完成后，如果有新数据返回，则会将父节点的加载状态设置为“加载完成”，并用新数据替换原有的子节点。
     *
     * @param params - 参数对象
     * @param params.parent 指定的父节点，如果为 null，则表示根节点
     * @param params.loadData 用于加载子节点数据的异步函数
     * @param params.expandedKeys 当前已展开的节点 key 列表
     *
     * @returns Promise<void>
     */
    async reloadChildrenByParent({
        parent,
        loadData,
        expandedKeys
    }: {
        parent: Node | null,
        loadData: TreeProps["loadData"]
        expandedKeys: TreeProps["expandedKeys"]
    }): Promise<void> {
        this.onTreeNodeChange(newTreeData => {
            for (let i = 0; i < newTreeData.length; i += 1) {
                if (newTreeData[i].id === parent?.id) {
                    newTreeData[i].loadState = LoadStateType.LOADING;
                    break;
                }
            }
            return newTreeData.slice();
        });
    
        const request = this.requests.start(parent?.id ?? null);
        let result: Node[];
        try {
            result = await loadDataFunc({ parentNode: parent, loadData, expandedKeys, signal: request.signal });
            if (request.signal.aborted) return;
        } catch (error) {
            if (request.signal.aborted) return;
            if (parent) this.onTreeNodeChange(nodes => nodes.map(node =>
                node.id === parent.id ? { ...node, loadState: LoadStateType.UNLOADED } : node));
            throw error;
        } finally {
            request.finish();
        }

        if (result != null) {
            this.onTreeNodeChange(newTreeData => {
                if (parent === null) {
                    return result.slice();
                }

                for (let i = 0; i < newTreeData.length; i += 1) {
                    if (newTreeData[i].id === parent?.id) {
                        newTreeData[i].loadState = LoadStateType.LOADING_COMPLETED;
                        break;
                    }
                }

                const oldNodes = newTreeData.filter(element => !belongsToNode(parent, element));

                return [...oldNodes, ...result];
            });
        }
    }

    /**
     * 在树结构中根据拖放操作移动节点。
     *
     * @param dragNodeId - 被拖动节点的 ID。
     * @param targetNodeId - 目标节点的 ID，即拖动节点放置的位置。
     * @param position - 拖动节点相对于目标节点的位置，可以是 `OverStateEnum` 的以下值之一：
     *                   - `UPWARD`: 将拖动节点放置在目标节点的上方。
     *                   - `DOWN`: 将拖动节点放置在目标节点的下方。
     *                   - `INSIDE`: 将拖动节点作为目标节点的子节点。
     *
     * @throws {Error} 如果在树数据中找不到目标节点。
     *
     * @remarks
     * - 此方法根据新位置更新拖动节点的 `priority`（优先级）。
     * - 如果位置为 `INSIDE`，则更新拖动节点的父节点为目标节点。
     * - 此方法确保操作后树结构的完整性。
     *
     * @example
     * ```typescript
     * moveNodeOnDrag('node1', 'node2', OverStateEnum.UPWARD);
     * ```
     */
    /**
     * 展开所有 FOLDER 类型节点。
     * @param onExpandedKeysChange 用于更新 expandedKeys 的回调
     */
    expandAll(onExpandedKeysChange: (keys: Node["id"][]) => void): void {
        const keys = this.treeData
            .filter(node => node.type === NodeType.FOLDER)
            .map(node => node.id);
        onExpandedKeysChange(keys);
    }

    /**
     * 折叠所有节点。
     * @param onExpandedKeysChange 用于更新 expandedKeys 的回调
     */
    collapseAll(onExpandedKeysChange: (keys: Node["id"][]) => void): void {
        onExpandedKeysChange([]);
    }

    moveNodeOnDrag(dragNodeId: Node["id"], targetNodeId: Node["id"], position: OverStateEnum): void {
        this.onTreeNodeChange(newTreeData => {
            const dragNode = newTreeData.find(element => element.id === dragNodeId);
            const targetNode = newTreeData.find(element => element.id === targetNodeId);

            if (!dragNode || !targetNode || !canMoveNode(dragNode, targetNode, position)) return newTreeData;

            const inside = position === OverStateEnum.INSIDE;
            const parent = inside ? targetNode : targetNode.parent;
            const siblings = newTreeData.filter(node => node !== dragNode && (node.parent?.id ?? null) === (parent?.id ?? null)).sort(sortRules);
            const index = inside ? siblings.length
                : siblings.indexOf(targetNode) + (position === OverStateEnum.DOWN ? 1 : 0);
            const before = siblings[index - 1];
            const after = siblings[index];
            const low = before?.priority ?? 0;
            const high = after?.priority ?? 0;
            const priority = !after ? low + 1 : !before && high <= 0 ? high - 1
                : new Decimal(low).plus(high).div(2).toNumber();

            dragNode.parent = parent;
            if ((!before || priority > low) && (!after || priority < high)) {
                dragNode.priority = priority;
            } else {
                // Equal or exhausted numeric gaps need a stable order within this sibling group.
                siblings.splice(index, 0, dragNode);
                siblings.forEach((node, i) => { node.priority = i + 1; });
            }
            return newTreeData.slice();
        })
    }
}

/**
 * 从给定的父节点开始检索准备加载的树节点数据。
 *
 * @param parent - 要开始加载树节点数据的父节点。可以为 null。
 * @param loadReadyNodeData - 准备加载的节点数组。
 * @returns 准备加载的节点数组，包括它们的子节点。
 */
export const getLoadReadyTreeNodeData = (parent: Node | null, loadReadyNodeData: Node[]): Node[] => {
    const children = new Map<Node['id'] | undefined, Node[]>();
    for (const node of loadReadyNodeData) {
        const key = node.parent?.id;
        const group = children.get(key);
        if (group) group.push(node);
        else children.set(key, [node]);
    }
    const result: Node[] = [];
    const stack: Node[] = [];
    function pushChildren(key?: Node['id']) {
        const group = children.get(key);
        if (!group) return;
        children.delete(key);
        group.sort(sortRules);
        for (let i = group.length - 1; i >= 0; i--) stack.push(group[i]);
    }
    pushChildren(parent?.id);
    while (stack.length) {
        const node = stack.pop()!;
        result.push(node);
        pushChildren(node.id);
    }
    return result;
}

export const getTreeNodeDepth = (node: Node): number => {
    let parentNode: Node | null = node;
    let depth = 0;
    while(true) {
        if (parentNode?.parent == null) {
            break;
        }
        parentNode = parentNode.parent;
        depth += 1;
    }
    return depth;
}

/**
 * 判断目标节点是否属于指定父节点的子孙节点。
 *
 * @param parent - 父节点
 * @param target - 目标节点
 * @returns 如果 target 是 parent 的子孙节点，则返回 true，否则返回 false
 */
export const belongsToNode = (parent: Node, target: Node): boolean => {
    for (let ancestor = target.parent; ancestor; ancestor = ancestor.parent) {
        if (ancestor.id === parent.id) return true;
    }
    return false;
}

/**
 * 获取某节点的所有后代节点 id（基于平铺 treeData）。
 */
export const getDescendantIds = (node: Node, treeData: Node[]): Node["id"][] => {
    const result: Node["id"][] = [];
    const groups = new Map<Node['id'], Node[]>();
    for (const child of treeData) {
        if (!child.parent) continue;
        const group = groups.get(child.parent.id) ?? [];
        group.push(child);
        groups.set(child.parent.id, group);
    }
    const stack = [node];
    while (stack.length > 0) {
        const current = stack.pop()!;
        const children = groups.get(current.id) ?? [];
        groups.delete(current.id);
        children.forEach(child => {
            result.push(child.id);
            stack.push(child);
        });
    }
    return result;
};

/**
 * 计算半选 key 列表。
 * FOLDER 节点中：有后代在 checkedKeys 里但自身不在 → 半选。
 */
export const getHalfCheckedKeys = (checkedKeys: Node["id"][], treeData: Node[]): Node["id"][] => {
    if (!checkedKeys.length) return [];
    const checked = new Set(checkedKeys);
    const index = new Map(treeData.map(node => [node.id, node]));
    const ancestors = new Set<Node['id']>();
    for (const id of checked) {
        let parent = index.get(id)?.parent;
        while (parent && !ancestors.has(parent.id)) {
            ancestors.add(parent.id);
            parent = index.get(parent.id)?.parent;
        }
    }
    return treeData.filter(node => node.type === NodeType.FOLDER && !checked.has(node.id) && ancestors.has(node.id))
        .map(node => node.id);
};

export const loadDataFunc = async ({
    parentNode,
    loadData,
    expandedKeys,
    signal
}: {
    parentNode: Node | null,
    loadData: TreeProps["loadData"],
    expandedKeys: TreeProps["expandedKeys"]
    signal?: AbortSignal
}): Promise<Node[]> => {
    if (signal?.aborted) return [];
    const nodes = await loadData?.(parentNode, signal);
    if (signal?.aborted) return [];
    if (nodes) {
        const data: Node[] = nodes.map((node, index) => ({...node, priority: (node.priority ?? index) + 1, parent: parentNode}));
        for (let i = 0; i < nodes.length; i += 1) {
            const node = data[i];
            if (expandedKeys?.includes(node.id)) {
                const nextNode = await loadDataFunc({
                    parentNode: node,
                    loadData,
                    expandedKeys,
                    signal
                });
                if (signal?.aborted) return [];
                data.push(...nextNode);
                node.loadState = LoadStateType.LOADING_COMPLETED;
            }
        }
        return data;
    } else {
        return [];
    }
}


export function canMoveNode(source: Node, target: Node, position: OverStateEnum): boolean {
    return !source.disabled && !target.disabled && source.id !== target.id
        && (position !== OverStateEnum.INSIDE || target.type === NodeType.FOLDER)
        && !belongsToNode(source, target);
}
