import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { nowZonedDateTime, resolveTemporal, toPickerDateTime } from '../temporal.js';
import { getCalendarMatrix, isWithinDateRange } from '../util.js';

describe('local Temporal runtime and current-time boundary', () => {
    it('requires a host runtime and does not patch the global', () => {
        const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'Temporal');
        expect(() => resolveTemporal(undefined)).toThrow(/Temporal/);
        const native = globalThis.Temporal;
        expect(resolveTemporal(native)).toBe(native);
        expect(Object.getOwnPropertyDescriptor(globalThis, 'Temporal')).toEqual(descriptor);
    });

    it('reads one millisecond clock while resolving the requested time zone across the date boundary', () => {
        const instant = Temporal.Instant.from('2026-09-12T00:30:00.123Z');
        const clock = mock.spyOn(Date, 'now').return(instant.epochMilliseconds);
        try {
            const west = nowZonedDateTime('America/Los_Angeles');
            const east = nowZonedDateTime('Asia/Shanghai');
            expect(west.toPlainDate().toString()).toBe('2026-09-11');
            expect(east.toPlainDate().toString()).toBe('2026-09-12');
            expect(west.epochNanoseconds).toBe(instant.epochNanoseconds);
            expect(east.epochMilliseconds).toBe(instant.epochMilliseconds);
            expect(east.microsecond).toBe(0);
            expect(east.nanosecond).toBe(0);
        } finally {
            clock.restore();
        }
    });

    it('computes calendar and range data with native Temporal', () => {
        const value = toPickerDateTime('2026-06-15T09:30:00.123456789+08:00[Asia/Shanghai]');
        const dates = getCalendarMatrix(2026, 6, 1, 'Asia/Shanghai');
        expect(dates.length).toBe(42);
        expect(isWithinDateRange(value, { start: value.subtract({ days: 1 }), end: value.add({ days: 1 }) })).toBe(true);
        expect(value.nanosecond).toBe(789);
    });

    it('normalizes native and serialized values without losing calendar, zone or nanoseconds', () => {
        const original = Temporal.ZonedDateTime.from('2026-06-15T09:30:00.123456789+08:00[Asia/Shanghai]').withCalendar('japanese');
        const adapted = [toPickerDateTime(original), toPickerDateTime(original.toString())];
        expect(original.nanosecond).toBe(789);
        for (const value of adapted) {
            expect(value.epochNanoseconds).toBe(original.epochNanoseconds);
            expect(value.timeZoneId).toBe('Asia/Shanghai');
            expect(value.calendarId).toBe('japanese');
            expect(value.toString()).toBe(original.toString());
            const restored = Temporal.ZonedDateTime.from(value.toString());
            expect(restored.equals(original)).toBe(true);
        }
    });

    it('accepts the narrow ISO serialization protocol and rejects invalid serialized values', () => {
        const text = '2026-06-15T09:30:00.123456789+08:00[Asia/Shanghai]';
        expect(toPickerDateTime(text).toString()).toBe(text);
        expect(toPickerDateTime({ toString: () => text }).toString()).toBe(text);
        expect(() => toPickerDateTime({ toString: () => '[object Object]' })).toThrow();
    });
});
