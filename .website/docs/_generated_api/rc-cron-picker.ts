// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type CronPickerChangeDetails = DocsTypePlaceholder;
type DataValue = DocsTypePlaceholder;
type DropdownOpenChangeDetails = DocsTypePlaceholder;
type HTMLInputElement = DocsTypePlaceholder;
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface CronPickerProps {
    /**
     * 以空格分隔的说明元素 ID，与内置说明和计数合并。
     */
    "aria-describedby"?: string;

    /**
     * 与输入框关联的可见标签。固定显示在控件上方。
     */
    "label"?: string;

    /**
     * 字段外观，默认 outlined；bordered=false 时由宿主提供外观。
     */
    "appearance"?: "outlined" | "filled";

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
     * 引用提供无障碍名称的元素 ID。
     */
    "aria-labelledby"?: DataValue;

    /**
     * 向辅助技术标记输入值是否无效。
     */
    "aria-invalid"?: DataValue;

    /**
     * 向辅助技术标记内容是否仍在更新。
     */
    "aria-busy"?: DataValue;

    /**
     * 受控值。收到 onValueChange 后由调用方更新。 与 defaultValue 互斥，不能同时提供。
     */
    "value"?: string;

    /**
     * 非受控模式的初始值，后续变化由组件管理。 与 value 互斥，不能同时提供。
     */
    "defaultValue"?: string;

    /**
     * 值变化时接收新值。受控模式下请同步更新 value。
     */
    "onValueChange"?: ((value: string, details: CronPickerChangeDetails) => void);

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
     * 控件尺寸,默认 medium
     */
    "size"?: 'large' | 'medium' | 'small';

    /**
     * 是否禁用
     * @default false
     */
    "disabled"?: boolean;

    /**
     * 外部校验状态,影响边框颜色;输入了非法表达式时组件会自行显示 error 态
     */
    "status"?: 'error' | 'warning';

    /**
     * 占位提示,默认 `* * * * *`
     */
    "placeholder"?: string;

    /**
     * 弹层内"接下来执行时间"预览条数,传 0 关闭预览,默认 5
     * @default 5
     */
    "previewCount"?: number;

    /**
     * 输入框元素的 ref
     */
    "ref"?: RefTarget<HTMLInputElement>;

    /**
     * 自定义类名,作用于触发器容器
     */
    "className"?: string;

    /**
     * 无障碍名称,默认 "Cron 表达式"
     */
    "aria-label"?: string;
}
