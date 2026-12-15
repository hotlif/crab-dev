import Button from '@crab-dev/rc-button';
import ColorPlane from './colorPlane.js';
import {
    cssColor,
    contrastRatio,
    isInSRGB,
    DEFAULT_COLOR,
    formatColor,
    WHITE,
} from '../utils/color.js';
import { useLocale } from '@crab-dev/rc-config-provider';
import { useControllableValue, type ControlledValueProps } from '@crab-dev/rc-hooks';
import { cx } from '@crab-dev/css';
import RcSlider, { CanonicalTokenVars as TokenVars } from '@crab-dev/rc-slider';
import {
    bind,
    useLayoutEffect,
    type HTMLAttributes,
    type Ref,
    useRef,
    useState,
} from '@crab-dev/aot-dom';
import token from '../token.js';
import type {
    ColorFormat,
    ColorPickerPanelLocale,
    ColorEditorOptions,
    OKLCHValue,
    ColorValueChangeDetails,
} from '../types.js';
import ColorInput, { type ColorInputEditor } from './colorInput.js';
import PresetSwatches from './presetSwatches.js';
import {
    sliderContainerStyle,
    commonSliderStyle,
    rootStyle,
    previewStyle,
    comparisonStyle,
    sampleStyle,
    restoreStyle,
    contrastStyle,
    channelsStyle,
} from './colorPickerPanel.styles.js';
interface ColorPickerPanelBaseProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ColorEditorOptions {
    locale?: Partial<ColorPickerPanelLocale>;
}

export type ColorPickerPanelProps = ColorPickerPanelBaseProps &
    ControlledValueProps<OKLCHValue, ColorValueChangeDetails>;

const hueStops = Array.from({ length: 13 }, (_, i) => i * 30);
function hueGradient(lightness: number, chroma: number) {
    const stops = hueStops.map((h) => cssColor({ lightness, chroma, hue: h }));
    return `linear-gradient(var(--color-picker-gradient-direction), ${stops.join(', ')})`;
}

// RcSlider listens for wheel on the target. Keep scrolling native in scrollable pickers.
function scrollChannels(node: HTMLDivElement | null) {
    if (!node) return;
    const scroll = (event: WheelEvent) => event.stopPropagation();
    node.addEventListener('wheel', scroll, { capture: true, passive: true });
    return () => node.removeEventListener('wheel', scroll, true);
}

export function ColorPickerPanelContent({
    locale,
    value: valueProp,
    defaultValue,
    onValueChange: notifyValueChange,
    showAlpha = true,
    allowAlpha = true,
    showEyeDropper = true,
    format,
    defaultFormat = 'hex',
    onFormatChange,
    presets,
    original,
    recent,
    contrastBackground = WHITE,
    editorRef,
    className,
    ...restProps
}: ColorPickerPanelProps & {
    original?: OKLCHValue;
    recent?: OKLCHValue[];
    editorRef?: Ref<ColorInputEditor | null>;
}) {
    const { messages, locale: language } = useLocale();
    const copy = messages.colorPicker;
    const en = language === 'en-US';
    const [selected, setValue] = useControllableValue<OKLCHValue, [ColorValueChangeDetails]>({
        value: valueProp,
        defaultValue: defaultValue ?? DEFAULT_COLOR,
        onValueChange: notifyValueChange,
    });
    const value = allowAlpha ? selected : { ...selected, alpha: 1 };
    const [initial] = useState(value);
    const before = original ?? initial;
    const contrast = contrastRatio(value, contrastBackground);
    const onValueChange = (next: OKLCHValue, event?: Event) =>
        setValue(allowAlpha ? next : { ...next, alpha: 1 }, { reason: 'choose', event });
    const internalEditor = useRef<ColorInputEditor>(null);
    const textEditor = editorRef ?? internalEditor;
    const selectColor = (next: OKLCHValue, event?: Event) => {
        textEditor.current?.reset();
        onValueChange(next, event);
    };
    const [localFormat, setLocalFormat] = useState<ColorFormat>(format ?? defaultFormat);
    useLayoutEffect(
        () => {
            if (format) setLocalFormat(format);
        },
        () => [format],
    );
    const currentFormat = format && onFormatChange ? format : localFormat;
    const opaque = cssColor({ ...value, alpha: 1 });

    return (
        <div {...restProps} className={cx.call(undefined, rootStyle, className)}>
            <ColorPlane value={value} onChoose={selectColor} />
            <div className={channelsStyle} ref={scrollChannels}>
                <div className={sliderContainerStyle}>
                    <label>{locale?.labelLightness ?? copy.lightness}</label>
                    <RcSlider
                        aria-label={locale?.labelLightness ?? copy.lightness}
                        style={{
                            [TokenVars['rail.fill-inactive']]:
                                `linear-gradient(var(--color-picker-gradient-direction),
                            ${cssColor({ ...value, lightness: 0, alpha: 1 })},
                            ${cssColor({ ...value, lightness: 1, alpha: 1 })}
                        )`,
                            [TokenVars['thumb.fill']]: opaque,
                            [TokenVars['thumb.halo.fill']]: `var(${TokenVars['thumb.fill']})`,
                        }}
                        className={commonSliderStyle}
                        min={0}
                        max={1}
                        step={0.01}
                        value={value.lightness}
                        onValueChange={(v, details) =>
                            selectColor({ ...value, lightness: v }, details.event)
                        }
                    />
                </div>

                <div className={sliderContainerStyle}>
                    <label>{locale?.labelChroma ?? copy.chroma}</label>
                    <RcSlider
                        aria-label={locale?.labelChroma ?? copy.chroma}
                        style={{
                            [TokenVars['rail.fill-inactive']]:
                                `linear-gradient(var(--color-picker-gradient-direction),
                            ${cssColor({ ...value, chroma: 0, alpha: 1 })},
                            ${cssColor({ ...value, chroma: 0.4, alpha: 1 })}
                        )`,
                            [TokenVars['thumb.fill']]: opaque,
                            [TokenVars['thumb.halo.fill']]: `var(${TokenVars['thumb.fill']})`,
                        }}
                        className={commonSliderStyle}
                        min={0}
                        max={0.4}
                        step={0.005}
                        value={value.chroma}
                        onValueChange={(v, details) =>
                            selectColor({ ...value, chroma: v }, details.event)
                        }
                    />
                </div>

                <div className={sliderContainerStyle}>
                    <label>{locale?.labelHue ?? copy.hue}</label>
                    <RcSlider
                        aria-label={locale?.labelHue ?? copy.hue}
                        style={{
                            [TokenVars['rail.fill-inactive']]: hueGradient(
                                value.lightness,
                                value.chroma,
                            ),
                            [TokenVars['thumb.fill']]: opaque,
                            [TokenVars['thumb.halo.fill']]: `var(${TokenVars['thumb.fill']})`,
                        }}
                        className={commonSliderStyle}
                        value={value.hue}
                        min={0}
                        max={360}
                        step={1}
                        onValueChange={(v, details) =>
                            selectColor({ ...value, hue: v }, details.event)
                        }
                    />
                </div>

                {bind(
                    () =>
                        showAlpha &&
                        allowAlpha && (
                            <div className={sliderContainerStyle}>
                                <label>{locale?.labelAlpha ?? copy.alpha}</label>
                                <RcSlider
                                    aria-label={locale?.labelAlpha ?? copy.alpha}
                                    style={{
                                        [TokenVars['rail.fill-inactive']]:
                                            `linear-gradient(var(--color-picker-gradient-direction), transparent, ${opaque}), ` +
                                            `repeating-conic-gradient(${token.slider.alpha.checker.color} 0% 25%, transparent 0% 50%) top left / 8px 8px`,
                                        [TokenVars['thumb.fill']]: cssColor(value),
                                        [TokenVars['thumb.halo.fill']]:
                                            `var(${TokenVars['thumb.fill']})`,
                                    }}
                                    className={commonSliderStyle}
                                    min={0}
                                    max={1}
                                    step={0.01}
                                    value={value.alpha ?? 1}
                                    onValueChange={(v, details) =>
                                        selectColor({ ...value, alpha: v }, details.event)
                                    }
                                />
                            </div>
                        ),
                    () => [showAlpha, allowAlpha],
                )}
            </div>

            <ColorInput
                editorRef={textEditor}
                value={value}
                format={currentFormat}
                showEyeDropper={showEyeDropper}
                allowAlpha={allowAlpha}
                onFormatChange={(next) => {
                    if (!format || !onFormatChange) setLocalFormat(next);
                    onFormatChange?.(next);
                }}
                onValueChange={onValueChange}
            />

            {!isInSRGB(value) && (
                <span role="status">
                    {en
                        ? 'Outside sRGB. HEX, RGB and HSL are clipped.'
                        : '超出 sRGB，HEX、RGB 和 HSL 将裁剪色值。'}
                </span>
            )}

            <div className={comparisonStyle}>
                <Button
                    type="button"
                    appearance="text"
                    className={restoreStyle}
                    size="xs"
                    aria-label={
                        (en ? 'Restore original ' : '恢复原色 ') + formatColor(before, 'hex')
                    }
                    title={(en ? 'Restore original ' : '恢复原色 ') + formatColor(before, 'hex')}
                    onClick={(event) => selectColor(before, event)}
                >
                    <span className={sampleStyle}>
                        <span>
                            <svg
                                aria-hidden="true"
                                width="14"
                                height="14"
                                viewBox="0 0 16 16"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M2.5 2.5v4h4M3 6.5a5.25 5.25 0 1 1 .6 4.25" />
                            </svg>
                            {en ? 'Original' : '原色'}
                        </span>
                        <span>
                            <span
                                data-color-original=""
                                className={previewStyle}
                                style={{ backgroundColor: cssColor(before) }}
                            />
                        </span>
                    </span>
                </Button>
                <span className={sampleStyle} title={formatColor(value, 'hex')}>
                    <span>{en ? 'Current' : '当前'}</span>
                    <span>
                        <span
                            data-color-preview=""
                            className={previewStyle}
                            style={{ backgroundColor: cssColor(value) }}
                        />
                    </span>
                </span>
                <span
                    className={contrastStyle}
                    title={
                        (en ? 'Contrast against ' : '对比背景 ') +
                        formatColor(contrastBackground, 'hex')
                    }
                >
                    <span>
                        {en ? 'Contrast' : '对比度'}
                        <span
                            role="img"
                            aria-label={
                                (en ? 'Background ' : '背景色 ') +
                                formatColor(contrastBackground, 'hex')
                            }
                            style={{ backgroundColor: cssColor(contrastBackground) }}
                        />
                    </span>
                    <bdi dir="ltr">{contrast.toFixed(2)}:1</bdi>
                </span>
            </div>

            {presets && presets.length > 0 && (
                <PresetSwatches
                    title={en ? 'Presets' : '预设颜色'}
                    presets={presets}
                    value={value}
                    allowAlpha={allowAlpha}
                    onSelect={selectColor}
                />
            )}
            {recent && recent.length > 0 && (
                <PresetSwatches
                    title={en ? 'Recent' : '最近使用'}
                    presets={recent}
                    value={value}
                    allowAlpha={allowAlpha}
                    onSelect={selectColor}
                />
            )}
        </div>
    );
}

function ColorPickerPanel(props: ColorPickerPanelProps) {
    return <ColorPickerPanelContent {...props} />;
}

export default ColorPickerPanel;
