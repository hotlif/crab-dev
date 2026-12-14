// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type DataValue = DocsTypePlaceholder;

export interface ProseScrollRegionProps {
    /**
     * 为缺少可见标签的控件提供无障碍名称。
     */
    "aria-label"?: (DataValue) & (string);

    /**
     * 引用提供无障碍名称的元素 ID。
     */
    "aria-labelledby"?: (DataValue) & (string);
}
