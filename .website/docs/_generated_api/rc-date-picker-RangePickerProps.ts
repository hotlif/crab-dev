// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type DatePickerPanelProps = DocsTypePlaceholder;
type DropdownOpenChangeDetails = DocsTypePlaceholder;
type HTMLInputElement = DocsTypePlaceholder;
type PickerValueChangeDetails = DocsTypePlaceholder;
type RangePickerPreset = DocsTypePlaceholder;
type RangePickerValue = DocsTypePlaceholder;
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface RangePickerProps {
    /**
     * 与输入框关联的可见标签。固定显示在控件上方。
     */
    "label"?: string;

    /**
     * input 元素的 ref
     */
    "ref"?: RefTarget<HTMLInputElement>;

    /**
     * 字段外观，默认 outlined；bordered=false 时由宿主提供外观。
     */
    "appearance"?: "outlined" | "filled";

    /**
     * 设置单行文本输入框的大小，默认为 medium
     */
    "size"?: "large" | "medium" | "small";

    /**
     * 输入框下方的辅助说明，自动加入 aria-describedby。
     */
    "supportingText"?: string;

    /**
     * 错误说明；提供时自动启用 error 状态并替换辅助说明。
     */
    "errorText"?: string;

    /**
     * 警告会替换帮助文字，保留有效输入，允许继续提交。
     */
    "warningText"?: string;

    /**
     * 前缀图标
     */
    "prefix"?: Child;

    /**
     * 验证状态，影响边框颜色以提供即时反馈
     */
    "status"?: "error" | "warning";

    /**
     * 是否显示外层边框/背景/阴影，默认为 true。 设为 false 时容器变为无样式（透明、无边框、高度随内容自适应）， 用于嵌入到已有边框的宿主容器中（例如作为另一个组件内部的搜索框）
     */
    "bordered"?: boolean;

    /**
     * 是否显示字符计数，配合 maxLength 使用
     */
    "showCount"?: boolean;

    /**
     * 允许选择的起止日，按 timeZone 判断，首尾均可选。
     */
    "range"?: DatePickerPanelProps['range'];

    /**
     * 显示和选择使用的时区，默认采用宿主时区。
     */
    "timeZone"?: string;

    /**
     * 每周首日，1 为周一，7 为周日。
     */
    "weekStartDay"?: DatePickerPanelProps['weekStartDay'];

    /**
     * 日历语言，默认继承 ConfigProvider。
     */
    "locale"?: string;

    /**
     * 编辑开始和结束时分。
     */
    "showTime"?: boolean;

    /**
     * 默认提供今天、近 7 天和近 30 天。空数组隐藏快捷区间。
     */
    "presets"?: readonly RangePickerPreset[];

    /**
     * 自定义已确认区间的字段文本。
     */
    "renderDisplayString"?: (value: RangePickerValue | null) => string;

    /**
     * 受控值。收到 onValueChange 后由调用方更新。 与 defaultValue 互斥，不能同时提供。
     */
    "value"?: RangePickerValue | null;

    /**
     * 非受控模式的初始值，后续变化由组件管理。 与 value 互斥，不能同时提供。
     */
    "defaultValue"?: RangePickerValue | null;

    /**
     * 值变化时接收新值。受控模式下请同步更新 value。
     */
    "onValueChange"?: ((value: RangePickerValue | null, details: PickerValueChangeDetails) => void);

    /**
     * 控制是否打开。受控模式下通过 onOpenChange 同步状态。 与 defaultOpen 互斥，不能同时提供。
     */
    "open"?: boolean;

    /**
     * 非受控模式下首次渲染时是否打开。 与 open 互斥，不能同时提供。
     */
    "defaultOpen"?: boolean;

    /**
     * 请求打开或关闭时接收下一次的打开状态。
     */
    "onOpenChange"?: ((open: boolean, details: DropdownOpenChangeDetails) => void);
}
