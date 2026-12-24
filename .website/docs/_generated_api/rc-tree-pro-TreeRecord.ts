// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Id = DocsTypePlaceholder;

export interface TreeRecord {
    /**
     * 全树唯一且稳定的标识。
     */
    "id": Id;

    /**
     * 根节点可省略。
     */
    "parentId"?: Id | null;

    /**
     * 纯文本名称，也是本地搜索关键字。
     */
    "title": string;

    /**
     * 尚未加载的目录和可接收拖入的空目录应设为 true。
     */
    "hasChildren"?: boolean;

    /**
     * 禁用交互。
     */
    "disabled"?: boolean;

    /**
     * 引用 DataType 中注册的展示和编辑能力。
     */
    "dataType"?: string;
}
