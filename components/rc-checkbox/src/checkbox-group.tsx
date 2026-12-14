import { css, cx } from '@crab-dev/css';
import { bind, type Component, type DOMEvent } from '@crab-dev/aot-dom';
import { useControllableValue } from '@crab-dev/rc-hooks';
import token from './token.js';
import type { CheckboxGroupProps, CheckboxGroupChangeDetails } from './types.js';
import { CheckboxGroupContext } from './context.js';

const groupStyle = css`
    display: inline-flex;
    flex-wrap: wrap;
    gap: ${token.group.gap};
`;

const CheckboxGroup: Component<CheckboxGroupProps> = ({
    value: valueProp,
    defaultValue,
    onValueChange,
    disabled = false,
    size,
    children,
    className,
    ...restProps
}: CheckboxGroupProps) => {
    const [value, setValue] = useControllableValue<Array<string | number>, [CheckboxGroupChangeDetails]>({
        get value() { return valueProp; },
        defaultValue: defaultValue ?? [],
        onValueChange: (next, details) => onValueChange?.(next, details),
    });

    const toggleValue = (val: string | number, event: DOMEvent<HTMLInputElement>) => {
        const nextValue = value.includes(val)
            ? value.filter((v) => v !== val)
            : [...value, val];
        setValue(nextValue, { reason: value.includes(val) ? 'deselect' : 'select', event });
    };

    const group = {
        get value() { return value; },
        get disabled() { return disabled; },
        get size() { return size; },
        toggleValue,
    };

    return (
        <CheckboxGroupContext.Provider value={group}>
            <div {...restProps} className={bind(() => cx(groupStyle, className))} role="group">
                {children}
            </div>
        </CheckboxGroupContext.Provider>
    );
};

export default CheckboxGroup;
