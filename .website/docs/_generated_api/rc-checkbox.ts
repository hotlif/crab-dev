// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type CheckboxChangeDetails = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;
type DataValue = DocsTypePlaceholder;

export interface CheckboxProps {
    /**
     * 组件内显示的内容。
     */
    "children"?: Child;

    /**
     * 是否半选状态
     * @default false
     */
    "indeterminate"?: boolean;

    /**
     * 为缺少可见标签的控件提供无障碍名称。
     */
    "aria-label"?: (DataValue) & (string);

    /**
     * 复选框的大小, 默认为 medium
     */
    "size"?: 'large' | 'medium' | 'small';

    /**
     * Checkbox 的值, 在 CheckboxGroup 中使用
     */
    "value"?: string | number;

    /**
     * 控制是否选中。通过 onCheckedChange 同步选中状态。 与 defaultChecked 互斥，不能同时提供。
     */
    "checked"?: boolean;

    /**
     * 非受控模式下首次渲染时是否选中。 与 checked 互斥，不能同时提供。
     */
    "defaultChecked"?: boolean;

    /**
     * 选中状态变化时接收新的选中状态。
     */
    "onCheckedChange"?: ((checked: boolean, details: CheckboxChangeDetails) => void);
}
