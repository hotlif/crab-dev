import { bind, type DOMEvent } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { cx } from '@crab-dev/css';
import { getCalendarMatrix, getWeekDaysHeader, isWithinDateRange } from '../util.js';
import {
    calendarCellStyle, calendarDateCellContentStyle, calendarHeaderCellContentStyle,
    calendarTableStyle, todayStyle,
} from '../panels/datePickerPanel.styles.js';
import type { DatePickerPanelProps } from '../panels/datePickerPanel.js';
import * as styles from './rangePicker.styles.js';

interface RangeMonthProps extends Pick<DatePickerPanelProps, 'range' | 'weekStartDay'> {
    month: Temporal.ZonedDateTime;
    label: string;
    locale: string;
    today: string;
    cursor: string;
    first: string;
    last: string;
    from: string;
    to: string;
    onSelect: (day: Temporal.ZonedDateTime) => void;
    onHover: (day: Temporal.ZonedDateTime) => void;
    onMove: (event: DOMEvent<HTMLButtonElement, KeyboardEvent>, day: Temporal.ZonedDateTime) => void;
}

export default function RangeMonth(props: RangeMonthProps) {
    const { year, month, timeZoneId } = props.month;
    const matrix = getCalendarMatrix(year, month, props.weekStartDay, timeZoneId);
    const weeks = Array.from({ length: 6 }, (_, index) => matrix.slice(index * 7, index * 7 + 7));
    const headings = getWeekDaysHeader(year, month, props.weekStartDay, props.locale, timeZoneId);
    return <table aria-label={props.label} className={calendarTableStyle}>
        <thead><tr>{headings.map((day, index) =>
            <th key={index} className={calendarCellStyle} scope="col">
                <div className={calendarHeaderCellContentStyle}>{day}</div>
            </th>
        )}</tr></thead>
        <tbody>{weeks.map((week, index) => <tr key={index}>
            {week.map(date => {
                const id = date.toPlainDate().toString();
                if (date.month !== month) return <td key={id} />;
                const selected = () => id === props.first || id === props.last;
                const enabled = () => isWithinDateRange(date, props.range);
                return <td key={id} className={calendarCellStyle}>
                    <Button type="button" aria-label={id} aria-pressed={bind(selected)}
                        appearance={bind(() => selected() ? 'primary' : 'text')} disabled={bind(() => !enabled())}
                        className={cx.call(undefined, calendarDateCellContentStyle, styles.day, id === props.today && todayStyle)}
                        aria-current={id === props.today ? 'date' : undefined}
                        tabIndex={id === props.cursor ? 0 : -1}
                        data-cursor={id === props.cursor ? '' : undefined}
                        data-in-range={enabled() && props.from <= id && props.to >= id ? '' : undefined}
                        onPointerOver={() => props.onHover(date)}
                        onKeyDown={event => props.onMove(event, date)}
                        onClick={() => props.onSelect(date)}>
                        {date.day}
                    </Button>
                </td>;
            })}
        </tr>)}</tbody>
    </table>;
}
