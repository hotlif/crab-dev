// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type AbortSignal = DocsTypePlaceholder;
type Readonly<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type SortColumn = DocsTypePlaceholder;

export interface TableQuery {
    /**
     * 当前列筛选条件。
     */
    "filters": Readonly<Record<string, string>>;

    /**
     * 查询关键词。
     */
    "keyword"?: string;

    /**
     * 从 1 开始的页码。
     */
    "page": number;

    /**
     * 每页请求的行数。
     */
    "pageSize": number;

    /**
     * 服务端排序条件，客户端排序时传空数组。
     */
    "sort": readonly SortColumn[];

    /**
     * 监听此信号以取消过期请求。
     */
    "signal": AbortSignal;
}
