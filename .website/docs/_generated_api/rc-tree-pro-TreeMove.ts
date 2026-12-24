// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Id = DocsTypePlaceholder;

export interface TreeMove {
    /**
     * 匹配的路由标识。
     */
    "id": Id;

    /**
     * 暂无说明。
     */
    "targetId": Id;

    /**
     * 暂无说明。
     */
    "position": 'before' | 'after' | 'inside';

    /**
     * 移动后的父节点，null 表示根层。
     */
    "parentId": Id | null;
}
