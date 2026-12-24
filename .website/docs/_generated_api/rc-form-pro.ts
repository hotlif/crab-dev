// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type AbortSignal = DocsTypePlaceholder;
type FormDataSource<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type FormField<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type FormProInstance<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;

export interface FormProProps {
    /**
     * 每个字段名在表单内唯一。
     */
    "fields": readonly FormField<T>[] | ((signal: AbortSignal) => Promise<readonly FormField<T>[]>);

    /**
     * 可选的 useFormPro 实例。省略时组件自行管理草稿。
     */
    "form"?: FormProInstance<T>;

    /**
     * 可选的 useFormDataSource 实例。省略时仅在内存中保存。
     */
    "dataSource"?: FormDataSource<T>;

    /**
     * 最大列数，容器变窄时自动减少。
     */
    "columns"?: number;

    /**
     * 大步滚轮输入默认平滑滚动，设为 false 可关闭缓动。
     */
    "smoothWheel"?: boolean;

    /**
     * 最大视口高度，单位 px。
     */
    "height"?: number;

    /**
     * 单行占用高度，含标签、编辑器和错误信息。
     */
    "rowHeight"?: number;
}
