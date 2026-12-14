// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Exclude<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type HTMLDivElement = DocsTypePlaceholder;
type HTMLElement = DocsTypePlaceholder;
type ProseRoot = DocsTypePlaceholder;
type ProseSize = DocsTypePlaceholder;
type ProseTag = DocsTypePlaceholder;
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface ProseProps {
    /**
     * 排版尺寸变体
     * @default ’base’
     */
    "size"?: ProseSize;

    /**
     * 使用当前主题 inverse 背景配对的排版前景；承载容器需提供对应的 inverse 背景。
     * @default false
     */
    "invert"?: boolean;

    /**
     * 根元素的 HTML 标签名
     * @default ’div’
     */
    "as"?: (ProseTag) & ('div' | Exclude<ProseTag, 'div'> | ProseTag);

    /**
     * 根节点引用。默认元素为 HTMLDivElement，语义标签对应 HTMLElement。
     */
    "ref"?: (ProseRoot['ref']) & (RefTarget<HTMLDivElement> | null | RefTarget<HTMLElement> | null);
}
