// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type Mountable = DocsTypePlaceholder;
type Placement = DocsTypePlaceholder;
type TooltipOpenChangeDetails = DocsTypePlaceholder;
type TooltipTriggerProps = DocsTypePlaceholder;

export interface TooltipProps {
    /**
     * 提示文字内容
     */
    "title": Child;

    /**
     * 单个触发元素，或将 trigger.ref 交给原生控件的渲染函数
     */
    "children": Mountable | ((trigger: TooltipTriggerProps) => Mountable);

    /**
     * 气泡相对于触发元素的位置
     * @default ’top’
     */
    "placement"?: Placement;

    /**
     * 鼠标移入后延迟显示的毫秒数
     * @default 100
     */
    "mouseEnterDelay"?: number;

    /**
     * 鼠标离开触发元素和提示区域后延迟隐藏的毫秒数
     * @default 1500
     */
    "mouseLeaveDelay"?: number;

    /**
     * 是否显示箭头；M3 plain tooltip 默认不显示，保留为扩展选项
     * @default false
     */
    "arrow"?: boolean;

    /**
     * 浮层的自定义类名
     */
    "className"?: string;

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
    "onOpenChange"?: ((open: boolean, details: TooltipOpenChangeDetails) => void);
}
