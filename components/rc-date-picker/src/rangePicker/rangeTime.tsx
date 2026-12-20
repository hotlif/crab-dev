import { useId } from '@crab-dev/aot-dom';
import { Clock } from '../icons.js';
import { usePickerLocale } from '../locale.js';
import TimeField, { pad, validPart } from '../panels/timeField.js';
import * as styles from './rangePicker.styles.js';

export interface TimeDraft {
    hour: string;
    minute: string;
}

export function draftTime(hour: number, minute: number): TimeDraft {
    return { hour: pad(hour), minute: pad(minute) };
}

export function clockText({ hour, minute }: TimeDraft) {
    if (!validPart(hour, 0, 23) || !validPart(minute, 0, 59)) return '';
    return `${pad(Number(hour))}:${pad(Number(minute))}`;
}

interface RangeTimeProps {
    label: string;
    locale: string;
    draft: TimeDraft;
    error?: string;
    onEdit: (draft: TimeDraft) => void;
}

export default function RangeTime({ label, locale, draft, error, onEdit }: RangeTimeProps) {
    const { messages } = usePickerLocale(() => locale);
    const id = useId();
    const hourId = useId();
    const errorId = error ? id : undefined;
    function edit(part: keyof TimeDraft, text: string) {
        if (text !== draft[part]) onEdit({ ...draft, [part]: text });
    }
    return <div role="group" aria-label={label} className={styles.timeGroup}>
        <label htmlFor={hourId}>{label}</label>
        <div className={styles.timeControl} data-invalid={error ? '' : undefined}
            onClick={event => {
                if (event.defaultPrevented || event.target instanceof HTMLInputElement) return;
                if (!event.currentTarget.contains(event.currentTarget.ownerDocument.activeElement)) {
                    event.currentTarget.querySelector('input')?.focus();
                }
            }}>
            <Clock aria-hidden="true" />
            <div dir="ltr" className={styles.segments}>
                <TimeField inline id={hourId} label={`${label} ${messages.hour}`} text={draft.hour} min={0} max={23}
                    errorId={errorId}
                    onEdit={text => edit('hour', text)} onFinish={() => edit('hour', pad(Number(draft.hour)))} />
                <span aria-hidden="true">:</span>
                <TimeField inline label={`${label} ${messages.minute}`} text={draft.minute} min={0} max={59}
                    errorId={errorId}
                    onEdit={text => edit('minute', text)} onFinish={() => edit('minute', pad(Number(draft.minute)))} />
            </div>
        </div>
        {error && <span id={id} role="alert" className={styles.timeError}>{error}</span>}
    </div>;
}
