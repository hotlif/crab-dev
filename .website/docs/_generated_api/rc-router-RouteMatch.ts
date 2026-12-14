// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Handle = DocsTypePlaceholder;
type Params = DocsTypePlaceholder;

export interface RouteMatch {
    /**
     * 匹配的路由标识。
     */
    "id": string;

    /**
     * 已匹配的路径。
     */
    "pathname": string;

    /**
     * 子路由继续匹配时使用的基础路径。
     */
    "pathnameBase": string;

    /**
     * 从路径解析出的动态参数。
     */
    "params": Params;

    /**
     * 路由定义附带的自定义数据。
     */
    "handle": Handle | undefined;
}
