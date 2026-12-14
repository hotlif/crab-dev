import { useLocale } from '@crab-dev/rc-config-provider';
import { useControllableValue, type ControlledValueProps } from '@crab-dev/rc-hooks';
import { cx } from "@crab-dev/css";
import RcSlider, { CanonicalTokenVars as TokenVars } from '@crab-dev/rc-slider';
import { bind, type HTMLAttributes, type Ref, useRef, useState } from "@crab-dev/aot-dom";
import token from "../token.js";
import type { ColorFormat, ColorPickerPanelLocale, ColorPreset, OKLCHValue, ColorValueChangeDetails } from "../types.js";
import ColorInput, { type ColorInputEditor } from "./colorInput.js";
import PresetSwatches from "./presetSwatches.js";
import { sliderContainerStyle, commonSliderStyle, rootStyle, previewStyle, hueRailStyle } from "./colorPickerPanel.styles.js";
interface ColorPickerPanelBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
    locale?: Partial<ColorPickerPanelLocale>;
    /** 是否显示透明度滑块,默认 true。 */
    showAlpha?: boolean;
    /** 是否显示吸管取色按钮(仍需浏览器支持 EyeDropper),默认 true。 */
    showEyeDropper?: boolean;
    /** 文本输入框初始展示格式,默认 "hex"。 */
    format?: ColorFormat;
    /** 预设色板:扁平色或带标题的分组色。 */
    presets?: ColorPreset[];
}

export type ColorPickerPanelProps = ColorPickerPanelBaseProps & ControlledValueProps<OKLCHValue, ColorValueChangeDetails>;

export function ColorPickerPanelContent({
    locale,
    value: valueProp,
    defaultValue,
    onValueChange: notifyValueChange,
    showAlpha = true,
    showEyeDropper = true,
    format = "hex",
    presets,
    editorRef,
    ...restProps
}: ColorPickerPanelProps & { editorRef?: Ref<ColorInputEditor | null> }) {
    const { messages } = useLocale();
    const copy = messages.colorPicker;
    const [value, setValue] = useControllableValue<OKLCHValue, [ColorValueChangeDetails]>({ value: valueProp, defaultValue: defaultValue ?? { lightness: 0.6, chroma: 0, hue: 0 }, onValueChange: notifyValueChange });
    const onValueChange = (next: OKLCHValue) => setValue(next, { reason: 'choose' });
    const internalEditor = useRef<ColorInputEditor>(null);
    const textEditor = editorRef ?? internalEditor;
    const selectColor = (next: OKLCHValue) => {
        textEditor.current?.reset();
        onValueChange(next);
    };
    const [currentFormat, setCurrentFormat] = useState<ColorFormat>(format);
    const opaque = `oklch(${value.lightness} ${value.chroma} ${value.hue})`;

    return (
        <div className={rootStyle} {...restProps}>
            <div
                className={previewStyle}
                style={{
                    backgroundColor: `oklch(${value.lightness} ${value.chroma} ${value.hue} / ${value.alpha ?? 1})`,
                }}
            />

            <div className={sliderContainerStyle}>
                <label>{locale?.labelLightness ?? copy.lightness}</label>
                <RcSlider
                    aria-label={locale?.labelLightness ?? copy.lightness}
                    style={{
                        [TokenVars['rail.fill-inactive']]: `linear-gradient(var(--color-picker-gradient-direction),
                            oklch(0 ${value.chroma} ${value.hue}),
                            oklch(1 ${value.chroma} ${value.hue})
                        )`,
                        [TokenVars["thumb.fill"]]: `oklch(${value.lightness} ${value.chroma} ${value.hue})`,
                        [TokenVars["thumb.halo.fill"]]: `var(${TokenVars["thumb.fill"]})`,
                    }}
                    className={commonSliderStyle}
                    min={0}
                    max={1}
                    step={0.01}
                    value={value.lightness}
                    onValueChange={(v) => selectColor({ ...value, lightness: v })}
                />
            </div>

            <div className={sliderContainerStyle}>
                <label>{locale?.labelChroma ?? copy.chroma}</label>
                <RcSlider
                    aria-label={locale?.labelChroma ?? copy.chroma}
                    style={{
                        [TokenVars['rail.fill-inactive']]: `linear-gradient(var(--color-picker-gradient-direction),
                            oklch(0.6 0 ${value.hue}),
                            oklch(0.6 0.4 ${value.hue})
                        )`,
                        [TokenVars["thumb.fill"]]: `oklch(0.6 ${value.chroma} ${value.hue})`,
                        [TokenVars["thumb.halo.fill"]]: `var(${TokenVars["thumb.fill"]})`,
                    }}
                    className={commonSliderStyle}
                    min={0}
                    max={0.4}
                    step={0.005}
                    value={value.chroma}
                    onValueChange={(v) => selectColor({ ...value, chroma: v })}
                />
            </div>

            <div className={sliderContainerStyle}>
                <label>{locale?.labelHue ?? copy.hue}</label>
                <RcSlider
                    aria-label={locale?.labelHue ?? copy.hue}
                    style={{
                        [TokenVars["thumb.fill"]]: `oklch(0.7 0.25 ${value.hue})`,
                        [TokenVars["thumb.halo.fill"]]: `var(${TokenVars["thumb.fill"]})`,
                    }}
                    className={cx.call(undefined, commonSliderStyle, hueRailStyle)}
                    value={value.hue}
                    min={0}
                    max={360}
                    step={1}
                    onValueChange={(v) => selectColor({ ...value, hue: v })}
                />
            </div>

            {bind(() => showAlpha && (
                <div className={sliderContainerStyle}>
                    <label>{locale?.labelAlpha ?? copy.alpha}</label>
                    <RcSlider
                        aria-label={locale?.labelAlpha ?? copy.alpha}
                        style={{
                            [TokenVars['rail.fill-inactive']]:
                                `linear-gradient(var(--color-picker-gradient-direction), transparent, ${opaque}), ` +
                                `repeating-conic-gradient(${token.slider.alpha.checker.color} 0% 25%, transparent 0% 50%) top left / 8px 8px`,
                            [TokenVars["thumb.fill"]]: `oklch(${value.lightness} ${value.chroma} ${value.hue} / ${value.alpha ?? 1})`,
                            [TokenVars["thumb.halo.fill"]]: `var(${TokenVars["thumb.fill"]})`,
                        }}
                        className={commonSliderStyle}
                        min={0}
                        max={1}
                        step={0.01}
                        value={value.alpha ?? 1}
                        onValueChange={(v) => selectColor({ ...value, alpha: v })}
                    />
                </div>
            ), () => [showAlpha])}

            <ColorInput
                editorRef={textEditor}
                value={value}
                format={currentFormat}
                showEyeDropper={showEyeDropper}
                onFormatChange={setCurrentFormat}
                onValueChange={onValueChange}
            />

            {presets && presets.length > 0 && (
                <PresetSwatches presets={presets} onSelect={selectColor} />
            )}
        </div>
    );
}

function ColorPickerPanel(props: ColorPickerPanelProps) {
    return <ColorPickerPanelContent {...props}/>;
}

export default ColorPickerPanel;
