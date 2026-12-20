// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type SVGSVGElement = DocsTypePlaceholder;

export interface IconProps {
    /**
     * 正方形的边长。数字表示像素，也可以传入 1.25em 等 CSS 长度。默认 1em。
     */
    "size"?: number | string;

    /**
     * 图标颜色。省略时继承周围文字的颜色。
     */
    "color"?: string;

    /**
     * 独立传达信息时提供的可访问名称。省略或只有空白时作为装饰隐藏。
     */
    "label"?: string;

    /**
     * 线形图标在坐标系内的描边宽度。默认 1.8，实心图标忽略此项。
     */
    "strokeWidth"?: number;

    /**
     * 附加在 SVG 上的类名。
     */
    "className"?: string;

    /**
     * 指向 SVG 根节点。
     */
    "ref"?: RefTarget<SVGSVGElement>;

    /**
     * SVG path 的 d 数据。多个子路径用 M 分隔。
     */
    "path": string;

    /**
     * SVG 坐标系，默认 0 0 24 24。
     */
    "viewBox"?: string;

    /**
     * 实心模式使用奇偶填充规则，默认采用圆角线形描边。
     */
    "filled"?: boolean;
}
