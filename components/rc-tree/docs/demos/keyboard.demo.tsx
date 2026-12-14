import AutoSizer from "@crab-dev/rc-auto-sizer";
import { useConfig } from "@crab-dev/rc-config-provider";
import { treeMeasureStyle, demoStackStyle, demoNoteStyle, keyboardHelpStyle } from "../demo-layout.js";
export const meta = {
    title: "键盘导航",
    description: "点击树组件后可使用键盘操作：`↑↓` 移动焦点，LTR 时 `→` 展开文件夹、`←` 折叠或跳转到父节点；RTL 时左右键交换。`Enter` 选中/取消选中当前节点。",
};

import { type Key, useState } from "@crab-dev/aot-dom";
import RcTree, { LoadStateType, NodeType, type Node, useTreeData } from "../../src/index.js";

const buildNodes = (): Node[] => {
    const root1: Node = { id: "r1", type: NodeType.FOLDER, title: "文档", parent: null, loadState: LoadStateType.LOADING_COMPLETED };
    const root2: Node = { id: "r2", type: NodeType.FOLDER, title: "图片", parent: null, loadState: LoadStateType.LOADING_COMPLETED };
    const root3: Node = { id: "r3", type: NodeType.FOLDER, title: "视频", parent: null, loadState: LoadStateType.LOADING_COMPLETED };

    const r1c1: Node = { id: "r1c1", type: NodeType.FOLDER, title: "工作", parent: root1, loadState: LoadStateType.LOADING_COMPLETED };
    const r1c2: Node = { id: "r1c2", type: NodeType.FOLDER, title: "学习", parent: root1, loadState: LoadStateType.LOADING_COMPLETED };

    const r1c1f1: Node = { id: "r1c1f1", type: NodeType.FILE, title: "季度报告.docx", parent: r1c1, loadState: LoadStateType.LOADING_COMPLETED };
    const r1c1f2: Node = { id: "r1c1f2", type: NodeType.FILE, title: "项目计划.xlsx", parent: r1c1, loadState: LoadStateType.LOADING_COMPLETED };
    const r1c2f1: Node = { id: "r1c2f1", type: NodeType.FILE, title: "AOT DOM 笔记.md", parent: r1c2, loadState: LoadStateType.LOADING_COMPLETED };

    const r2f1: Node = { id: "r2f1", type: NodeType.FILE, title: "头像.png", parent: root2, loadState: LoadStateType.LOADING_COMPLETED };
    const r2f2: Node = { id: "r2f2", type: NodeType.FILE, title: "封面.jpg", parent: root2, loadState: LoadStateType.LOADING_COMPLETED };

    const r3f1: Node = { id: "r3f1", type: NodeType.FILE, title: "录屏.mp4", parent: root3, loadState: LoadStateType.LOADING_COMPLETED };

    return [root1, root2, root3, r1c1, r1c2, r1c1f1, r1c1f2, r1c2f1, r2f1, r2f2, r3f1];
};

const KeyboardDemo = () => {
    const { direction } = useConfig();
    const [expandedKeys, setExpandedKeys] = useState<Key[]>([]);
    const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);
    const [treeData, setTreeData] = useTreeData(buildNodes());

    return (
        <div className={demoStackStyle}>
            <div className={keyboardHelpStyle}>
                <strong>键盘快捷键：</strong>&nbsp;
                <kbd>↑</kbd><kbd>↓</kbd> 移动焦点 &nbsp;
                <kbd>{direction === 'rtl' ? '←' : '→'}</kbd> 展开 &nbsp;
                <kbd>{direction === 'rtl' ? '→' : '←'}</kbd> 折叠 / 跳父节点 &nbsp;
                <kbd>Enter</kbd> 选中
            </div>
            <AutoSizer disableHeight className={treeMeasureStyle}>
                {({ width }) => (
                    <RcTree key="tree"
                        height={300}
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
            {selectedKeys.length > 0 && (
                <p className={demoNoteStyle}>
                    已选中：{selectedKeys.join(", ")}
                </p>
            )}
        </div>
    );
};

export default KeyboardDemo;
