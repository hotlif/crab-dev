// Resolve only when a picker is used. Importing the package must remain safe on older hosts.
export function resolveTemporal(native: typeof globalThis.Temporal | undefined): typeof globalThis.Temporal {
    if (!native) throw new Error('DatePicker requires Temporal. Provide globalThis.Temporal before using date controls.');
    return native;
}

export function temporal(): typeof globalThis.Temporal {
    return resolveTemporal(globalThis.Temporal);
}

/** Normalize ISO strings and serialized values without losing zone or precision. */
export function toPickerDateTime(value: string | { toString(): string }): Temporal.ZonedDateTime {
    return temporal().ZonedDateTime.from(value.toString());
}

/**
 * UI "now" has millisecond precision, matching the Date clock used by the host.
 * Only current-time defaults use it; supplied ZonedDateTime values keep their
 * original sub-millisecond precision and calendar/time-zone semantics.
 */
export function nowZonedDateTime(timeZone: string = temporal().Now.timeZoneId()): Temporal.ZonedDateTime {
    return temporal().Instant.fromEpochMilliseconds(Date.now()).toZonedDateTimeISO(timeZone);
}
