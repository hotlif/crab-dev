// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Error = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;

export interface FormDataSourceState {
    /**
     * 正在加载记录。
     */
    "loading": boolean;

    /**
     * 正在发送保存请求。
     */
    "saving": boolean;

    /**
     * 最近的请求异常。
     */
    "error": Error | null;

    /**
     * 加载记录并回填已连接的表单。请求失败或过期时返回 undefined。
     */
    "query": () => Promise<T | undefined>;

    /**
     * 直接保存记录，不执行表单校验。成功时返回保存后的完整记录。
     */
    "save": (values: T) => Promise<T | undefined>;
}
