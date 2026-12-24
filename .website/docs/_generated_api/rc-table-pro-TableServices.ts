// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type AbortSignal = DocsTypePlaceholder;
type DictionaryOption = DocsTypePlaceholder;
type Key = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type TableChange = DocsTypePlaceholder;

export interface TableServices {
    /**
     * 以参数为键共享选项。返回的数据需覆盖已有值的回显。
     */
    "dict"?: ((request: { name: string; params: Record<string, unknown>; }, signal: AbortSignal) => Promise<DictionaryOption[]>);

    /**
     * 根据校验器名称、行 ID、字段名、值和当前行数据进行异步校验，返回 valid 和可选 message。
     */
    "validate"?: ((request: { validator: string; rowId: Key; field: string; value: unknown; dataRef: unknown; }, signal: AbortSignal) => Promise<{ valid: boolean; message?: string; }>);

    /**
     * 批量保存整组修改，拒绝时保留草稿。
     */
    "save"?: ((changes: TableChange[], signal: AbortSignal) => Promise<void>);
}
