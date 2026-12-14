import AutoSizer from "@crab-dev/rc-auto-sizer";
import { treeMeasureStyle } from "../demo-layout.js";
export const meta = {
    title: "基础用法",
    description: "最基本的树形组件用法，展示节点的展开、收起和选择功能。",
};

import { type Key, useState } from "@crab-dev/aot-dom";
import RcTree, { LoadStateType, NodeType, type Node, useTreeData } from "../../src/index.js";

const BasicDemo = () => {
    const [expandedKeys, setExpandedKeys] = useState<Key[]>([]);
    const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);
    const [treeData, setTreeData] = useTreeData();

    const loadData = (parentNode: Node | null) => {
        if (parentNode === null) {
            const nodes: Node[] = [];
            for (let i = 1; i <= 5; i += 1) {
                nodes.push({
                    id: i,
                    type: NodeType.FOLDER,
                    title: `节点 ${i}`,
                    parent: null,
                    loadState: LoadStateType.UNLOADED,
                });
            }
            return Promise.resolve(nodes);
        }

        return new Promise<Node[]>((resolve) => {
            setTimeout(() => {
                const children: Node[] = [];
                for (let i = 0; i < 3; i += 1) {
                    children.push({
                        id: `${parentNode.id}-${i}`,
                        type: i === 0 ? NodeType.FOLDER : NodeType.FOLDER,
                        title: `子节点 ${parentNode.id}-${i}`,
                        parent: parentNode,
                        loadState: LoadStateType.UNLOADED,
                    });
                }
                resolve(children);
            }, 300);
        });
    };

    return (
        <AutoSizer disableHeight className={treeMeasureStyle}>
            {({ width }) => (
                <RcTree key="tree"
                    height={300}
                    width={Math.min(width, 400)}
                    treeData={treeData}
                    onTreeNodeChange={setTreeData}
                    expandedKeys={expandedKeys}
                    selectedKeys={selectedKeys}
                    onSelectedKeysChange={(selectedKeys: Key[]) => {
                        setSelectedKeys(selectedKeys);
                    }}
                    onExpandedKeysChange={setExpandedKeys}
                    loadData={loadData}
                />
            )}
        </AutoSizer>
    );
};

export default BasicDemo;
