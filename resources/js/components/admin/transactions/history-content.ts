import type { PaymentStatus, SampleTransaction } from '@/components/admin/sample-transactions';

/**
 * Riwayat Transaksi controls (Admin · Riwayat Transaksi.png). Filtering is
 * provisional local behavior: the search matches the buyer line or the
 * contact line (case-insensitive), the status chip matches the payment
 * status. The month select is presentation-only: the final shows "Desember
 * 2026" above rows dated in November, so its period semantics are unresolved
 * and the choice does not filter. Page size 8 is the final's page size.
 */
export const historyPageSize = 8;

export type StatusChip = 'Semua' | PaymentStatus;

export const statusChips: readonly StatusChip[] = ['Semua', 'Belum Dibayar', 'DP', 'Lunas'];

export const monthOptions = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
].map((name, index) => ({ value: String(index + 1), label: `${name} 2026` }));

export function chipCount(transactions: readonly SampleTransaction[], chip: StatusChip): number {
    return chip === 'Semua' ? transactions.length : transactions.filter((item) => item.payment === chip).length;
}

export function filterHistory(
    transactions: readonly SampleTransaction[],
    query: string,
    chip: StatusChip,
): SampleTransaction[] {
    const needle = query.trim().toLowerCase();

    return transactions.filter(
        (item) =>
            (chip === 'Semua' || item.payment === chip) &&
            (needle === '' || `${item.buyer} ${item.contact}`.toLowerCase().includes(needle)),
    );
}
