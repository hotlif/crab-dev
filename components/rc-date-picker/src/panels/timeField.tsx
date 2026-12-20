import LineEdit from '@crab-dev/rc-line-edit';

export const pad = (value: number) => String(value).padStart(2, '0');

export function validPart(text: string, min: number, max: number) {
    return /^\d{1,2}$/.test(text) && Number(text) >= min && Number(text) <= max;
}

interface TimeFieldProps {
    id?: string;
    label: string;
    text: string;
    min: number;
    max: number;
    stepFrom?: number;
    inline?: boolean;
    errorId?: string;
    onEdit: (text: string) => void;
    onFinish: () => void;
}

// Keep the raw digit draft until blur. A leading zero must not replace the
// input or move the caret while the second digit is being entered.
export default function TimeField({ id, label, text, min, max, stepFrom, inline, errorId, onEdit, onFinish }: TimeFieldProps) {
    const valid = validPart(text, min, max);
    return <LineEdit
        id={id}
        label={inline ? undefined : label}
        aria-label={inline ? label : undefined}
        aria-invalid={!valid || !!errorId || undefined}
        aria-describedby={errorId}
        size={inline ? 'small' : 'large'}
        bordered={!inline}
        data-time-field
        errorText={!inline && !valid ? `${min}–${max}` : undefined}
        value={text}
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        onFocus={event => event.currentTarget.select()}
        onValueChange={next => onEdit(next)}
        onBlur={() => { if (valid) onFinish(); }}
        onKeyDown={event => {
            if (event.isComposing || event.keyCode === 229) return;
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
            event.preventDefault();
            const next = (stepFrom ?? (Number(text) || 0)) + (event.key === 'ArrowUp' ? 1 : -1);
            onEdit(pad(Math.min(max, Math.max(min, next))));
        }}
    />;
}
