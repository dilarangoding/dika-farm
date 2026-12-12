import type { HistoryStatus } from '@/components/admin/transactions/transaction-types';

/** Status chips of Riwayat transaksi: the filter value sent to the server and its label ("Belum" on mobile for Belum Dibayar). */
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

/** Select value standing for "no month filter" (Select options cannot be empty strings). */
export const allMonths = 'semua';
