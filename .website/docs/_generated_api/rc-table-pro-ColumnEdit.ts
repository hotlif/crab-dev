// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type ColumnRule = DocsTypePlaceholder;
type Condition = DocsTypePlaceholder;
type FieldValue = DocsTypePlaceholder;
type Linkage = DocsTypePlaceholder;
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };

export interface ColumnEdit {
    /**
     * 当前行的草稿满足条件才允许写入。
     */
    "when"?: Condition;

    /**
     * 通过 table.getDefaults() 取得的新行初值，不覆盖已有行。
     */
    "defaultValue"?: FieldValue;

    /**
     * 传给已注册编辑器的标量属性。
     */
    "props"?: Record<string, FieldValue>;

    /**
     * 按顺序检查当前值，遇到错误显示对应提示。
     */
    "rules"?: ColumnRule[];

    /**
     * 值变化后清空或回填同一行的其他字段。
     */
    "linkage"?: Linkage[];
}
