import { useControllableValue } from '@crab-dev/rc-hooks';
import { cx } from '@crab-dev/css';
import type { Component, DOMEvent } from '@crab-dev/aot-dom';
import type { CheckableTagProps, CheckableTagChangeDetails } from './types.js';
import { baseStyle, checkedStyle, uncheckedStyle, iconStyle } from "./checkable-tag.styles.js";
const SelectedIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-role="selected-icon">
        <path d="m5 12 4 4L19 6" />
    </svg>
);

const CheckableTag: Component<CheckableTagProps> = ({
    checked: checkedProp,
    defaultChecked = false,
    onCheckedChange,
    icon,
    disabled = false,
    className,
    children,
    onClick,
    onKeyDown,
    ...restProps
}: CheckableTagProps) => {
    const [checked, setChecked] = useControllableValue<boolean, [CheckableTagChangeDetails]>({
        get value() { return checkedProp; },
        defaultValue: defaultChecked,
        onValueChange: (next, details) => onCheckedChange?.(next, details),
    });
    const handleToggle = (event: DOMEvent<HTMLSpanElement, KeyboardEvent> | DOMEvent<HTMLSpanElement, MouseEvent>) => {
        if (disabled) {
            return;
        }
        setChecked(!checked, { reason: 'toggle', event });
    };

    const blockDisabledActivation = (event: MouseEvent | KeyboardEvent) => {
        if (!disabled) return false;
        event.preventDefault();
        event.stopPropagation();
        return true;
    };

    const handleKeyDown = (e: DOMEvent<HTMLSpanElement, KeyboardEvent>) => {
        const activates = e.key === 'Enter' || e.key === ' ';
        if (activates && blockDisabledActivation(e)) return;
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (activates) {
            e.preventDefault();
            handleToggle(e);
        }
    };

    const selectedIcon = <SelectedIcon />;
    const graphic = () => checked ? selectedIcon : icon;
    const iconContainer = <span className={iconStyle}>{graphic}</span>;
    return (
        <span
            {...restProps}
            role="checkbox"
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            className={() => cx(baseStyle, checked ? checkedStyle : uncheckedStyle, className)}
            onClick={(e) => {
                if (blockDisabledActivation(e)) return;
                onClick?.(e);
                if (!e.defaultPrevented) handleToggle(e);
            }}
            onKeyDown={handleKeyDown}
        >
            {() => graphic() ? iconContainer : null}
            <span>{children}</span>
        </span>
    );
};

export default CheckableTag;
