// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type DataTypeItem<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type T = DocsTypePlaceholder;

export interface DataTypeProps {
    /**
     * 注册到当前组件树的类型列表。同名项覆盖父级定义，更新时请替换数组。
     */
    "types": readonly DataTypeItem<T>[];

    /**
     * 组件内显示的内容。
     */
    "children": Child;
}
