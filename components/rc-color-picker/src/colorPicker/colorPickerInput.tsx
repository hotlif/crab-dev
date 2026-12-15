import { useComponentSize, useLocale } from '@crab-dev/rc-config-provider';
import { useDropdownContext } from '@crab-dev/rc-dropdown-container';
import { cx } from '@crab-dev/css';
import {
    type Child,
    type CSSProperties,
    type HTMLAttributes,
    type RefTarget,
    type Ref,
} from '@crab-dev/aot-dom';
import { cssColor, formatColor } from '../utils/color.js';
import token from '../token.js';
import type { OKLCHValue } from '../types.js';
import { triggerSizes, triggerStyle, disabledStyle, swatchStyle } from './colorPickerInput.styles.js';
export interface ColorPickerInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
    value: OKLCHValue;
    size?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    ref?: RefTarget<HTMLDivElement>;
    triggerMode?: 'swatch' | 'text' | 'dropdown';
    renderTrigger?: (value: OKLCHValue, open: boolean) => Child;
    triggerRef: Ref<HTMLDivElement | null>;
}

/** 合并「dropdown 的 setReference」与用户传入的 ref(ref 作为普通 prop,不使用 forwardRef)。 */
const assignRef = <T,>(ref: RefTarget<T> | undefined | null, node: T | null): void => {
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: T | null }).current = node;
};

const SWATCH_SIZE = {
    small: token.trigger.swatch.small.width,
    medium: token.trigger.swatch.medium.width,
    large: token.trigger.swatch.large.width,
};

const ColorPickerInput = ({
    value,
    size: sizeProp,
    disabled = false,
    ref,
    triggerRef,
    triggerMode,
    renderTrigger,
    'aria-label': ariaLabel,
    className,
    onClick,
    onKeyDown,
    ...restProps
}: ColorPickerInputProps) => {
    const configuredSize = useComponentSize(sizeProp);
    const size = configuredSize;
    const { messages } = useLocale();
    const { refs, dispatch, state } = useDropdownContext<HTMLDivElement>();

    // 点击外部关闭已由 RcDropdownContainer 统一收口(基于 FloatingTree 的 useDismiss),
    // 能正确识别面板内嵌套下拉(如 RcSelect)自身的浮层,不会误判为外部点击。

    const toggle = (event: Event) => {
        if (disabled) return;
        dispatch({ type: 'setOpen', payload: !state.open, details: { reason: 'trigger', event } });
    };

    const swatchStyleVars = {
        '--cp-swatch-size': SWATCH_SIZE[size],
        backgroundColor: cssColor(value),
    } as CSSProperties;

    return (
        <div
            role="button"
            aria-haspopup="dialog"
            data-with-text={!renderTrigger && (triggerMode === 'text' || triggerMode === 'dropdown') ? '' : undefined}
            aria-expanded={state.open}
            aria-disabled={disabled || undefined}
            aria-label={ariaLabel ?? messages.colorPicker.chooseColor}
            aria-description={formatColor(value, 'hex')}
            {...restProps}
            tabIndex={disabled ? -1 : (restProps.tabIndex ?? 0)}
            className={cx.call(undefined, triggerStyle, triggerSizes[size], disabled && disabledStyle, className)}
            ref={(node) => {
                triggerRef.current = node;
                assignRef(refs.setReference, node);
                assignRef(ref, node);
            }}
            onClick={(e) => {
                onClick?.(e);
                if (!e.defaultPrevented) toggle(e);
            }}
            onKeyDown={(e) => {
                onKeyDown?.(e);
                if (disabled || e.defaultPrevented) return;
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (!e.repeat) toggle(e);
                }
            }}
        >
            {renderTrigger ? (
                renderTrigger(value, state.open)
            ) : (
                <>
                    <div className={swatchStyle} style={swatchStyleVars} />
                    {(triggerMode === 'text' || triggerMode === 'dropdown') && (
                        <span dir="ltr">{formatColor(value, 'hex')}</span>
                    )}
                    {triggerMode === 'dropdown' && (
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                            <path
                                d="M4 6l4 4 4-4"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                fill="none"
                            />
                        </svg>
                    )}
                </>
            )}
        </div>
    );
};

export default ColorPickerInput;
