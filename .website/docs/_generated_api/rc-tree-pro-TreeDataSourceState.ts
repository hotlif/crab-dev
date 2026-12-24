// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Error = DocsTypePlaceholder;
type Id = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;
type TreeMove = DocsTypePlaceholder;

export interface TreeDataSourceState {
    /**
     * 当前视图的扁平记录。搜索结果与原树分开缓存。
     */
    "nodes": readonly T[];

    /**
     * 暂无说明。
     */
    "keyword": string;

    /**
     * 暂无说明。
     */
    "loading": boolean;

    /**
     * 暂无说明。
     */
    "pendingKeys": readonly (Id | null)[];

    /**
     * 暂无说明。
     */
    "searching": boolean;

    /**
     * 暂无说明。
     */
    "saving": boolean;

    /**
     * 当前路由捕获的错误。
     */
    "error": Error | null;

    /**
     * 暂无说明。
     */
    "writable": boolean;

    /**
     * 暂无说明。
     */
    "get": (id: Id) => T | undefined;

    /**
     * 暂无说明。
     */
    "pending": (id: Id | null) => boolean;

    /**
     * 同一目录复用进行中的请求，成功后缓存。
     */
    "load": (id: Id | null) => Promise<boolean>;

    /**
     * 清除搜索与子树缓存，重新请求根层。
     */
    "reload": () => Promise<boolean>;

    /**
     * 暂无说明。
     */
    "search": (keyword: string) => Promise<boolean>;

    /**
     * 暂无说明。
     */
    "canMove": (id: Id, targetId: Id, position: TreeMove["position"]) => boolean;

    /**
     * 暂无说明。
     */
    "move": (id: Id, targetId: Id, position: TreeMove["position"]) => Promise<boolean>;

    /**
     * 暂无说明。
     */
    "insert": (record: T) => Promise<boolean>;

    /**
     * 暂无说明。
     */
    "update": (record: T) => Promise<boolean>;

    /**
     * 暂无说明。
     */
    "remove": (id: Id) => Promise<boolean>;
}
