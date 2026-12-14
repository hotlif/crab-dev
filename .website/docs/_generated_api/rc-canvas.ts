// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type CanvasPalette = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;
type CSSProperties = DocsTypePlaceholder;
type HTMLCanvasElement = DocsTypePlaceholder;
type KeyboardEvent = DocsTypePlaceholder;
type Partial<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface CanvasProps {
    /**
     * 渲染区域的宽度。
     */
    "width"?: number;

    /**
     * 渲染区域的高度。
     */
    "height"?: number;

    /**
     * 自动填充父容器尺寸（ResizeObserver 驱动）。 开启时 width/height 被忽略；父容器必须有明确的 CSS 尺寸。
     * @default false
     */
    "fillParent"?: boolean;

    /**
     * 绘图分辨率；默认跟随当前文档的实际 devicePixelRatio，显式值优先。
     */
    "dpr"?: number;

    /**
     * 组件内显示的内容。
     */
    "children"?: Child;

    /**
     * 接收挂载后的元素或组件实例，具体类型见签名。
     */
    "ref"?: RefTarget<HTMLCanvasElement>;

    /**
     * 附加到根元素的 CSS 类名。
     */
    "className"?: string;

    /**
     * 根元素的内联样式。
     */
    "style"?: CSSProperties;

    /**
     * WebGL 绘制层与 Canvas 交互 chrome 的缺省色板。 默认及局部覆盖均以语义令牌为基础并跟随主题；各图元显式颜色 prop 始终优先。 支持 var()/color-mix()/系统色；显式传 DEFAULT_CANVAS_PALETTE 可保留旧版配色。
     */
    "palette"?: Partial<CanvasPalette>;

    /**
     * 点击空白区域（无命中形状）时触发，常用于取消选中
     */
    "onEmptyClick"?: () => void;

    /**
     * 键盘按下时触发（容器 div 默认 tabIndex=0）
     */
    "onKeyDown"?: (e: KeyboardEvent) => void;

    /**
     * 键盘释放时触发
     */
    "onKeyUp"?: (e: KeyboardEvent) => void;

    /**
     * 容器 div 的 tabIndex。消费方在 Canvas 外自建键盘通道 （如 aria-hidden 包裹绘制层）时传 -1 将其移出 Tab 流。
     * @default 0
     */
    "tabIndex"?: number;

    /**
     * 当前命令已完成一次 WebGL 绘制后通知，可用于准备新画面后再切换显示。
     */
    "onRender"?: () => void;
}
