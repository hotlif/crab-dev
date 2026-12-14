// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type DialogI18n = DocsTypePlaceholder;
type DialogOpenChangeDetails = DocsTypePlaceholder;
type DialogResultHandler = DocsTypePlaceholder;
type HTMLDialogElement = DocsTypePlaceholder;
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface DialogProps {
    /**
     * 对话框根元素（原生 dialog）的 ref
     */
    "ref"?: RefTarget<HTMLDialogElement>;

    /**
     * 国际化内容
     */
    "i18n"?: DialogI18n;

    /**
     * 标题
     */
    "title"?: Child;

    /**
     * 自定义标题区；undefined 使用默认标题和关闭按钮，null 隐藏。自定义时需提供可访问名称。
     */
    "header"?: Child;

    /**
     * 自定义操作区；undefined 使用默认取消和确定按钮，null 隐藏。
     */
    "footer"?: Child;

    /**
     * 是否在关闭的时候重置内容
     */
    "shouldResetContent"?: boolean;

    /**
     * 点击遮罩（对话框外部区域）是否触发取消并关闭，默认 `false`
     */
    "maskClosable"?: boolean;

    /**
     * 确定按钮点击时触发的事件，返回 `false` 则保持对话框打开，其余情况关闭
     */
    "onConfirm"?: DialogResultHandler;

    /**
     * 取消按钮点击时触发的事件，返回 `false` 则保持对话框打开，其余情况关闭
     */
    "onCancel"?: DialogResultHandler;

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
    "onOpenChange"?: ((open: boolean, details: DialogOpenChangeDetails) => void);
}
