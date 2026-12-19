import { bind, mergeRefs, useId, useRef } from '@crab-dev/aot-dom';
import { cx } from '@crab-dev/css';
import * as styles from './rangePicker.styles.js';
import DropdownContainer, { type DropdownOpenChangeDetails } from '@crab-dev/rc-dropdown-container';
import { useControllableOpen, useControllableValue } from '@crab-dev/rc-hooks';
import DatePickerInput from '../datePicker/datePickerInput.js';
import { usePickerLocale } from '../locale.js';
import { popupContentStyle, popupFrameStyle } from '../panels/popup.style.js';
import type { DatePickerPanelProps } from '../panels/datePickerPanel.js';
import { temporal } from '../temporal.js';
import type { PickerFieldProps, PickerOpenProps, PickerValueChangeDetails, PickerValueProps } from '../types.js';
import { formatTemporal } from '../util.js';
import RangePanel from './rangePanel.js';

export type RangePickerValue = readonly [start: Temporal.ZonedDateTime, end: Temporal.ZonedDateTime];

export interface RangePickerPreset {
    /** 快捷区间的按钮名称。 */
    label: string;
    /** 具体区间，或打开面板时按业务日计算的区间。 */
    value: RangePickerValue | (() => RangePickerValue);
}

interface RangePickerBaseProps extends PickerFieldProps {
    /** 允许选择的起止日，按 timeZone 判断，首尾均可选。 */
    range?: DatePickerPanelProps['range'];
    /** 显示和选择使用的时区，默认采用宿主时区。 */
    timeZone?: string;
    /** 每周首日，1 为周一，7 为周日。 */
    weekStartDay?: DatePickerPanelProps['weekStartDay'];
    /** 日历语言，默认继承 ConfigProvider。 */
    locale?: string;
    /** 编辑开始和结束时分。 */
    showTime?: boolean;
    /** 默认提供今天、近 7 天和近 30 天。空数组隐藏快捷区间。 */
    presets?: readonly RangePickerPreset[];
    /** 自定义已确认区间的字段文本。 */
    renderDisplayString?: (value: RangePickerValue | null) => string;
}

export type RangePickerProps = RangePickerBaseProps & PickerValueProps<RangePickerValue> & PickerOpenProps;

export default function RangePicker({
    value: valueProp, defaultValue, onValueChange, open, defaultOpen, onOpenChange,
    timeZone, weekStartDay, locale: localeProp, range, showTime = false, presets, renderDisplayString,
    ref, onKeyDown, disabled, placeholder, ...field
}: RangePickerProps) {
    const { locale } = usePickerLocale(() => localeProp);
    const [value, setValue] = useControllableValue<RangePickerValue | null, [PickerValueChangeDetails]>({
        value: valueProp, defaultValue: defaultValue ?? null, onValueChange,
    });
    const [isOpen, setOpen] = useControllableOpen<DropdownOpenChangeDetails>({ open, defaultOpen, onOpenChange });
    const id = useId();
    const input = useRef<HTMLInputElement>(null);
    const zone = timeZone ?? temporal().Now.timeZoneId();
    const title = locale.toLowerCase().startsWith('zh') ? '选择日期区间' : 'Choose date range';
    const display = () => renderDisplayString ? renderDisplayString(value) : value?.map(date =>
        formatTemporal(date.withTimeZone(zone), showTime ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd')
    ).join(' – ') ?? '';

    return <DropdownContainer
        closeOnFocusOut
        open={!disabled && isOpen}
        onOpenChange={setOpen}
        floatingContainerProps={{ id, role: 'dialog', 'aria-label': title, 'aria-modal': false, className: cx(popupFrameStyle, styles.frame) }}
        overlayClassName={cx(popupContentStyle, styles.content)}
        overlay={<RangePanel
            value={value} timeZone={zone} locale={locale} weekStartDay={weekStartDay} range={range}
            presets={presets} showTime={showTime} direction={field.dir}
            onReturnFocus={() => input.current?.focus()}
            onConfirm={(next, event) => setValue(next, { reason: 'confirm', event })}
        />}
    >
        <DatePickerInput
            {...field} className={cx(styles.field, field.className)} ref={mergeRefs(input, ref)} locale={locale} popupId={id} disabled={disabled}
            value={bind(display)} hasValue={value !== null} placeholder={placeholder ?? title}
            onValueChange={(_, event) => setValue(null, { reason: 'clear', event })}
            onKeyDown={event => {
                onKeyDown?.(event);
                if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || !isOpen) return;
                if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
                    event.preventDefault();
                    const panel = event.currentTarget.ownerDocument.getElementById(id);
                    panel?.querySelector<HTMLButtonElement>('button[data-cursor]')?.focus();
                }
            }}
        />
    </DropdownContainer>;
}
