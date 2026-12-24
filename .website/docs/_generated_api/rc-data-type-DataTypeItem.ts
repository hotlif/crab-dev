// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type DataTypeExtensions<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;

export interface DataTypeItem {
    /**
     * 业务配置中的 dataType，当前作用域内唯一。
     */
    "name": string;

    /**
     * 具体属性由消费组件绑定。
     */
    "editor": (props: never) => Child;

    /**
     * 消费组件声明的可选配置，例如 TablePro 的 table。
     */
    "extensions"?: DataTypeExtensions<T>;
}
