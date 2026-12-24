// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Readonly<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type T = DocsTypePlaceholder;

export interface TableDataResult {
    /**
     * 本次请求范围内的完整记录。
     */
    "rows": T[];

    /**
     * 筛选后、分页前的总行数。
     */
    "total": number;

    /**
     * 服务端的全部匹配结果汇总，按叶子列 name 映射到最终展示值。
     */
    "summary"?: Readonly<Record<string, string | number | null>>;
}
