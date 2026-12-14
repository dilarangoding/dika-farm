import type { HistoryStatus } from '@/components/admin/transactions/transaction-types';

export const statusChips: readonly {
    value: HistoryStatus;
    label: string;
    mobileLabel: string;
}[] = [
    { value: 'semua', label: 'Semua', mobileLabel: 'Semua' },
    { value: 'belum', label: 'Belum Dibayar', mobileLabel: 'Belum' },
    { value: 'sebagian', label: 'DP', mobileLabel: 'DP' },
    { value: 'lunas', label: 'Lunas', mobileLabel: 'Lunas' },
];

export const allMonths = 'semua';
