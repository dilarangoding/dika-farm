/**
 * TEMPORARY PRESENTATION FIXTURES for Pengeluaran operasional (Admin ·
 * Pengeluaran Operasional.png, Phase 7B). The six rows are the final's rows;
 * the summary (total, counts, per-category amounts) are the final's sample
 * aggregates and are NOT derived from the rows: the final lists six rows
 * (Rp3.850.000) under a December total of Rp6.120.000 from "14 catatan", with no
 * pagination control, and the legend names ("Perawatan & lainnya") differ from
 * the form's categories ("Perawatan bibit", "Lainnya"). None of this was
 * reconciled. The December total is shared with the Dashboard card. No real
 * expenses, no categories beyond the drawn ones, no persistence. Replace with
 * page props in the backend phase.
 */
export const expenseCategories = ['Benih', 'Media tanam', 'Polybag', 'Pupuk', 'Perawatan bibit', 'Transportasi', 'Lainnya'] as const;
export type ExpenseCategory = (typeof expenseCategories)[number];

/** Tailwind background class of each category's dot (tokens only). */
export const expenseCategoryTone: Record<ExpenseCategory, string> = {
    Benih: 'bg-sky',
    'Media tanam': 'bg-leaf',
    Polybag: 'bg-forest',
    Pupuk: 'bg-harvest',
    'Perawatan bibit': 'bg-muted',
    Transportasi: 'bg-clay',
    Lainnya: 'bg-muted',
};

export type SampleExpense = {
    id: string;
    /** ISO date (yyyy-mm-dd). */
    date: string;
    category: ExpenseCategory;
    description: string;
    amount: number;
};

export const sampleExpenses: readonly SampleExpense[] = [
    { id: 'exp-1', date: '2026-12-05', category: 'Polybag', description: 'Polybag 20×25 cm, 2.000 lembar', amount: 850000 },
    { id: 'exp-2', date: '2026-12-04', category: 'Transportasi', description: 'Bensin antar bibit ke Cilacap', amount: 150000 },
    { id: 'exp-3', date: '2026-12-03', category: 'Pupuk', description: 'Pupuk kandang 20 karung', amount: 600000 },
    { id: 'exp-4', date: '2026-12-02', category: 'Media tanam', description: 'Tanah top soil 1 truk', amount: 1050000 },
    { id: 'exp-5', date: '2026-12-01', category: 'Benih', description: 'Biji kopi Arabika 5 kg', amount: 800000 },
    { id: 'exp-6', date: '2026-12-01', category: 'Perawatan bibit', description: 'Upah penyiraman & penyiangan', amount: 400000 },
];

export const expenseSummary = {
    monthLabel: 'Desember',
    total: 6120000,
    note: '14 catatan · turun 5% dari November',
    breakdown: [
        { label: 'Polybag', amount: 1850000, tone: 'bg-forest' },
        { label: 'Media tanam', amount: 1050000, tone: 'bg-leaf' },
        { label: 'Pupuk', amount: 1400000, tone: 'bg-harvest' },
        { label: 'Benih', amount: 800000, tone: 'bg-sky' },
        { label: 'Transportasi', amount: 620000, tone: 'bg-clay' },
        { label: 'Perawatan & lainnya', amount: 400000, tone: 'bg-muted' },
    ],
} as const;
