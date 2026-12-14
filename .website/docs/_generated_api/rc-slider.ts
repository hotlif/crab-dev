// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type SliderChangeDetails = DocsTypePlaceholder;

export interface SliderProps {
    /**
     * 轨道尺寸，默认 xs；各设计主题使用独立的轨道与手柄比例。
     */
    "size"?: 'xs' | 's' | 'm' | 'l' | 'xl';

    /**
     * 允许选择的最小值。
     * @default 0
     */
    "min"?: number;

    /**
     * 允许选择的最大值。
     * @default 100
     */
    "max"?: number;

    /**
     * 相邻可选值之间的步长。
     * @default 1
     */
    "step"?: number;

    /**
     * 禁用交互。
     * @default false
     */
    "disabled"?: boolean;

    /**
     * 受控值。收到 onValueChange 后由调用方更新。 与 defaultValue 互斥，不能同时提供。
     */
    "value"?: number;

    /**
     * 非受控模式的初始值，后续变化由组件管理。 与 value 互斥，不能同时提供。
     * @default 0
     */
    "defaultValue"?: number;

    /**
     * 值变化时接收新值。受控模式下请同步更新 value。
     */
    "onValueChange"?: ((value: number, details: SliderChangeDetails) => void);
}
