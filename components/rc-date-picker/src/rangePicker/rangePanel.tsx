import { bind, useLayoutEffect, useRef, useState, type DOMEvent } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useConfig } from '@crab-dev/rc-config-provider';
import { useDropdownContext } from '@crab-dev/rc-dropdown-container';
import { ChevronLeft, ChevronRight } from '../icons.js';
import { usePickerLocale } from '../locale.js';
import { navigationStyle } from '../panels/datePickerPanel.styles.js';
import { nowZonedDateTime } from '../temporal.js';
import { isWithinDateRange } from '../util.js';
import type { RangePickerPreset, RangePickerProps, RangePickerValue } from './rangePicker.js';
import * as styles from './rangePicker.styles.js';
import RangeMonth from './rangeMonth.js';
import RangeTime, { clockText, draftTime } from './rangeTime.js';

interface RangePanelProps extends Pick<RangePickerProps, 'weekStartDay' | 'range' | 'presets' | 'showTime'> {
    value: RangePickerValue | null;
    timeZone: string;
    locale: string;
    direction?: string;
    onConfirm: (value: RangePickerValue, event: Event) => void;
    onReturnFocus: () => void;
}

type Day = Temporal.ZonedDateTime;
const monthTitle = (date: Day, locale: string) => date.toLocaleString(locale, { year: 'numeric', month: 'long' });
const monthNumber = (date: Day) => date.year * 12 + date.month;
const iso = (date?: Day) => date?.toPlainDate().toString() ?? '';

function ordered(first: Day, second: Day): RangePickerValue {
    return first.epochNanoseconds <= second.epochNanoseconds ? [first, second] : [second, first];
}

const timeText = (date: Day) => date.toPlainTime().toString({ smallestUnit: 'minute' });

function combine(day: Day | undefined, time: string, showTime?: boolean) {
    if (!day || !showTime || timeText(day) === time) return day;
    if (!time) return;
    // Reject skipped local times rather than silently accepting a DST adjustment.
    const result = day.withPlainTime(time);
    return timeText(result) === time ? result : undefined;
}

function presetOptions(presets: readonly RangePickerPreset[] | undefined, today: Day, locale: string, todayLabel: string, showTime?: boolean) {
    const chinese = locale.toLowerCase().startsWith('zh');
    const choices = presets ?? [1, 7, 30].map(count => ({
        label: count === 1 ? todayLabel : chinese ? `近 ${count} 天` : `Last ${count} days`,
        value: [today.subtract({ days: count - 1 }), showTime ? today.withPlainTime('23:59') : today] as const,
    }));
    return choices.map(({ label, value }) => {
        const endpoints = typeof value === 'function' ? value() : value;
        return { label, pair: ordered(endpoints[0].withTimeZone(today.timeZoneId), endpoints[1].withTimeZone(today.timeZoneId)) };
    });
}

export default function RangePanel(props: RangePanelProps) {
    const { state, dispatch } = useDropdownContext();
    const { locale, messages } = usePickerLocale(() => props.locale);
    const config = useConfig();
    const rtl = (props.direction ?? config.direction) === 'rtl';
    const [compact, setCompact] = useState(false);
    const panel = useRef<HTMLDivElement>(null);
    const pendingFocus = useRef(false);
    const startLimit = props.range?.start?.withTimeZone(props.timeZone);
    const endLimit = props.range?.end?.withTimeZone(props.timeZone);
    const [today, setToday] = useState(() => nowZonedDateTime(props.timeZone).startOfDay());
    const [cursor, setCursor] = useState(() => visibleDay(props.value?.[0]?.withTimeZone(props.timeZone) ?? today));
    const [month, setMonth] = useState(() => cursor.with({ day: 1 }));
    const [first, setFirst] = useState<Day>();
    const [last, setLast] = useState<Day>();
    const [hover, setHover] = useState<Day>();
    const [startTime, setStartTime] = useState(() => draftTime(0, 0));
    const [endTime, setEndTime] = useState(() => draftTime(23, 59));
    const chinese = locale.toLowerCase().startsWith('zh');

    function visibleDay(target: Day) {
        if (isWithinDateRange(target, props.range)) return target.startOfDay();
        const boundary = startLimit && target.epochMilliseconds < startLimit.epochMilliseconds ? startLimit : endLimit;
        return (boundary ?? target).startOfDay();
    }

    function preserveFocus() {
        // DropdownContainer keeps focus on mousedown. Restore a focused day
        // before removing that month's DOM, including when a preset jumps.
        if (panel.current?.ownerDocument.activeElement?.matches('button[data-cursor]')) pendingFocus.current = true;
    }

    function load(value: RangePickerValue | null, fallback: Day) {
        const start = value?.[0].withTimeZone(props.timeZone);
        const end = value?.[1].withTimeZone(props.timeZone);
        const visible = visibleDay(start ?? fallback);
        preserveFocus();
        setStartTime(draftTime(start?.hour ?? 0, start?.minute ?? 0));
        setEndTime(draftTime(end?.hour ?? 23, end?.minute ?? 59));
        setFirst(start);
        setLast(end);
        setHover(undefined);
        setCursor(visible);
        if (visible.timeZoneId !== month.timeZoneId || monthNumber(visible) !== monthNumber(month)) {
            setMonth(visible.with({ day: 1 }));
        }
    }

    // The overlay can survive a quick close/reopen during its exit transition.
    // Compute each dynamic preset only once for a given open session.
    let refreshClock = false;
    useLayoutEffect(() => {
        if (!state.open) {
            refreshClock = true;
            return;
        }
        const now = refreshClock || today.timeZoneId !== props.timeZone
            ? nowZonedDateTime(props.timeZone).startOfDay() : today;
        refreshClock = false;
        setToday(now);
        load(props.value, now);
    }, () => [state.open, props.timeZone, props.value]);

    // The field can live in a workbench iframe with a different viewport.
    useLayoutEffect(() => {
        const query = panel.current?.ownerDocument.defaultView?.matchMedia(
            '(max-width: 559px), (pointer: coarse) and (max-width: 759px)',
        );
        if (!query) return;
        const update = () => {
            if (query.matches && monthNumber(cursor) !== monthNumber(month)) {
                preserveFocus();
                setMonth(cursor.with({ day: 1 }));
            }
            setCompact(query.matches);
        };
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);

    function select(date: Day) {
        setHover(undefined);
        setCursor(date);
        if (first && !last) {
            const pair = ordered(first, date);
            setFirst(pair[0]);
            setLast(pair[1]);
        } else {
            setFirst(date);
            setLast(undefined);
        }
    }

    const next = () => month.add({ months: 1 });
    const canPrevious = !startLimit || monthNumber(month) > monthNumber(startLimit);
    const canNext = !endLimit || monthNumber(month) < monthNumber(endLimit);
    const endpoint = last ?? hover;
    const preview = first && endpoint ? ordered(first, endpoint) : undefined;
    const startClock = props.showTime ? clockText(startTime) : '';
    const endClock = props.showTime ? clockText(endTime) : '';
    const start = combine(first, startClock, props.showTime);
    const end = combine(last, endClock, props.showTime);
    function summary(day: Day | undefined, time: string, placeholder: string) {
        if (!day) return placeholder;
        return props.showTime ? `${iso(day)} ${time || '--:--'}` : iso(day);
    }
    const reversed = start && end && end.epochNanoseconds < start.epochNanoseconds;
    const invalidTime = chinese ? '请填写有效时间' : 'Enter a valid time';
    const valid = start && end && !reversed && isWithinDateRange(start, props.range) && isWithinDateRange(end, props.range);

    function changeMonth(step: number) {
        preserveFocus();
        const target = month.add({ months: step });
        setMonth(target);
        setCursor(startLimit && startLimit.epochMilliseconds > target.epochMilliseconds ? startLimit : target);
        setHover(undefined);
    }

    function move(event: DOMEvent<HTMLButtonElement, KeyboardEvent>, date: Day) {
        let target: Day;
        switch (event.key) {
            case 'ArrowLeft': target = date.add({ days: rtl ? 1 : -1 }); break;
            case 'ArrowRight': target = date.add({ days: rtl ? -1 : 1 }); break;
            case 'ArrowUp': target = date.subtract({ days: 7 }); break;
            case 'ArrowDown': target = date.add({ days: 7 }); break;
            case 'PageUp': target = date.subtract({ months: event.shiftKey ? 12 : 1 }); break;
            case 'PageDown': target = date.add({ months: event.shiftKey ? 12 : 1 }); break;
            case 'Home': target = date.with({ day: 1 }); break;
            case 'End': target = date.with({ day: date.daysInMonth }); break;
            default: return;
        }
        event.preventDefault();
        if (!isWithinDateRange(target, props.range)) return;
        pendingFocus.current = true;
        if (monthNumber(target) < monthNumber(month) || monthNumber(target) > monthNumber(compact ? month : next())) {
            setMonth(target.with({ day: 1 }));
        }
        setCursor(target);
        if (first && !last) setHover(target);
    }

    useLayoutEffect(() => {
        if (!pendingFocus.current) return;
        pendingFocus.current = false;
        panel.current?.querySelector<HTMLButtonElement>(`button[aria-label="${iso(cursor)}"]`)?.focus();
    }, () => [cursor, month]);

    function close() {
        props.onReturnFocus();
        dispatch({ type: 'setOpen', payload: false });
    }

    return <div ref={panel} className={styles.panel} data-compact={compact ? '' : undefined}>
        <div className={styles.body}>
            <div className={styles.presets}>
                {presetOptions(props.presets, today, locale, messages.today, props.showTime).map(({ label, pair }) =>
                    <Button key={label} type="button" size="xs" appearance="text"
                        disabled={!isWithinDateRange(pair[0], props.range) || !isWithinDateRange(pair[1], props.range)}
                        onClick={() => load(pair, today)}>{label}</Button>
                )}
            </div>
            <div className={styles.heading}>
                <Button type="button" appearance="text" className={navigationStyle}
                    aria-label={messages.previousMonth} disabled={!canPrevious} onClick={() => changeMonth(-1)}
                    icon={rtl ? <ChevronRight aria-hidden /> : <ChevronLeft aria-hidden />} />
                <span aria-live="polite">{monthTitle(month, locale)}{compact ? '' : ' – ' + monthTitle(next(), locale)}</span>
                <Button type="button" appearance="text" className={navigationStyle}
                    aria-label={messages.nextMonth} disabled={!canNext} onClick={() => changeMonth(1)}
                    icon={rtl ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />} />
            </div>
            <div className={styles.calendar} onPointerLeave={() => setHover(undefined)}>
                {bind(() => (compact ? [month] : [month, next()]).map(date =>
                    <RangeMonth key={`${iso(date)}-${date.timeZoneId}-${props.weekStartDay ?? 1}`} month={date} label={monthTitle(date, locale)}
                        locale={locale} weekStartDay={props.weekStartDay} range={props.range}
                        today={iso(today)} cursor={iso(cursor)} first={iso(first)} last={iso(last)}
                        from={iso(preview?.[0])} to={iso(preview?.[1])}
                        onSelect={select} onMove={move} onHover={day => { if (first && !last) setHover(day); }} />
                ), () => [month, compact, props.weekStartDay])}
            </div>
            {bind(() => props.showTime && <div className={styles.times}>
                <RangeTime label={chinese ? '开始时间' : 'Start time'} locale={locale}
                    draft={startTime} onEdit={setStartTime}
                    error={!startClock || (first && !start) ? invalidTime : undefined} />
                <RangeTime label={chinese ? '结束时间' : 'End time'} locale={locale}
                    draft={endTime} onEdit={setEndTime}
                    error={!endClock || (last && !end) ? invalidTime : reversed ? (chinese ? '结束时间不能早于开始时间' : 'End precedes start') : undefined} />
            </div>, () => [props.showTime])}
        </div>
        <div className={styles.footer}>
            <span className={styles.summary} aria-live="polite">
                {summary(first, startClock, messages.startDate)} – {summary(last, endClock, messages.endDate)}
            </span>
            <div className={styles.actions}>
                <Button type="button" appearance="text" size="s" onClick={close}>{messages.cancel}</Button>
                <Button type="button" appearance="primary" size="s" disabled={!valid} onClick={event => {
                    if (!valid || !start || !end) return;
                    props.onConfirm([start, end], event);
                    close();
                }}>{messages.confirm}</Button>
            </div>
        </div>
    </div>;
}
