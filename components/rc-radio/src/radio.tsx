import { useConfig } from '@crab-dev/rc-config-provider';
import { css, cx } from '@crab-dev/css';
import { bind, type Component, type DOMEvent } from '@crab-dev/aot-dom';
import { useControllableValue } from '@crab-dev/rc-hooks';
import { useNativeRadioFocus } from '@crab-dev/rc-hooks/internal';
import token from './token.js';
import type { RadioProps } from './types.js';
import { useRadioGroup } from './context.js';
import { wrapperStyle, hiddenInputStyle, controlStyle, boxStyle, dotStyle, labelStyle } from "./radio.styles.js";
const Radio: Component<RadioProps> = ({
    checked: checkedProp,
    defaultChecked = false,
    disabled: disabledProp,
    size: sizeProp,
    onChange,
    onCheckedChange,
    value,
    children,
    className,
    onKeyDownCapture,
    onPointerDownCapture,
    onFocus,
    onBlur,
    ...restProps
}: RadioProps) => {
    const config = useConfig();
    const group = useRadioGroup();
    const radioFocus = useNativeRadioFocus();
    const size = () => sizeProp ?? group?.size ?? config.size;

    const getSizeStyle = () => {
        if (size() === 'large') {
            return {
                wrapper: css`
                    font-size: ${token.size.large.label['font-size']};
                `,
                box: css`
                    width: ${token.size.large.box.width};
                    height: ${token.size.large.box.width};
                `,
                dot: css`
                    width: ${token.size.large.dot.width};
                    height: ${token.size.large.dot.width};
                `,
            };
        } else if (size() === 'small') {
            return {
                wrapper: css`
                    font-size: ${token.size.small.label['font-size']};
                `,
                box: css`
                    width: ${token.size.small.box.width};
                    height: ${token.size.small.box.width};
                `,
                dot: css`
                    width: ${token.size.small.dot.width};
                    height: ${token.size.small.dot.width};
                `,
            };
        } else {
            return {
                wrapper: css`
                    font-size: ${token.size.medium.label['font-size']};
                `,
                box: css`
                    width: ${token.size.medium.box.width};
                    height: ${token.size.medium.box.width};
                `,
                dot: css`
                    width: ${token.size.medium.dot.width};
                    height: ${token.size.medium.dot.width};
                `,
            };
        }
    };

    const sizeStyle = bind(getSizeStyle, () => [size()]);

    // 独立模式的受控 / 非受控选中态；group 模式下选中态由 group.value 决定，此值不参与
    const [standaloneChecked, setStandaloneChecked] = useControllableValue<
        boolean,
        [DOMEvent<HTMLInputElement>]
    >({
        get value() { return checkedProp; },
        defaultValue: defaultChecked,
        onValueChange: (next, event) => onCheckedChange?.(next, { reason: 'toggle', event }),
    });

    const checked = () => group !== null && value !== undefined ? group.value === value : standaloneChecked;
    const disabled = () => Boolean(disabledProp || group?.disabled);
    const name = () => restProps.name ?? group?.name;

    const handleChange = (e: DOMEvent<HTMLInputElement>) => {
        onChange?.(e);
        if (group !== null && value !== undefined) {
            group.selectValue(value, e);
            onCheckedChange?.(e.currentTarget.checked, { reason: 'toggle', event: e });
        } else {
            setStandaloneChecked(e.currentTarget.checked, e);
        }
        e.currentTarget.checked = checked();
    };

    return (
        <label
            onPointerDownCapture={radioFocus.onPointerDownCapture}
            className={() => cx(wrapperStyle, sizeStyle().wrapper, className)}
            data-disabled={() => disabled() ? '' : undefined}
            data-state={() => checked() ? 'checked' : 'unchecked'}
        >
            <input
                {...restProps}
                data-keyboard-focus={() => radioFocus.keyboardFocus ? '' : undefined}
                onKeyDownCapture={event => { radioFocus.onKeyDownCapture(event); onKeyDownCapture?.(event); }}
                onPointerDownCapture={event => { radioFocus.onPointerDownCapture(event); onPointerDownCapture?.(event); }}
                onFocus={event => { radioFocus.onFocus(event); onFocus?.(event); }}
                onBlur={event => { radioFocus.onBlur(); onBlur?.(event); }}
                name={name}
                type="radio"
                className={hiddenInputStyle}
                checked={checked}
                disabled={disabled}
                onChange={handleChange}
                value={value}
            />
            <span
                aria-hidden="true"
                data-radio-part="control"
                className={controlStyle}
            >
                <span data-radio-part="box" className={() => cx(boxStyle, sizeStyle().box)}>
                    <span data-radio-part="dot" className={() => cx(dotStyle, sizeStyle().dot)} />
                </span>
            </span>
            {children !== undefined && <span className={labelStyle}>{children}</span>}
        </label>
    );
};

export default Radio;
