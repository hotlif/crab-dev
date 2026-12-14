// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type HTMLSpanElement = DocsTypePlaceholder;
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type SpinSize = DocsTypePlaceholder;

export interface ExpressiveSpinIndicatorProps {
    /**
     * 设置组件尺寸。
     */
    "size"?: SpinSize;

    /**
     * 接收挂载后的元素或组件实例，具体类型见签名。
     */
    "ref"?: RefTarget<HTMLSpanElement>;
}
