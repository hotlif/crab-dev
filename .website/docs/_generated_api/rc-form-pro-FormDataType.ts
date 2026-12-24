// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };

export interface FormDataType {
    /**
     * 传给编辑器的属性，字段配置优先。
     */
    "props"?: Record<string, unknown>;

    /**
     * 默认绑定 value，布尔型编辑器可指定 checked。
     */
    "binding"?: 'value' | 'checked';
}
