// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type AvatarGroupItem = DocsTypePlaceholder;
type AvatarShape = DocsTypePlaceholder;
type AvatarSize = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;
type CSSProperties = DocsTypePlaceholder;
type DOMEvent<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type HTMLButtonElement = DocsTypePlaceholder;
type MouseEvent = DocsTypePlaceholder;

export interface AvatarGroupProps {
    /**
     * 按展示顺序排列的头像属性。重排列表时使用稳定的 key。
     */
    "items": readonly AvatarGroupItem[];

    /**
     * 根元素的内联样式。
     */
    "style"?: CSSProperties;

    /**
     * 统一的头像尺寸，可被子 Avatar 的 size prop 覆盖；传数字时单位为 px
     */
    "size"?: AvatarSize | number;

    /**
     * 统一的头像形状，可被子 Avatar 的 shape prop 覆盖
     */
    "shape"?: AvatarShape;

    /**
     * 最多显示的头像数量，超出部分折叠为 +N；0 隐藏成员头像但保留折叠摘要
     */
    "max"?: number;

    /**
     * 相邻头像之间的重叠量，负值表示重叠；传数字时单位为 px。默认使用 token 中定义的 `group.margin`
     */
    "spacing"?: number | string;

    /**
     * 自定义折叠计数的渲染内容；入参为隐藏数量与被隐藏的成员属性列表
     */
    "renderExtra"?: (hiddenCount: number, hiddenAvatars: readonly AvatarGroupItem[]) => Child;

    /**
     * 点击折叠计数时触发；提供后 `+N` 会变为可聚焦、可点击元素
     */
    "onExtraClick"?: (event: DOMEvent<HTMLButtonElement, MouseEvent>) => void;
}
