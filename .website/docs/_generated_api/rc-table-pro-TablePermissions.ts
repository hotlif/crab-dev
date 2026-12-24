// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };

export interface TablePermissions {
    /**
     * 设为 false 禁止移动本行。服务端保存时仍需核验权限。
     */
    "move"?: boolean;

    /**
     * 设为 false 时整行只读。
     */
    "edit"?: boolean;

    /**
     * 设为 false 时阻止数据源删除此行。
     */
    "remove"?: boolean;

    /**
     * 设为 false 时禁止勾选此行。
     */
    "select"?: boolean;

    /**
     * 按列名设置字段编辑限制，不能放宽行级权限。
     */
    "fields"?: Record<string, { edit?: boolean; }>;
}
