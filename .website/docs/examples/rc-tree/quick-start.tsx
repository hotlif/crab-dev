import { useState } from "@crab-dev/aot-dom";
import Tree, { LoadStateType, NodeType, type Node } from "@crab-dev/rc-tree";

const loadState = LoadStateType.LOADING_COMPLETED;
const root: Node = { id: "root", title: "项目", parent: null, type: NodeType.FOLDER, loadState };
const nodes: Node[] = [
    root,
    { id: "file", title: "README.md", parent: root, type: NodeType.FILE, loadState },
];

export default function Example() {
    const [expanded, setExpanded] = useState<string[]>(["root"]);
    const [data, setData] = useState(nodes);
    return <Tree width={280} height={160} treeData={data}
        onTreeNodeChange={setData} expandedKeys={expanded}
        onExpandedKeysChange={keys => setExpanded(keys.map(String))} />;
}
