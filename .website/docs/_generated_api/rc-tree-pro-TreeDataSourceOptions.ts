// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type AbortSignal = DocsTypePlaceholder;
type Id = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;
type TreeMove = DocsTypePlaceholder;

export interface TreeDataSourceOptions {
    /**
     * null 请求根层，其他值只返回对应目录的直接子节点。
     */
    "query": (parentId: Id | null, signal: AbortSignal) => Promise<readonly T[]>;

    /**
     * 返回命中项及其完整祖先链，按 id 去重。
     */
    "search"?: ((keyword: string, signal: AbortSignal) => Promise<readonly T[]>);

    /**
     * 保存相对顺序，失败时抛出异常。
     */
    "move"?: ((change: TreeMove, signal: AbortSignal) => Promise<void>);

    /**
     * 暂无说明。
     */
    "insert"?: ((record: T, signal: AbortSignal) => Promise<void>);

    /**
     * 暂无说明。
     */
    "update"?: ((record: T, signal: AbortSignal) => Promise<void>);

    /**
     * 暂无说明。
     */
    "remove"?: ((id: Id, signal: AbortSignal) => Promise<void>);
}
