/** OKLCH 颜色值。lightness 0–1、chroma 0–~0.4、hue 0–360、alpha 0–1(缺省视为 1)。 */
export interface OKLCHValue {
    lightness: number;
    chroma: number;
    hue: number;
    alpha?: number;
}

/** 输入框/展示所用的颜色格式。仅影响呈现,onValueChange 输出恒为 OKLCHValue。 */
export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

/** 预设色:单色,或带标题的一组色。 */
export interface ColorSwatch extends OKLCHValue {
    name?: string;
    description?: string;
}
export type ColorPreset = ColorSwatch | { label: string; colors: ColorSwatch[] };

export interface ColorEditorOptions {
    /** 与 onFormatChange 一起提供时受控，单独提供时保留原有初始格式用法。 */
    format?: ColorFormat;
    /** 非受控初始显示格式，默认 HEX。 */
    defaultFormat?: ColorFormat;
    /** 用户选择新格式时触发，不改变已保存的颜色。 */
    onFormatChange?: (format: ColorFormat) => void;
    /** 是否允许透明色。关闭时限制所有编辑入口为不透明色。 */
    allowAlpha?: boolean;
    /** 只控制透明度滑块的显示。 */
    showAlpha?: boolean;
    /** 浏览器支持时是否显示屏幕取色，默认显示。 */
    showEyeDropper?: boolean;
    /** 常用色，可分组并为每一项提供名称和说明。 */
    presets?: ColorPreset[];
    /** 对比度参考背景，默认白色。 */
    contrastBackground?: OKLCHValue;
}

export interface ColorPickerPanelLocale {
    labelLightness: string;
    labelChroma: string;
    labelHue: string;
    labelAlpha?: string;
}

export interface ColorPickerOverlayLocale {
    confirmText: string;
    cancelText: string;
    clearText?: string;
}

export interface Locale {
    overlay?: Partial<ColorPickerOverlayLocale>;
    panel?: Partial<ColorPickerPanelLocale>;
}

/**
 * 原生 EyeDropper API 的类型声明。截至当前 TS lib.dom 未必内置,故在此补齐
 * (符合仓库「类型缺失补 types.ts」约束)。仅 Chromium 95+ 支持,需特性检测。
 */
export interface EyeDropperResult {
    sRGBHex: string;
}

export interface EyeDropperOpenOptions {
    signal?: AbortSignal;
}

export interface EyeDropperInstance {
    open(options?: EyeDropperOpenOptions): Promise<EyeDropperResult>;
}

export interface EyeDropperConstructor {
    new (): EyeDropperInstance;
}

declare global {
    interface Window {
        EyeDropper?: EyeDropperConstructor;
    }
}

export interface ColorValueChangeDetails {
    reason: 'choose' | 'clear' | 'confirm';
    event?: Event;
}
