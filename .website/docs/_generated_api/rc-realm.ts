// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type EventHandlers<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type HTMLDivElement = DocsTypePlaceholder;
type Node = DocsTypePlaceholder;
type Readonly<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type RealmData = DocsTypePlaceholder;
type RealmError = DocsTypePlaceholder;
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Src = DocsTypePlaceholder;

export interface RealmProps {
    /**
     * 首次就绪期限，单位毫秒，默认 15000。
     * @default 15000
     */
    "timeout"?: number;

    /**
     * 透传 rc-spin 的 delay 防闪烁, 默认 300
     * @default 300
     */
    "delay"?: number;

    /**
     * 透传 rc-spin 的 tip；缺省根据 locale 显示加载提示
     */
    "tip"?: Child;

    /**
     * loading 期 Spin 包裹的占位内容（如 rc-skeleton）；默认 min-block-size 占位 div
     */
    "fallback"?: Child;

    /**
     * 自定义错误态，接收原始诊断；缺省为按 locale 显示的 rc-alert + 重试操作
     */
    "errorFallback"?: (error: RealmError, retry: () => void) => Child;

    /**
     * 远程内容就绪（已渲染 / 已 mount）回调
     */
    "onReady"?: () => void;

    /**
     * 任意阶段失败的原始诊断（含渲染期），不因 locale 改写；Base 已 Omit 原生 onError
     */
    "onError"?: (error: RealmError) => void;

    /**
     * ref 指向 Realm 容器 div
     */
    "ref"?: RefTarget<HTMLDivElement>;

    /**
     * 业务数据，已同步的 URL 按远程声明校验。
     */
    "remoteProps"?: RealmData;

    /**
     * 仅接收当前挂载的事件。
     */
    "events"?: EventHandlers<Record<string, unknown>>;

    /**
     * 交给远程组件的具名节点，节点改变时重挂。
     */
    "slots"?: Readonly<Record<string, Node>>;

    /**
     * 改变时销毁当前实例并重新挂载。
     */
    "instanceKey"?: string | number;

    /**
     * 关闭时释放当前挂载，默认开启。
     * @default true
     */
    "enabled"?: boolean;

    /**
     * 已授权的组件地址，可以在运行时传入。
     */
    "src": Src;
}
