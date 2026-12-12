/**
 * Calendar-date helpers. Dates are local calendar dates (no UTC conversion), so
 * a picked day never shifts across midnight. No serialization format for APIs
 * or databases is defined here.
 */

export type DateRangeValue = { from: Date; to: Date };

const pad = (value: number): string => String(value).padStart(2, '0');

/** Local `yyyy-MM-dd`, the value format of `<input type="date">`. */
export function toDateInputValue(date: Date | undefined): string {
    return date
        ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
        : '';
}

/** Parses a `yyyy-MM-dd` input value as a local date; empty/invalid gives undefined. */
export function fromDateInputValue(value: string): Date | undefined {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
        return undefined;
    }

    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));

    return Number.isNaN(date.getTime()) ? undefined : date;
}

export function isSameDay(a: Date | undefined, b: Date | undefined): boolean {
    return (
        a !== undefined &&
        b !== undefined &&
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

/** e.g. "Senin, 7 Desember 2026" (Indonesian by default). */
export function formatLongDate(date: Date, locale = 'id-ID'): string {
    return new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

/** e.g. "1 Sep – 30 Nov 2026"; the year is repeated on both ends when they differ. */
export function formatDateRange(range: DateRangeValue, locale = 'id-ID'): string {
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
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
