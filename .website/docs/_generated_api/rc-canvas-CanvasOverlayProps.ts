// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type CanvasOverlayState = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;

export interface CanvasOverlayProps {
    /**
     * Anchor in the nearest Group’s coordinates. Contents remain in CSS pixels.
     */
    "x": number;

    /**
     * 纵坐标。
     */
    "y": number;

    /**
     * 组件内显示的内容。
     */
    "children": Child | ((state: CanvasOverlayState) => Child);

    /**
     * 控制重叠内容的绘制顺序。
     */
    "zIndex"?: number;
}
