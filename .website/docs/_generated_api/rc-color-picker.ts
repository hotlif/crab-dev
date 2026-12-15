// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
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
     * 与 onFormatChange 一起提供时受控，单独提供时保留原有初始格式用法。
     */
    "format"?: ColorFormat;

    /**
     * 非受控初始显示格式，默认 HEX。
     */
    "defaultFormat"?: ColorFormat;

    /**
     * 用户选择新格式时触发，不改变已保存的颜色。
     */
    "onFormatChange"?: (format: ColorFormat) => void;

    /**
     * 是否允许透明色。关闭时限制所有编辑入口为不透明色。
     * @default true
     */
    "allowAlpha"?: boolean;

    /**
     * 只控制透明度滑块的显示。
     */
    "showAlpha"?: boolean;

    /**
     * 浏览器支持时是否显示屏幕取色，默认显示。
     */
    "showEyeDropper"?: boolean;

    /**
     * 常用色，可分组并为每一项提供名称和说明。
     */
    "presets"?: ColorPreset[];

    /**
     * 对比度参考背景，默认白色。
     */
    "contrastBackground"?: OKLCHValue;

    /**
     * 设置组件使用的语言和地区。
     */
    "locale"?: Locale;

    /**
     * 禁用交互。
     * @default false
     */
    "disabled"?: boolean;

    /**
     * 设置组件尺寸。
     */
    "size"?: 'small' | 'medium' | 'large';

    /**
     * 显示重置按钮。
     */
    "allowReset"?: boolean;

    /**
     * @deprecated 请使用 allowReset。
     * @deprecated
     */
    "allowClear"?: boolean;

    /**
     * 显示清空操作，立即提交指定的空状态颜色。
     */
    "clearValue"?: OKLCHValue;

    /**
     * 编辑期间预览，取消时回到已提交颜色。
     */
    "onPreviewChange"?: (color: OKLCHValue) => void;

    /**
     * 当前实例展示的最近确认颜色数量，0 关闭。
     * @default 8
     */
    "recentLimit"?: number;

    /**
     * 触发器可显示色块、色块与色值，或额外显示展开箭头。
     */
    "triggerMode"?: 'swatch' | 'text' | 'dropdown';

    /**
     * 只定制触发器内容，焦点和交互仍由组件管理。
     */
    "renderTrigger"?: (value: OKLCHValue, open: boolean) => Child;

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
