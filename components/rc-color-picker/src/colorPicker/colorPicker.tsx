import { useComponentSize } from '@crab-dev/rc-config-provider';
import RcDropdownContainer, {
    type DropdownOpenChangeDetails,
} from '@crab-dev/rc-dropdown-container';
import { css } from '@crab-dev/css';
import {
    useLayoutEffect,
    useRef,
    useState,
    type Child,
    type HTMLAttributes,
    type RefTarget,
} from '@crab-dev/aot-dom';
import {
    useControllableValue,
    useControllableOpen,
    type ControlledValueProps,
    type ControlledOpenProps,
} from '@crab-dev/rc-hooks';
import ColorPickerInput from './colorPickerInput.js';
import ColorPickerOverlay from './colorPickerOverlay.js';
import type { Locale, OKLCHValue, ColorEditorOptions, ColorValueChangeDetails } from '../types.js';
import { DEFAULT_COLOR, sameColor } from '../utils/color.js';
import token from '../token.js';

interface ColorPickerBaseProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ColorEditorOptions {
    locale?: Locale;
    disabled?: boolean;
    size?: 'small' | 'medium' | 'large';
    /** 显示重置按钮。 */
    allowReset?: boolean;
    /** @deprecated 请使用 allowReset。 */
    allowClear?: boolean;
    /** 显示清空操作，立即提交指定的空状态颜色。 */
    clearValue?: OKLCHValue;
    /** 编辑期间预览，取消时回到已提交颜色。 */
    onPreviewChange?: (color: OKLCHValue) => void;
    /** 当前实例展示的最近确认颜色数量，0 关闭。 */
    recentLimit?: number;
    /** 触发器可显示色块、色块与色值，或额外显示展开箭头。 */
    triggerMode?: 'swatch' | 'text' | 'dropdown';
    /** 只定制触发器内容，焦点和交互仍由组件管理。 */
    renderTrigger?: (value: OKLCHValue, open: boolean) => Child;
    ref?: RefTarget<HTMLDivElement>;
}

export type ColorPickerProps = ColorPickerBaseProps &
    ControlledValueProps<OKLCHValue, ColorValueChangeDetails> &
    ControlledOpenProps<DropdownOpenChangeDetails>;

const floatingStyle = css`
    display: flex;
    flex-direction: column;
`;

const overlayPaddingStyle = css`
    min-height: 0;
    display: flex;
    flex-direction: column;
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
    format,
    defaultFormat,
    onFormatChange,
    presets,
    contrastBackground,
    showAlpha,
    allowAlpha = true,
    showEyeDropper,
    allowClear,
    allowReset,
    clearValue,
    onPreviewChange,
    recentLimit = 8,
    triggerMode,
    renderTrigger,
    ref,
    ...restProps
}: ColorPickerProps) => {
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const size = useComponentSize(sizeProp);
    const [isOpen, setOpen] = useControllableOpen<DropdownOpenChangeDetails>({
        open,
        defaultOpen: !disabled && defaultOpen,
        onOpenChange,
    });
    const [selected, setCurrent] = useControllableValue<OKLCHValue, [ColorValueChangeDetails]>({
        value,
        defaultValue: defaultValue ?? DEFAULT_COLOR,
        onValueChange,
    });
    const current = allowAlpha ? selected : { ...selected, alpha: 1 };
    const [recent, setRecent] = useState<OKLCHValue[]>([]);
    useLayoutEffect(
        () => {
            if (disabled && isOpen) setOpen(false, { reason: 'trigger' });
        },
        () => [disabled, isOpen],
    );
    const commit = (next: OKLCHValue, details: ColorValueChangeDetails) => {
        if (disabled) return;
        const color = allowAlpha ? next : { ...next, alpha: 1 };
        if (recentLimit > 0 && details.reason === 'confirm') {
            setRecent((previous) =>
                [color, ...previous.filter((item) => !sameColor(item, color))].slice(
                    0,
                    recentLimit,
                ),
            );
        }
        setCurrent(color, details);
    };

    return (
        <RcDropdownContainer
            open={isOpen && !disabled}
            onOpenChange={setOpen}
            size={size}
            closeOnFocusOut
            overlay={
                <ColorPickerOverlay
                    locale={locale}
                    value={current}
                    onConfirm={commit}
                    onClose={() => triggerRef.current?.focus()}
                    allowReset={allowReset ?? allowClear}
                    clearValue={clearValue}
                    onPreviewChange={onPreviewChange}
                    recent={recent.slice(0, Math.max(0, recentLimit))}
                    showAlpha={showAlpha}
                    allowAlpha={allowAlpha}
                    showEyeDropper={showEyeDropper}
                    format={format}
                    defaultFormat={defaultFormat}
                    onFormatChange={onFormatChange}
                    presets={presets}
                    contrastBackground={contrastBackground}
                />
            }
            floatingContainerProps={{ className: floatingStyle }}
            overlayClassName={overlayPaddingStyle}
        >
            <ColorPickerInput
                value={current}
                size={size}
                disabled={disabled}
                ref={ref}
                triggerRef={triggerRef}
                triggerMode={triggerMode}
                renderTrigger={renderTrigger}
                {...restProps}
            />
        </RcDropdownContainer>
    );
};

export default ColorPicker;
