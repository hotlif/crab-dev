// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type ConfigSize = DocsTypePlaceholder;
type DropdownOpenChangeDetails = DocsTypePlaceholder;
type HTMLAttributes<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type HTMLDivElement = DocsTypePlaceholder;

export interface DropdownContainerProps {
    /**
     * 浮层尺寸档；省略时继承最近的 ConfigProvider。
     */
    "size"?: ConfigSize;

    /**
     * 非模态交互移出整个触发器／浮层分支时关闭；默认由消费组件管理。
     */
    "closeOnFocusOut"?: boolean;

    /**
     * 下拉组件内容
     */
    "overlay": Child;

    /**
     * 浮层弹出面板的自定义类名
     */
    "overlayClassName"?: string;

    /**
     * 浮动面板的属性信息
     */
    "floatingContainerProps"?: HTMLAttributes<HTMLDivElement>;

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
