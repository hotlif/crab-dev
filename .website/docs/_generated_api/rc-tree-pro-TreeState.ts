// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Id = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;

export interface TreeState {
    /**
     * 当前选中的节点键集合。
     */
    "selectedKeys": Id[];

    /**
     * 当前勾选的节点键集合。
     */
    "checkedKeys": Id[];

    /**
     * 当前展开的节点键集合。
     */
    "expandedKeys": Id[];

    /**
     * 暂无说明。
     */
    "getNode": (id: Id) => T | undefined;

    /**
     * 暂无说明。
     */
    "select": (ids: Id[]) => void;

    /**
     * 暂无说明。
     */
    "check": (ids: Id[]) => void;

    /**
     * 暂无说明。
     */
    "expand": (id: Id) => Promise<boolean>;

    /**
     * 暂无说明。
     */
    "collapse": (id: Id) => void;

    /**
     * 暂无说明。
     */
    "search": (keyword: string) => Promise<boolean>;

    /**
     * 按根到目标的路径加载、展开并选中节点。
     */
    "locate": (path: readonly Id[]) => Promise<boolean>;
}
