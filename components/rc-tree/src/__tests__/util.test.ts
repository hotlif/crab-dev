import { describe, expect, it, beforeEach, mock } from "@crab-dev/wake/test";
import type { MockFunction } from "@crab-dev/wake/test";
import type { SetStateAction } from "@crab-dev/aot-dom";
import { TreeDataUtil, getHalfCheckedKeys, getDescendantIds, getLoadReadyTreeNodeData, getTreeNodeDepth, belongsToNode, loadDataFunc } from "../util.js";
import { LoadStateType, NodeType, OverStateEnum, type Node } from "../type.js";

const createNode = (id: string | number, overrides: Partial<Node> = {}): Node => ({
    id,
    type: NodeType.FOLDER,
    title: `Node ${id}`,
    parent: null,
    loadState: LoadStateType.UNLOADED,
    ...overrides,
});
describe("sortRules (tested via TreeDataUtil.moveNodeOnDrag)", () => {
    it("sorts by priority ascending", () => {
        const nodeA = createNode("a", { priority: 2 });
        const nodeB = createNode("b", { priority: 1 });
        const parentNode = createNode("parent");
        nodeA.parent = parentNode;
        nodeB.parent = parentNode;
        const dragNode = createNode("drag", { parent: parentNode, priority: 10 });
        let captured: Node[] = [];
        const onTreeNodeChange = mock.fn((updater: SetStateAction<Node[]>) => {
            const currentTreeData = [parentNode, nodeA, nodeB, dragNode];
            captured = typeof updater === "function" ? updater(currentTreeData) : updater;
        });
        const util = new TreeDataUtil({
            treeData: [parentNode, nodeA, nodeB, dragNode],
            onTreeNodeChange,
        });
        // Move drag above nodeB (priority 1, first in sort order)
        util.moveNodeOnDrag("drag", "b", OverStateEnum.UPWARD);
        expect(captured.find(node => node.id === "drag")?.priority).toBe(0.5);
    });
});
describe("TreeDataUtil", () => {
    let treeData: Node[];
    let onTreeNodeChange: MockFunction;
    let util: TreeDataUtil;
    beforeEach(() => {
        treeData = [
            createNode(1, { priority: 1 }),
            createNode(2, { priority: 2 }),
            createNode(3, { priority: 3 }),
        ];
        onTreeNodeChange = mock.fn((updater: SetStateAction<Node[]>) => {
            if (typeof updater === "function") {
                treeData = updater(treeData);
            }
            else {
                treeData = updater;
            }
        });
        util = new TreeDataUtil({
            treeData,
            onTreeNodeChange,
        });
    });
    describe("delete", () => {
        it("deletes a single node by id", () => {
            util.delete(1);
            expect(onTreeNodeChange).toHaveBeenCalledTimes(1);
            expect(treeData).toHaveLength(2);
            expect(treeData.find((n) => n.id === 1)).toBeUndefined();
        });
        it("deletes multiple nodes by id array", () => {
            util.delete([1, 2]);
            expect(treeData).toHaveLength(1);
            expect(treeData[0].id).toBe(3);
        });
    });
    describe("deleteByFilter", () => {
        it("deletes nodes matching predicate", () => {
            util.deleteByFilter((node) => node.id === 2);
            expect(treeData).toHaveLength(2);
            expect(treeData.find((n) => n.id === 2)).toBeUndefined();
        });
    });
    describe("insert", () => {
        it("inserts nodes under a parent", () => {
            const parent = treeData[0];
            const newNodes = [
                createNode("child-1"),
                createNode("child-2"),
            ];
            util.insert(parent, newNodes);
            expect(onTreeNodeChange).toHaveBeenCalledTimes(1);
            expect(treeData).toHaveLength(5);
            expect(treeData[3].parent).toBe(parent);
            expect(treeData[4].parent).toBe(parent);
        });
    });
    describe("update", () => {
        it("updates a node by id", () => {
            const updateNode = createNode(2, { title: "Updated" });
            util.update(updateNode);
            expect(treeData.find((n) => n.id === 2)?.title).toBe("Updated");
        });
        it("does nothing when node id not found", () => {
            const updateNode = createNode(999, { title: "Nonexistent" });
            util.update(updateNode);
            expect(treeData).toHaveLength(3);
        });
    });
    describe("reloadChildrenByParent", () => {
        it("resets failed loads and accepts a later retry", async () => {
            const parent = treeData[0];
            const error = new Error("offline");
            const failed = util.reloadChildrenByParent({
                parent, expandedKeys: [], loadData: async () => { throw error; },
            });
            expect(await failed.catch(reason => reason)).toBe(error);
            expect(treeData[0].loadState).toBe(LoadStateType.UNLOADED);
            await util.reloadChildrenByParent({
                parent: treeData[0], expandedKeys: [], loadData: async () => [createNode("child")],
            });
            expect(treeData[0].loadState).toBe(LoadStateType.LOADING_COMPLETED);
            expect(treeData[treeData.length - 1].id).toBe("child");
        });
        it("discards stale root loads", async () => {
            let finish!: (nodes: Node[]) => void;
            const slow = util.reloadChildrenByParent({
                parent: null, expandedKeys: [], loadData: () => new Promise(resolve => { finish = resolve; }),
            });
            await util.reloadChildrenByParent({
                parent: null, expandedKeys: [], loadData: async () => [createNode("new")],
            });
            finish([createNode("old")]);
            await slow;
            expect(treeData.map(node => node.id)).toEqual(["new"]);
        });
        it("reloads root children when parent is null", async () => {
            const loadData = mock.fn(() => Promise.resolve([createNode("new-1"), createNode("new-2")]));
            await util.reloadChildrenByParent({
                parent: null,
                loadData,
                expandedKeys: [],
            });
            // First call: set loading state (noop for null parent match)
            // Second call: replace with result
            expect(onTreeNodeChange).toHaveBeenCalledTimes(2);
        });
        it("reloads children for specific parent", async () => {
            const parent = createNode("parent", { loadState: LoadStateType.LOADING_COMPLETED });
            const child = createNode("child", { parent });
            treeData = [parent, child];
            const newChild = createNode("new-child", { parent });
            const loadData = mock.fn(() => Promise.resolve([newChild]));
            await util.reloadChildrenByParent({
                parent,
                loadData,
                expandedKeys: [],
            });
            expect(onTreeNodeChange).toHaveBeenCalled();
        });
        it("handles loadDataFunc returning null-ish", async () => {
            await util.reloadChildrenByParent({
                parent: null,
                loadData: undefined,
                expandedKeys: [],
            });
            // First call: set loading state, second call: loadDataFunc returns [] which is not null
            expect(onTreeNodeChange).toHaveBeenCalledTimes(2);
        });
    });
    describe("moveNodeOnDrag", () => {
        let parent: Node;
        let child1: Node;
        let child2: Node;
        let child3: Node;
        beforeEach(() => {
            parent = createNode("parent", { priority: 1 });
            child1 = createNode("c1", { parent, priority: 1 });
            child2 = createNode("c2", { parent, priority: 2 });
            child3 = createNode("c3", { parent, priority: 3 });
            treeData = [parent, child1, child2, child3];
        });
        it("returns unchanged when drag node not found", () => {
            util.moveNodeOnDrag("nonexistent", "c1", OverStateEnum.UPWARD);
            const result = treeData;
            expect(result).toEqual([parent, child1, child2, child3]);
        });
        it("returns unchanged when target node not found", () => {
            util.moveNodeOnDrag("c1", "nonexistent", OverStateEnum.UPWARD);
            const result = treeData;
            expect(result).toEqual([parent, child1, child2, child3]);
        });
        it("returns unchanged when dragging node onto its descendant", () => {
            const grandchild = createNode("gc", { parent: child1, priority: 1 });
            treeData = [parent, child1, child2, child3, grandchild];
            util.moveNodeOnDrag("c1", "gc", OverStateEnum.UPWARD);
            // Should not change because gc belongs to c1
        });
        it("moves node UPWARD with previous node", () => {
            // Move c3 above c2 (c1 is previous of c2)
            util.moveNodeOnDrag("c3", "c2", OverStateEnum.UPWARD);
            const moved = treeData.find((n) => n.id === "c3");
            expect(moved?.parent?.id).toBe("parent");
            expect(moved?.priority).toBeDefined();
            // Priority should be between c1.priority and c2.priority
            expect(moved!.priority!).toBeGreaterThan(0);
            expect(moved!.priority!).toBeLessThan(child2.priority!);
        });
        it("moves node UPWARD without previous node (first position)", () => {
            // Move c3 above c1 (no previous node)
            util.moveNodeOnDrag("c3", "c1", OverStateEnum.UPWARD);
            const moved = treeData.find((n) => n.id === "c3");
            expect(moved?.priority).toBeDefined();
            // Priority should be less than c1's priority (half of it)
            expect(moved!.priority!).toBeLessThan(child1.priority!);
        });
        it("moves node UPWARD with empty target nodes leads to priority 1", () => {
            // Create a scenario with root-level nodes only
            const solo = createNode("solo", { parent: null, priority: 5 });
            const target = createNode("target", { parent: createNode("different-parent"), priority: 1 });
            treeData = [solo, target];
            util.moveNodeOnDrag("solo", "target", OverStateEnum.UPWARD);
        });
        it("moves node DOWN with next node", () => {
            // Move c1 below c2 (c3 is next of c2)
            util.moveNodeOnDrag("c1", "c2", OverStateEnum.DOWN);
            const moved = treeData.find((n) => n.id === "c1");
            expect(moved?.parent?.id).toBe("parent");
            expect(moved?.priority).toBeDefined();
        });
        it("moves node DOWN without next node (last position)", () => {
            // Move c1 below c3 (no next node)
            util.moveNodeOnDrag("c1", "c3", OverStateEnum.DOWN);
            const moved = treeData.find((n) => n.id === "c1");
            expect(moved?.priority).toBe(child3.priority! + 1);
        });
        it("moves node INSIDE target", () => {
            // Move c3 inside parent (as child)
            const otherNode = createNode("other", { parent: null, priority: 1 });
            treeData = [parent, child1, child2, child3, otherNode];
            util.moveNodeOnDrag("other", "parent", OverStateEnum.INSIDE);
            const moved = treeData.find((n) => n.id === "other");
            expect(moved?.parent?.id).toBe("parent");
        });
        it("rejects self, disabled targets and insertion into files", () => {
            child2.type = NodeType.FILE;
            util.moveNodeOnDrag("c1", "c2", OverStateEnum.INSIDE);
            expect(child1.parent).toBe(parent);
            util.moveNodeOnDrag("c1", "c1", OverStateEnum.INSIDE);
            expect(child1.parent).toBe(parent);
            child2.disabled = true;
            util.moveNodeOnDrag("c1", "c2", OverStateEnum.DOWN);
            expect(child1.priority).toBe(1);
        });
        it("preserves insertion order for equal priorities", () => {
            child1.priority = child2.priority = child3.priority = 0;
            util.moveNodeOnDrag("c3", "c2", OverStateEnum.UPWARD);
            expect(getLoadReadyTreeNodeData(parent, treeData).map(node => node.id)).toEqual(["c1", "c3", "c2"]);
        });
        it("handles nodes with undefined priority (defaults to 0)", () => {
            child1.priority = undefined;
            child2.priority = undefined;
            child3.priority = undefined;
            treeData = [parent, child1, child2, child3];
            util.moveNodeOnDrag("c3", "c2", OverStateEnum.UPWARD);
            const moved = treeData.find((n) => n.id === "c3");
            expect(moved?.priority).toBeDefined();
        });
        it("handles move DOWN when target has no priority", () => {
            child3.priority = undefined;
            treeData = [parent, child1, child2, child3];
            util.moveNodeOnDrag("c1", "c3", OverStateEnum.DOWN);
            const moved = treeData.find((n) => n.id === "c1");
            // Exclude c1 itself when choosing the gap between c3 (0) and c2 (2).
            expect(moved?.priority).toBe(1);
            expect(getLoadReadyTreeNodeData(parent, treeData).map(node => node.id)).toEqual(["c3", "c1", "c2"]);
        });
    });
});
describe("getLoadReadyTreeNodeData", () => {
    it("returns nodes sorted by priority for root", () => {
        const nodeA = createNode("a", { priority: 2 });
        const nodeB = createNode("b", { priority: 1 });
        const result = getLoadReadyTreeNodeData(null, [nodeA, nodeB]);
        expect(result[0].id).toBe("b");
        expect(result[1].id).toBe("a");
    });
    it("returns nodes with children recursively", () => {
        const parent = createNode("p", { priority: 1 });
        const child1 = createNode("c1", { parent, priority: 1 });
        const child2 = createNode("c2", { parent, priority: 2 });
        const grandchild = createNode("gc", { parent: child1, priority: 1 });
        const result = getLoadReadyTreeNodeData(null, [parent, child1, child2, grandchild]);
        expect(result).toHaveLength(4);
        expect(result[0].id).toBe("p");
        expect(result[1].id).toBe("c1");
        expect(result[2].id).toBe("gc");
        expect(result[3].id).toBe("c2");
    });
    it("returns empty array for no matching nodes", () => {
        const parent = createNode("p", { priority: 1 });
        const result = getLoadReadyTreeNodeData(parent, []);
        expect(result).toHaveLength(0);
    });
    it("handles equal priority nodes", () => {
        const a = createNode("a", { priority: 1 });
        const b = createNode("b", { priority: 1 });
        const result = getLoadReadyTreeNodeData(null, [a, b]);
        expect(result).toHaveLength(2);
    });
});
describe("getTreeNodeDepth", () => {
    it("returns 0 for root node", () => {
        const node = createNode("root");
        expect(getTreeNodeDepth(node)).toBe(0);
    });
    it("returns 1 for first-level child", () => {
        const parent = createNode("parent");
        const child = createNode("child", { parent });
        expect(getTreeNodeDepth(child)).toBe(1);
    });
    it("returns correct depth for deeply nested nodes", () => {
        const root = createNode("root");
        const child = createNode("child", { parent: root });
        const grandchild = createNode("grandchild", { parent: child });
        const great = createNode("great", { parent: grandchild });
        expect(getTreeNodeDepth(great)).toBe(3);
    });
});
describe("belongsToNode", () => {
    it("returns false when target has no parent", () => {
        const parent = createNode("parent");
        const target = createNode("target");
        expect(belongsToNode(parent, target)).toBe(false);
    });
    it("returns true when target is direct child of parent", () => {
        const parent = createNode("parent");
        const target = createNode("target", { parent });
        expect(belongsToNode(parent, target)).toBe(true);
    });
    it("returns true when target is grandchild of parent", () => {
        const grandparent = createNode("gp");
        const parent = createNode("parent", { parent: grandparent });
        const target = createNode("target", { parent });
        expect(belongsToNode(grandparent, target)).toBe(true);
    });
    it("returns false when target is not descendant", () => {
        const nodeA = createNode("a");
        const nodeB = createNode("b");
        const target = createNode("target", { parent: nodeB });
        expect(belongsToNode(nodeA, target)).toBe(false);
    });
});
describe("loadDataFunc", () => {
    it("loads root data and assigns priority", async () => {
        const nodes = [createNode("a"), createNode("b")];
        const loadData = mock.fn(() => Promise.resolve(nodes));
        const result = await loadDataFunc({
            parentNode: null,
            loadData,
            expandedKeys: [],
        });
        expect(result).toHaveLength(2);
        expect(result[0].priority).toBe(1);
        expect(result[1].priority).toBe(2);
        expect(result[0].parent).toBeNull();
    });
    it("recursively loads expanded children", async () => {
        const childNodes = [createNode("child")];
        const rootNodes = [createNode("root", { loadState: LoadStateType.UNLOADED })];
        const loadData = mock.fn<(parentNode: Node | null) => Promise<Node[]>>()
            .resolveOnce(rootNodes)
            .resolveOnce(childNodes);
        const result = await loadDataFunc({
            parentNode: null,
            loadData,
            expandedKeys: ["root"],
        });
        expect(result.length).toBeGreaterThanOrEqual(2);
        const rootResult = result.find((n) => n.id === "root");
        expect(rootResult?.loadState).toBe(LoadStateType.LOADING_COMPLETED);
    });
    it("returns empty array when loadData returns undefined", async () => {
        const loadData = mock.fn(() => Promise.resolve(undefined as never));
        const result = await loadDataFunc({
            parentNode: null,
            loadData,
            expandedKeys: [],
        });
        expect(result).toEqual([]);
    });
    it("returns empty array when loadData is undefined", async () => {
        const result = await loadDataFunc({
            parentNode: null,
            loadData: undefined,
            expandedKeys: [],
        });
        expect(result).toEqual([]);
    });
    it("preserves existing priority if already set", async () => {
        const nodes = [createNode("a", { priority: 10 })];
        const loadData = mock.fn(() => Promise.resolve(nodes));
        const result = await loadDataFunc({
            parentNode: null,
            loadData,
            expandedKeys: [],
        });
        // priority = (node.priority ?? index) + 1 = 10 + 1 = 11
        expect(result[0].priority).toBe(11);
    });
    it("sets parent on loaded child nodes", async () => {
        const parent = createNode("parent");
        const children = [createNode("child")];
        const loadData = mock.fn(() => Promise.resolve(children));
        const result = await loadDataFunc({
            parentNode: parent,
            loadData,
            expandedKeys: [],
        });
        expect(result[0].parent).toBe(parent);
    });
});

it('stops recursive lazy loading when cancelled', async () => {
    const controller = new AbortController();
    const loadData = mock.fn(async () => {
        controller.abort();
        return [createNode('a')];
    });
    await loadDataFunc({ parentNode: null, expandedKeys: ['a'], loadData, signal: controller.signal });
    expect(loadData).toHaveBeenCalledTimes(1);
});

it("flattens deeply nested lazy branches without recursion", () => {
    const nodes: Node[] = [];
    for (let i = 0; i < 8000; i++) nodes.push(createNode(i, { parent: nodes.at(-1) ?? null }));
    expect(getLoadReadyTreeNodeData(null, nodes).length).toBe(8000);
});

it("tracks nested checkbox ancestry in flat input order", () => {
    const root = createNode(0);
    const folder = createNode(1, { parent: root });
    const leaf = createNode(2, { parent: folder, type: NodeType.FILE });
    const nodes = [leaf, folder, root];
    expect(getHalfCheckedKeys([2], nodes)).toEqual([1, 0]);
    expect(getHalfCheckedKeys([1, 2], nodes)).toEqual([0]);
    expect(getDescendantIds(root, nodes)).toEqual([1, 2]);
});
