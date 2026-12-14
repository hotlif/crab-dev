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

export interface TableBlockQuery {
    /**
     * 当前列筛选条件。
     */
    "filters": Readonly<Record<string, string>>;

    /**
     * 查询关键词。
     */
    "keyword"?: string;

    /**
     * 请求范围的起始行索引。
     */
    "startIndex": number;

    /**
     * 请求范围的结束行索引。
     */
    "endIndex": number;

    /**
     * 当前排序条件。
     */
    "sort": readonly SortColumn[];

    /**
     * 监听此信号以取消过期请求。
     */
    "signal": AbortSignal;
}
