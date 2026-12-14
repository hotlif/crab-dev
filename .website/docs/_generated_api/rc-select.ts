// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Array<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Child = DocsTypePlaceholder;
type DOMEvent<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type DropdownOpenChangeDetails = DocsTypePlaceholder;
type HTMLDivElement = DocsTypePlaceholder;
type HTMLElement = DocsTypePlaceholder;
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type SelectChangeDetails = DocsTypePlaceholder;
type SelectOption = DocsTypePlaceholder;
type SelectOptionOrGroup = DocsTypePlaceholder;

export interface SelectProps {
    /**
     * 是否自动聚焦输入
     */
    "autoFocus"?: boolean;

    /**
     * 为缺少可见标签的控件提供无障碍名称。
     */
    "aria-label"?: string;

    /**
     * 引用提供无障碍名称的元素 ID。
     */
    "aria-labelledby"?: string;

    /**
     * 引用提供补充说明的元素 ID。
     */
    "aria-describedby"?: string;

    /**
     * 字段外观，默认 outlined
     * @default outlined
     */
    "appearance"?: "outlined" | "filled";

    /**
     * 始终显示在选择框上方的标签
     */
    "label"?: string;

    /**
     * 字段下方的辅助说明
     */
    "supportingText"?: string;

    /**
     * 错误说明；提供时自动启用 error 状态并替换辅助说明
     */
    "errorText"?: string;

    /**
     * 警告会替换帮助文字，保留有效输入，允许继续提交。
     */
    "warningText"?: string;

    /**
     * 表单必填语义与标签星号
     */
    "required"?: boolean;

    /**
     * combobox 容器 DOM 节点的 ref
     */
    "ref"?: RefTarget<HTMLDivElement>;

    /**
     * 数据源：支持扁平选项数组或分组数组
     */
    "options": SelectOptionOrGroup[];

    /**
     * 占位符文本
     */
    "placeholder"?: string;

    /**
     * 是否禁用整个组件
     */
    "disabled"?: boolean;

    /**
     * 是否可搜索（显示输入框以过滤选项）
     */
    "searchable"?: boolean;

    /**
     * 组件尺寸；省略时继承 ConfigProvider，未配置时为 medium
     */
    "size"?: "large" | "medium" | "small";

    /**
     * 状态：用于显示错误或警告的边框样式
     */
    "status"?: "error" | "warning";

    /**
     * 是否允许清除；有已选项且未禁用时，悬停字段或聚焦尾部按钮会将箭头切换为清除
     */
    "allowClear"?: boolean;

    /**
     * 是否处于加载状态（显示加载指示器）
     */
    "loading"?: boolean;

    /**
     * 多选时的最大展示 tag 数量，超出则简写为 +n
     */
    "maxTagCount"?: number;

    /**
     * 无匹配项时的自定义渲染内容
     */
    "notFoundContent"?: Child;

    /**
     * 下拉菜单额外 className
     */
    "popupClassName"?: string;

    /**
     * 下拉宽度是否与 Select 宽度保持一致
     */
    "popupMatchSelectWidth"?: boolean;

    /**
     * 自定义选项渲染函数，提供当前选项及其选中状态
     */
    "optionRender"?: (option: SelectOption, info: { selected: boolean; }) => Child;

    /**
     * 自定义 tag 渲染（多选时）
     */
    "tagRender"?: (option: SelectOption, onClose: (event?: DOMEvent<HTMLElement>) => void) => Child;

    /**
     * 自定义下拉菜单整体渲染（包裹原始菜单）
     */
    "dropdownRender"?: (menu: Child) => Child;

    /**
     * 受控值。收到 onValueChange 后由调用方更新。 与 defaultValue 互斥，不能同时提供。
     */
    "value"?: string | null | Array<string>;

    /**
     * 非受控模式的初始值，后续变化由组件管理。 与 value 互斥，不能同时提供。
     */
    "defaultValue"?: string | null | Array<string>;

    /**
     * 选项变化时接收新值和操作详情。单选返回字符串或 null，多选返回字符串数组。
     */
    "onValueChange"?: (((value: string | null, details: SelectChangeDetails) => void)) | (((value: string[], details: SelectChangeDetails) => void));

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

    /**
     * 开启多选，值使用字符串数组。单选清空时值为 null。
     * @default false
     */
    "multiple"?: false | true;
}
