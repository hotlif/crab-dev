// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type AbortSignal = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;

export interface FormDataSourceOptions {
    /**
     * 表单挂载时自动调用，也可通过 dataSource.query() 重新加载。
     */
    "query"?: ((signal: AbortSignal) => Promise<T>);

    /**
     * 保存成功可返回服务端规范化后的完整记录。
     */
    "save"?: ((values: T, signal: AbortSignal) => Promise<T | void>);
}
