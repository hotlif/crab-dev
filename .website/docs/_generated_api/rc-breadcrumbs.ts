// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type BreadcrumbsItem = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;

export interface BreadcrumbsProps {
    /**
     * 按显示顺序排列的条目。
     */
    "items": BreadcrumbsItem[];

    /**
     * 暂无说明。
     * @default ’/’
     */
    "separator"?: Child;

    /**
     * 限制可见条目的数量。
     */
    "maxCount"?: number;

    /**
     * 替代被折叠条目的内容。
     * @default ’... ’
     */
    "ellipsis"?: Child;

    /**
     * 用展开按钮公开 maxCount 折叠的路径。
     * @default false
     */
    "expandCollapsed"?: boolean;

    /**
     * 展开按钮的可访问名称，缺省跟随当前语言。
     */
    "expandLabel"?: string;
}
