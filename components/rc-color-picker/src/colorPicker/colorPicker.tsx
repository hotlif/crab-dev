import { useComponentSize } from '@crab-dev/rc-config-provider';
import RcDropdownContainer from "@crab-dev/rc-dropdown-container";
import { css } from "@crab-dev/css";
import { useRef, type HTMLAttributes, type RefTarget } from "@crab-dev/aot-dom";
import { useControllableValue, useControllableOpen, type ControlledValueProps, type ControlledOpenProps } from "@crab-dev/rc-hooks";
import type { DropdownOpenChangeDetails } from '@crab-dev/rc-dropdown-container';
import ColorPickerInput from "./colorPickerInput.js";
import ColorPickerOverlay from "./colorPickerOverlay.js";
import type { ColorFormat, ColorPreset, Locale, OKLCHValue, ColorValueChangeDetails } from "../types.js";
import token from "../token.js";

interface ColorPickerBaseProps
    extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
    locale?: Locale;
    /** 受控值。与 defaultValue 二选一。 */
    /** 非受控初始值。 */
    disabled?: boolean;
    size?: 'small' | 'medium' | 'large';
    /** 文本输入框初始展示格式,默认 "hex"。仅影响显示,输出恒为 OKLCHValue。 */
    format?: ColorFormat;
    /** 预设色板:扁平色或带标题的分组色。 */
    presets?: ColorPreset[];
    /** 是否显示透明度滑块,默认 true。 */
    showAlpha?: boolean;
    /** 是否显示吸管取色按钮(仍需浏览器支持 EyeDropper),默认 true。 */
    showEyeDropper?: boolean;
    /** 是否显示「重置」按钮,默认 false。 */
    allowClear?: boolean;
    ref?: RefTarget<HTMLDivElement>;
}

export type ColorPickerProps = ColorPickerBaseProps
    & ControlledValueProps<OKLCHValue, ColorValueChangeDetails>
    & ControlledOpenProps<DropdownOpenChangeDetails>;

const DEFAULT_VALUE: OKLCHValue = { lightness: 0.6, chroma: 0, hue: 0 };

const overlayPaddingStyle = css`
    padding: ${token.panel['padding-block']} ${token.panel['padding-inline']};
`;

const ColorPicker = ({
    locale,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled = false,
    size: sizeProp,
    format = "hex",
    presets,
    showAlpha = true,
    showEyeDropper = true,
    allowClear = false,
    ref,
    ...restProps
}: ColorPickerProps) => {
    // Mutable trigger instance: return focus when an explicit panel action closes it.
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const configuredSize = useComponentSize(sizeProp);
    const [isOpen, setOpen] = useControllableOpen<DropdownOpenChangeDetails>({ open, defaultOpen, onOpenChange });
    const size = configuredSize;
    const [current, setCurrent] = useControllableValue<OKLCHValue, [ColorValueChangeDetails]>({
        value,
        defaultValue: defaultValue ?? DEFAULT_VALUE,
        onValueChange,
    });

    return (
        <RcDropdownContainer
            open={isOpen}
            onOpenChange={setOpen}
            size={size}
            overlay={
                <ColorPickerOverlay
                    locale={locale}
                    value={current}
                    onConfirm={next => setCurrent(next, { reason: 'confirm' })}
                    onClose={() => triggerRef.current?.focus()}
                    allowClear={allowClear}
                    showAlpha={showAlpha}
                    showEyeDropper={showEyeDropper}
                    format={format}
                    presets={presets}
                />
            }
            overlayClassName={overlayPaddingStyle}
        >
            <ColorPickerInput
                value={current}
                size={size}
                disabled={disabled}
                ref={ref}
                triggerRef={triggerRef}
                {...restProps}
            />
        </RcDropdownContainer>
    );
};

export default ColorPicker;
