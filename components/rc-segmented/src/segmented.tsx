import { useConfig } from '@crab-dev/rc-config-provider';
import { cx } from '@crab-dev/css';
import { useCell, useId } from '@crab-dev/aot-dom';
import { useControllableValue } from '@crab-dev/rc-hooks';
import { useNativeRadioFocus } from '@crab-dev/rc-hooks/internal';
import type { SegmentedOption, SegmentedProps, SegmentedRawOption, SegmentedSize, SegmentedValue, SegmentedChangeDetails } from './types.js';
import { trackStyle, trackBlockStyle, trackPadSmallStyle, trackPadMiddleStyle, trackPadLargeStyle, hiddenInputStyle, segmentStyle, segmentSmallStyle, segmentMiddleStyle, segmentLargeStyle, segmentBlockStyle, labelStyle, selectionIconStyle, indicatorGraphicStyle, iconOnlyIndicatorStyle, checkIconStyle, selectedOptionIconStyle, segmentSelectedStyle, segmentDisabledStyle } from "./segmented.styles.js";
// ─── 辅助 ────────────────────────────────────────────────────────────────────

const normalizeOption = (raw: SegmentedRawOption): SegmentedOption =>
    typeof raw === 'string' || typeof raw === 'number' ? { label: raw, value: raw } : raw;

const trackPadStyleOf = (size: SegmentedSize) => {
    if (size === 'small') return trackPadSmallStyle;
    if (size === 'large') return trackPadLargeStyle;
    return trackPadMiddleStyle;
};

const segmentSizeStyleOf = (size: SegmentedSize) => {
    if (size === 'small') return segmentSmallStyle;
    if (size === 'large') return segmentLargeStyle;
    return segmentMiddleStyle;
};

const Segmented = ({
    options,
    value: valueProp,
    defaultValue,
    onValueChange,
    disabled = false,
    size: sizeProp,
    block = false,
    name,
    className,
    ref,
    onKeyDownCapture,
    onPointerDownCapture,
    onFocus,
    onBlur,
    ...restProps
}: SegmentedProps) => {
    const config = useConfig();
    const size = () => sizeProp ?? config.size;
    const radioFocus = useNativeRadioFocus();
    const generatedName = useId();
    const initialOptions = options.map(normalizeOption);
    const firstEnabled = initialOptions.find(option => !option.disabled);
    const [selectedValue, setSelectedValue] = useControllableValue<SegmentedValue, [SegmentedChangeDetails]>({
        get value() { return valueProp; },
        defaultValue: defaultValue ?? firstEnabled?.value ?? initialOptions[0]?.value,
        onValueChange: (next, details) => onValueChange?.(next, details),
    });
    const [, refreshSelection] = useCell(0);

    // Key the component so each option owns its native input and indicator nodes.
    function Segment(item: { option: SegmentedOption }) {
        const optionDisabled = () => disabled || Boolean(item.option.disabled);
        const selected = () => item.option.value === selectedValue;
        const hasLabel = () => {
            const label = item.option.label;
            return label != null && label !== '' && label !== false;
        };
        const icon = (
            <span aria-hidden="true" data-option-icon="" data-segment-graphic="option"
                data-visible="true"
                className={() => cx(indicatorGraphicStyle, selected() && hasLabel() && selectedOptionIconStyle)}>
                {() => item.option.icon}
            </span>
        );
        const label = <span data-segment-label="" className={labelStyle}>{() => item.option.label}</span>;
        return (
            <label
                data-selected={() => selected() ? '' : undefined}
                className={() => cx(
                    segmentStyle,
                    segmentSizeStyleOf(size()),
                    block && segmentBlockStyle,
                    selected() && segmentSelectedStyle,
                    optionDisabled() && segmentDisabledStyle,
                    item.option.className,
                )}
            >
                <input
                    type="radio"
                    data-keyboard-focus={() => radioFocus.keyboardFocus ? '' : undefined}
                    className={hiddenInputStyle}
                    name={() => name ?? 'rc-segmented-' + generatedName}
                    value={() => item.option.value}
                    checked={selected}
                    disabled={optionDisabled}
                    aria-label={() => item.option['aria-label']}
                    onKeyDown={event => {
                        if (event.key === 'Enter' && !optionDisabled()) {
                            event.preventDefault();
                            if (!selected()) setSelectedValue(item.option.value, { reason: 'select', event });
                        }
                    }}
                    onChange={event => {
                        if (optionDisabled()) return;
                        // Restore both radios if a controlled selection is declined.
                        if (valueProp !== undefined) refreshSelection(version => version + 1);
                        setSelectedValue(item.option.value, { reason: 'select', event });
                    }}
                />
                <span aria-hidden="true" data-selection-indicator="" className={() => cx(
                    selectionIconStyle, !item.option.icon && checkIconStyle, Boolean(item.option.icon) && !hasLabel() && iconOnlyIndicatorStyle
                )}>
                    <span data-segment-graphic="check" data-visible={selected} className={cx(indicatorGraphicStyle, checkIconStyle)}>
                        <svg viewBox="0 0 24 24" fill="none" focusable="false"><path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" /></svg>
                    </span>
                    {() => item.option.icon ? icon : null}
                </span>
                {() => hasLabel() ? label : null}
            </label>
        );
    }

    return (
        <div
            {...restProps}
            ref={ref}
            onKeyDownCapture={event => { radioFocus.onKeyDownCapture(event); onKeyDownCapture?.(event); }}
            onPointerDownCapture={event => { radioFocus.onPointerDownCapture(event); onPointerDownCapture?.(event); }}
            onFocusIn={event => { radioFocus.onFocus(event); onFocus?.(event); }}
            onFocusOut={event => { radioFocus.onBlur(); onBlur?.(event); }}
            role="radiogroup"
            aria-disabled={disabled || undefined}
            data-disabled={disabled ? '' : undefined}
            className={() => cx(trackStyle, trackPadStyleOf(size()), block && trackBlockStyle, className)}
        >
            {() => options.map(raw => {
                const option = normalizeOption(raw);
                return <Segment key={option.value} option={option} />;
            })}
        </div>
    );
};

export default Segmented;
