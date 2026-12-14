import { css, cx } from '@crab-dev/css';
import { useCell, useId, type Component, type DOMEvent } from '@crab-dev/aot-dom';
import { useControllableValue } from '@crab-dev/rc-hooks';
import token from './token.js';
import type { RadioGroupProps, RadioGroupChangeDetails } from './types.js';
import { RadioGroupContext } from './context.js';

const groupStyle = css`
    display: inline-flex;
    flex-wrap: wrap;
    gap: ${token.group.gap};
`;

const RadioGroup: Component<RadioGroupProps> = ({
    value: valueProp,
    defaultValue,
    onValueChange,
    disabled = false,
    size,
    name,
    children,
    className,
    ...restProps
}: RadioGroupProps) => {
    // Native arrow navigation must stay within this group, including unnamed groups.
    const generatedName = useId();
    const [value, setValue] = useControllableValue<string | number, [RadioGroupChangeDetails]>({
        get value() { return valueProp; },
        defaultValue,
        onValueChange: (next, details) => onValueChange?.(next, details),
    });

    // Native radio activation also clears the previous choice. Recommit the
    // whole controlled group even when the owner declines the request.
    const [, refreshSelection] = useCell(0);
    const selectValue = (val: string | number, event: DOMEvent<HTMLInputElement>) => {
        if (valueProp !== undefined) refreshSelection(version => version + 1);
        setValue(val, { reason: 'select', event });
    };

    const group = {
        get value() { return value; },
        get disabled() { return disabled; },
        get size() { return size; },
        get name() { return name || generatedName; },
        selectValue,
    };

    return (
        <RadioGroupContext.Provider value={group}>
            <div {...restProps} className={() => cx(groupStyle, className)} role="radiogroup">
                {children}
            </div>
        </RadioGroupContext.Provider>
    );
};

export default RadioGroup;
