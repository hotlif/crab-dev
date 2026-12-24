// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Condition = DocsTypePlaceholder;
type FieldRef = DocsTypePlaceholder;
type FieldValue = DocsTypePlaceholder;
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };

export interface Linkage {
    /**
     * 仅当当前行满足条件时执行。
     */
    "when"?: Condition;

    /**
     * 先把指定列设为 null。
     */
    "clear"?: string[];

    /**
     * 按目标列名回填常量、其他字段值或字典选项属性。
     */
    "set"?: Record<string, FieldValue | FieldRef | { option: string; }>;
}
