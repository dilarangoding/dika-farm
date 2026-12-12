/** Props of `admin/expenses` (ExpenseController::index). Money is integer Rupiah; dates are `YYYY-MM-DD`. */
export type ExpenseRow = {
    id: number;
    date: string;
    category: string;
    description: string;
    amount: number;
};

export type ExpenseBreakdownItem = { category: string; amount: number };

export type ExpenseSummary = {
    /** `YYYY-MM`. */
    month: string;
    monthLabel: string;
    total: number;
    count: number;
    breakdown: ExpenseBreakdownItem[];
};

export type ExpensePage = {
    current: number;
    last: number;
    perPage: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type ExpensePaginated = { data: ExpenseRow[]; page: ExpensePage };

export type ExpensesPageProps = {
    summary: ExpenseSummary;
    expenses: ExpensePaginated;
    filters: { month: string };
    categories: string[];
    today: string;
};

/** Tailwind background class (tokens only) of each category's dot; unknown categories fall back to `bg-muted`. */
const categoryTone: Record<string, string> = {
    Benih: 'bg-sky',
    'Media tanam': 'bg-leaf',
    Polybag: 'bg-forest',
    Pupuk: 'bg-harvest',
    'Perawatan bibit': 'bg-muted',
    Transportasi: 'bg-clay',
    Lainnya: 'bg-muted',
};

export function expenseCategoryTone(category: string): string {
    return categoryTone[category] ?? 'bg-muted';
}

/** `YYYY-MM-DD` to a local calendar date (no UTC shift). */
export function parseIsoDate(iso: string): Date {
    const [year, month, day] = iso.split('-').map(Number);

    return new Date(year, month - 1, day);
}

/** Local calendar date to `YYYY-MM-DD`. */
export function toIsoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
}

const monthNames = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
] as const;

/** `YYYY-MM` to "Desember 2026". */
export function formatMonthLabel(month: string): string {
    const [year, number] = month.split('-').map(Number);

    return `${monthNames[number - 1]} ${year}`;
}

/** The last `count` months ending at `anchor` (`YYYY-MM`), newest first; `include` is added when outside that window. */
export function monthChoices(
    anchor: string,
    include: string,
    count = 12,
): string[] {
    const [year, number] = anchor.split('-').map(Number);
    const months = Array.from({ length: count }, (_, offset) => {
        const date = new Date(year, number - 1 - offset, 1);

        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    });

    return months.includes(include)
        ? months
        : [...months, include].sort().reverse();
}
