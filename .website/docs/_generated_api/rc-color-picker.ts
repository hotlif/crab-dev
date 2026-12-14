// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type ColorFormat = DocsTypePlaceholder;
type ColorPreset = DocsTypePlaceholder;
type ColorValueChangeDetails = DocsTypePlaceholder;
type DropdownOpenChangeDetails = DocsTypePlaceholder;
type HTMLDivElement = DocsTypePlaceholder;
type Locale = DocsTypePlaceholder;
type OKLCHValue = DocsTypePlaceholder;
type RefTarget<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface ColorPickerProps {
    /**
     * 设置组件使用的语言和地区。
     */
    "locale"?: Locale;

    /**
     * 非受控初始值。
     */
    "disabled"?: boolean;

    /**
     * 设置组件尺寸。
     */
    "size"?: 'small' | 'medium' | 'large';

    /**
     * 文本输入框初始展示格式,默认 "hex"。仅影响显示,输出恒为 OKLCHValue。
     * @default "hex"
     */
    "format"?: ColorFormat;

    /**
     * 预设色板:扁平色或带标题的分组色。
     */
    "presets"?: ColorPreset[];

    /**
     * 是否显示透明度滑块,默认 true。
     * @default true
     */
    "showAlpha"?: boolean;

    /**
     * 是否显示吸管取色按钮(仍需浏览器支持 EyeDropper),默认 true。
     * @default true
     */
    "showEyeDropper"?: boolean;

    /**
     * 是否显示「重置」按钮,默认 false。
     * @default false
     */
    "allowClear"?: boolean;

    /**
     * 接收挂载后的元素或组件实例，具体类型见签名。
     */
    "ref"?: RefTarget<HTMLDivElement>;

    /**
     * 受控值。收到 onValueChange 后由调用方更新。 与 defaultValue 互斥，不能同时提供。
     */
    "value"?: OKLCHValue;

    /**
     * 非受控模式的初始值，后续变化由组件管理。 与 value 互斥，不能同时提供。
     */
    "defaultValue"?: OKLCHValue;

    /**
     * 值变化时接收新值。受控模式下请同步更新 value。
     */
    "onValueChange"?: ((value: OKLCHValue, details: ColorValueChangeDetails) => void);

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
    "onOpenChange"?: ((open: boolean, details: DropdownOpenChangeDetails) => void);
}
