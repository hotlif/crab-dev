import AutoSizer from "@crab-dev/rc-auto-sizer";
import Button from "@crab-dev/rc-button";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import { treeMeasureStyle, demoStackStyle } from "../demo-layout.js";
export const meta = {
    title: "全部展开 / 折叠",
    description: "通过 `TreeDataUtil` 提供的 `expandAll` 与 `collapseAll` 方法，一键展开或折叠所有 FOLDER 节点。",
};

import { type Key, useState } from "@crab-dev/aot-dom";
import RcTree, { LoadStateType, NodeType, type Node, useTreeData } from "../../src/index.js";

const buildNodes = (): Node[] => {
    const fe: Node = { id: "fe", type: NodeType.FOLDER, title: "前端", parent: null, loadState: LoadStateType.LOADING_COMPLETED };
    const be: Node = { id: "be", type: NodeType.FOLDER, title: "后端", parent: null, loadState: LoadStateType.LOADING_COMPLETED };

    const aot: Node = { id: "aot", type: NodeType.FOLDER, title: "AOT DOM", parent: fe, loadState: LoadStateType.LOADING_COMPLETED };
    const vue: Node = { id: "vue", type: NodeType.FOLDER, title: "Vue", parent: fe, loadState: LoadStateType.LOADING_COMPLETED };

    const node: Node = { id: "node", type: NodeType.FOLDER, title: "Node.js", parent: be, loadState: LoadStateType.LOADING_COMPLETED };
    const go: Node = { id: "go", type: NodeType.FOLDER, title: "Go", parent: be, loadState: LoadStateType.LOADING_COMPLETED };

    const hooks: Node = { id: "hooks", type: NodeType.FOLDER, title: "Hooks", parent: aot, loadState: LoadStateType.LOADING_COMPLETED };
    const components: Node = { id: "components", type: NodeType.FOLDER, title: "Components", parent: aot, loadState: LoadStateType.LOADING_COMPLETED };

    const useState_: Node = { id: "useState", type: NodeType.FILE, title: "useState.ts", parent: hooks, loadState: LoadStateType.LOADING_COMPLETED };
    const useEffect_: Node = { id: "useEffect", type: NodeType.FILE, title: "useEffect.ts", parent: hooks, loadState: LoadStateType.LOADING_COMPLETED };
    const button: Node = { id: "button", type: NodeType.FILE, title: "Button.tsx", parent: components, loadState: LoadStateType.LOADING_COMPLETED };

    const composable: Node = { id: "composable", type: NodeType.FOLDER, title: "Composables", parent: vue, loadState: LoadStateType.LOADING_COMPLETED };
    const ref_: Node = { id: "ref", type: NodeType.FILE, title: "ref.ts", parent: composable, loadState: LoadStateType.LOADING_COMPLETED };

    const koa: Node = { id: "koa", type: NodeType.FILE, title: "koa.ts", parent: node, loadState: LoadStateType.LOADING_COMPLETED };
    const gin: Node = { id: "gin", type: NodeType.FILE, title: "gin.go", parent: go, loadState: LoadStateType.LOADING_COMPLETED };

    return [fe, be, aot, vue, node, go, hooks, components, composable, useState_, useEffect_, button, ref_, koa, gin];
};

const ExpandAllDemo = () => {
    const [expandedKeys, setExpandedKeys] = useState<Key[]>([]);
    const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);
    const [treeData, setTreeData, treeDataUtils] = useTreeData(buildNodes());

    return (
        <div className={demoStackStyle}>
            <div className={css`display: flex; gap: ${token.space["component-gap"]}; flex-wrap: wrap;`}>
                <Button onClick={() => treeDataUtils.expandAll(keys => setExpandedKeys(keys))}>
                    展开全部
                </Button>
                <Button onClick={() => treeDataUtils.collapseAll(keys => setExpandedKeys(keys))}>
                    折叠全部
                </Button>
            </div>
            <AutoSizer disableHeight className={treeMeasureStyle}>
                {({ width }) => (
                    <RcTree key="tree"
                        height={320}
                        width={Math.min(width, 400)}
                        treeData={treeData}
                        onTreeNodeChange={setTreeData}
                        expandedKeys={expandedKeys}
                        selectedKeys={selectedKeys}
                        onSelectedKeysChange={(keys: Key[]) => setSelectedKeys(keys)}
                        onExpandedKeysChange={setExpandedKeys}
                    />
                )}
            </AutoSizer>
        </div>
    );
};

export default ExpandAllDemo;
