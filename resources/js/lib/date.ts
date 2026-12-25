

export type DateRangeValue = { from: Date; to: Date };

export function isSameDay(a: Date | undefined, b: Date | undefined): boolean {
    return (
        a !== undefined &&
        b !== undefined &&
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export function formatLongDate(date: Date, locale = 'id-ID'): string {
    return new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export function formatDateRange(
    range: DateRangeValue,
    locale = 'id-ID',
): string {
    const withYear = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
    const withoutYear = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
    });
    const sameYear = range.from.getFullYear() === range.to.getFullYear();

    return `${(sameYear ? withoutYear : withYear).format(range.from)} – ${withYear.format(range.to)}`;
}

/** "6 Desember 2026" (no weekday), as shown in the administrative forms. */
export function formatMediumDate(date: Date, locale = 'id-ID'): string {
    return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

/** "1 Sep 2026": the compact textual date of the range fields (Popover · Rentang Kustom). Application-controlled, never the browser's numeric format. */
export function formatCompactDate(date: Date, locale = 'id-ID'): string {
    return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

/** "25 Des 2026" for an ISO instant, in Asia/Jakarta. */
export function formatInstantDate(value: string, locale = 'id-ID'): string {
    return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    }).format(new Date(value));
}

/** "25 Des 2026, 14.05" for an ISO instant, in Asia/Jakarta. */
export function formatInstantDateTime(
    value: string,
    locale = 'id-ID',
): string {
    return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
    }).format(new Date(value));
}
