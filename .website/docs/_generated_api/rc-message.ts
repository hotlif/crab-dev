// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type MessageType = DocsTypePlaceholder;

export interface MessageProps {
    /**
     * 控制是否打开。受控模式下通过 onOpenChange 同步状态。
     */
    "open"?: boolean;

    /**
     * 退出动画完成后调用。
     */
    "onExitComplete"?: () => void;

    /**
     * 配置消息堆叠显示。
     */
    "stack"?: number;

    /**
     * 显示自动关闭的倒计时进度。
     */
    "showProgress"?: boolean;

    /**
     * 距离自动关闭的剩余时间。
     */
    "remaining"?: number;

    /**
     * 改变此值时重新启动倒计时进度动画。
     */
    "progressKey"?: string | number;

    /**
     * 暂停自动关闭倒计时。
     */
    "paused"?: boolean;

    /**
     * 消息类型
     */
    "type"?: MessageType;

    /**
     * 消息内容
     */
    "content": Child;

    /**
     * 倒计时动画长度；自动关闭由 useMessage 管理，独立组件通过 open 控制。
     */
    "duration"?: number;

    /**
     * 自定义图标
     */
    "icon"?: Child;
}
