// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type AlertType = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;
type DataValue = DocsTypePlaceholder;
type DOMEvent<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type HTMLButtonElement = DocsTypePlaceholder;
type MouseEvent = DocsTypePlaceholder;

export interface AlertProps {
    /**
     * 组件内显示的内容。
     */
    "children"?: Child;

    /**
     * 为缺少可见标签的控件提供无障碍名称。
     */
    "aria-label"?: (DataValue) & (string);

    /**
     * 警告类型
     * @default ’info’
     */
    "type"?: AlertType;

    /**
     * 标题
     */
    "title"?: Child;

    /**
     * 是否显示图标
     * @default true
     */
    "showIcon"?: boolean;

    /**
     * 自定义图标
     */
    "icon"?: Child;

    /**
     * 是否可关闭
     * @default false
     */
    "closable"?: boolean;

    /**
     * 自定义关闭按钮，设置为 false 可隐藏
     */
    "closeIcon"?: Child | false;

    /**
     * 关闭回调
     */
    "onClose"?: (e: DOMEvent<HTMLButtonElement, MouseEvent>) => void;

    /**
     * 操作区域，位于右侧关闭按钮左侧
     */
    "action"?: Child;
}
