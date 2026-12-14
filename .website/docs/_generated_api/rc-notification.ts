// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type Direction = DocsTypePlaceholder;
type NotificationOpenChangeDetails = DocsTypePlaceholder;

export interface NotificationProps {
    /**
     * 退出动画完成后调用。
     */
    "onExitComplete"?: () => void;

    /**
     * 叠层序号：1 为最前层，2、3 为后方卡片。
     */
    "stack"?: number;

    /**
     * 消息的标题信息
     */
    "title"?: Child;

    /**
     * 消息通知显示的位置
     */
    "direction"?: Direction;

    /**
     * 消息通知的内容
     */
    "children"?: Child;

    /**
     * 是否显示进度条
     */
    "showProgress"?: boolean;

    /**
     * 消息通知的持续时间，单位为毫秒
     */
    "duration"?: number;

    /**
     * 剩余时间，单位为毫秒
     */
    "remaining"?: number;

    /**
     * 改变此值时重新启动倒计时进度动画。
     */
    "progressKey"?: string | number;

    /**
     * 是否暂停进度动画
     */
    "paused"?: boolean;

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
    "onOpenChange"?: ((open: boolean, details: NotificationOpenChangeDetails) => void);
}
