import type { AdminStoreOrder } from '@/types/store';

/** "25 Des" for an ISO instant, in Asia/Jakarta. */
export function formatOrderDay(value: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        timeZone: 'Asia/Jakarta',
    }).format(new Date(value));
}

/** "0812 •••• 7890": lists show only the ends of a number. */
export function maskPhone(phone: string): string {
    const digits = phone.replace(/\s/g, '');

    return `${digits.slice(0, 4)} •••• ${digits.slice(-4)}`;
}

export const shortReceivingLabels: Record<AdminStoreOrder['method'], string> = {
    pickup: 'Ambil',
    delivery: 'Kirim',
};
