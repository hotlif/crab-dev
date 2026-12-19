import { usePickerLocale } from '../locale.js';
import RcButton from "@crab-dev/rc-button";
import { useDropdownContext } from "@crab-dev/rc-dropdown-container";
import { css } from '@crab-dev/css';
import { useState } from "@crab-dev/aot-dom";

import token from '../token.js';
import type { TimePickerPanelProps } from "../panels/timePickerPanel.js";
import DateTimePickerPanel, { type DateTimePickerPanelProps } from '../panels/dateTimePickerPanel.js';

interface DateTimePickerOverlayProps extends Omit<DateTimePickerPanelProps, 'selectTimeValue' | 'onSelectTimeValueChange'> {
    onValueChange?: (value: Temporal.ZonedDateTime) => void;
    onSelectValuesChange?: (values: Temporal.ZonedDateTime[]) => void;
}

const DateTimePickerOverlay = ({
    value,
    selectValues,
    onValueChange,
    onSelectValuesChange,
    ...restProps
}: DateTimePickerOverlayProps) => {
    const { messages } = usePickerLocale(() => restProps.locale);
    const {
        dispatch
    } = useDropdownContext<HTMLInputElement>();

    const [selectTimeValue, setSelectTimeValue] = useState<TimePickerPanelProps["value"]>({
        hour: value?.hour ?? 0,
        minute: value?.minute ?? 0,
        second: value?.second ?? 0
    });
    const [timeValid, setTimeValid] = useState(true);

    return (
        <>
            <div className={css`
                overflow: auto;
                min-height: 0;
                overscroll-behavior: contain;
            `}>
                <DateTimePickerPanel
                    {...restProps}
                    value={value}
                    selectValues={selectValues}
                    selectTimeValue={selectTimeValue}
                    onSelectTimeValueChange={setSelectTimeValue}
                    onTimeValidityChange={setTimeValid}
                    onSelect={(elements) => {
                        onSelectValuesChange?.(elements);
                    }}
                />
            </div>
            <div
                className={css`
                    flex-shrink: 0;
                    margin-top: ${token.action.bar["margin-top"]};
                    display: flex;
                    justify-content: flex-end;
                    gap: ${token.action.bar.gap};
                `}
            >
                <RcButton
                    appearance={'text'}
                    size="xs"
                    onClick={() => {
                        dispatch({
                            type: "setOpen",
                            payload: false
                        })
                    }}
                >
                    {messages.cancel}
                </RcButton>
                <RcButton
                    size="xs"
                    appearance="primary"
                    disabled={!timeValid}
                    onClick={(e) => {
                        e.preventDefault();

                        if (timeValid && selectValues?.[0]) {
                            const newData = selectValues?.[0].with({ 
                                hour: selectTimeValue?.hour, 
                                minute: selectTimeValue?.minute,
                                second: selectTimeValue?.second 
                            });
                            onValueChange?.(newData);
                            dispatch({
                                type: "setOpen",
                                payload: false
                            });
                        }

                    }}
                >
                    {messages.confirm}
                </RcButton>
            </div>
        </>
    )
}

export default DateTimePickerOverlay;
