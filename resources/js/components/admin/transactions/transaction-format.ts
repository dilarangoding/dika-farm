import type { PaymentStatus } from '@/types/domain';
import type { ReceivingMethod } from '@/components/admin/transactions/transaction-types';

/** Parses a `YYYY-MM-DD` business date into a local calendar date (no UTC shift). */
export function parseIsoDate(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);

    return new Date(year, month - 1, day);
}

/** Serializes a local calendar date as `YYYY-MM-DD`. */
export function toIsoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
}

/** Today's business date (Asia/Jakarta) for pages whose props carry no `today`. */
export function businessToday(): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());
}

const shortMonths = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
] as const;

/** "6 Des" for a business date. */
export function formatIsoShortDate(value: string): string {
    const date = parseIsoDate(value);

    return `${date.getDate()} ${shortMonths[date.getMonth()]}`;
}

/** "6 Desember 2026" for a business date. */
export function formatIsoMedium(value: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(parseIsoDate(value));
}

/** "6 Desember 2026 14.30" for an ISO instant, in Asia/Jakarta. */
export function formatInstant(value: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
    }).format(new Date(value));
}

export const receivingLabels: Record<ReceivingMethod, string> = {
    pickup: 'Ambil di lokasi',
    delivery: 'Kirim ke alamat',
};

/** Badge label of a derived payment status. */
export function paymentBadgeLabel(
    status: PaymentStatus,
): 'Belum Dibayar' | 'DP' | 'Lunas' {
    if (status === 'lunas') {
        return 'Lunas';
    }

    return status === 'sebagian' ? 'DP' : 'Belum Dibayar';
}

/** "Bibit A × 300, Bibit B × 100". */
export function formatItemSummary(
    items: readonly { product: string; quantity: number }[],
): string {
    return items
        .map(
            (item) =>
                `${item.product} × ${item.quantity.toLocaleString('id-ID')}`,
        )
        .join(', ');
}
