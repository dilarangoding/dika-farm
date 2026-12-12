import { sampleProducts } from '@/components/public/sample-products';
import type { PaymentStatus, OrderStatus } from '@/components/admin/sample-transactions';

/**
 * TEMPORARY PRESENTATION DATA and PROVISIONAL rules for "Catat penjualan baru"
 * (Admin · Catat Penjualan Baru.png). The initial values below reproduce the
 * final's filled example (Bu Rina) so the page can be compared; they are
 * samples, not defaults of any business process. Selecting a product prefills
 * its unit price from the public sample products (editable): that is a
 * convenience for the preview, NOT a selling-price rule. Nothing here defines
 * discounts, tax, deposits, stock deduction, numbering, required fields or
 * rounding.
 */
export type SaleItem = { id: number; slug: string; quantity: number; unitPrice: number };

export type SaleReceiving = 'pickup' | 'delivery';

export const saleProductOptions = sampleProducts.map((item) => ({ value: item.slug, label: item.name }));

export const paymentOptions: readonly { value: PaymentStatus; label: string }[] = [
    { value: 'Belum Dibayar', label: 'Belum Dibayar' },
    { value: 'DP', label: 'DP (uang muka)' },
    { value: 'Lunas', label: 'Lunas' },
];

/** Mobile wording and order of the same options (Admin Mobile · Catat Penjualan.png): Lunas / DP / Belum and Ambil / Kirim. */
export const mobilePaymentOptions: readonly { value: PaymentStatus; label: string }[] = [
    { value: 'Lunas', label: 'Lunas' },
    { value: 'DP', label: 'DP' },
    { value: 'Belum Dibayar', label: 'Belum' },
];

export const mobileReceivingOptions: readonly { value: SaleReceiving; label: string }[] = [
    { value: 'pickup', label: 'Ambil' },
    { value: 'delivery', label: 'Kirim' },
];

export const orderOptions: readonly { value: OrderStatus; label: string }[] = [
    { value: 'Disiapkan', label: 'Disiapkan' },
    { value: 'Selesai', label: 'Selesai' },
];

export const saleReceivingOptions: readonly { value: SaleReceiving; title: string; description: string }[] = [
    { value: 'pickup', title: 'Ambil di lokasi', description: 'Pembeli datang ke kebun Cilongok' },
    { value: 'delivery', title: 'Kirim ke alamat', description: 'Ongkir sudah disepakati di WhatsApp' },
];

export const initialSale = {
    date: new Date(2026, 11, 4),
    buyer: 'Bu Rina',
    whatsApp: '',
    items: [
        { id: 1, slug: 'kopi-arabika', quantity: 300, unitPrice: 5000 },
        { id: 2, slug: 'aren', quantity: 100, unitPrice: 8000 },
    ] as SaleItem[],
    shipping: 200000,
    receiving: 'delivery' as SaleReceiving,
    address: 'Jl. Gatot Subroto, Cilacap',
    deliveryDate: new Date(2026, 11, 12),
    payment: 'DP' as PaymentStatus,
    order: 'Disiapkan' as OrderStatus,
    deposit: 1000000,
    note: 'Transfer BRI 4 Des, bukti ada di chat WA',
};

/** Provisional display arithmetic (no authoritative financial logic). */
export function saleSubtotal(item: SaleItem): number {
    return item.quantity * item.unitPrice;
}

export function saleTotal(items: readonly SaleItem[], shipping: number): number {
    return items.reduce((sum, item) => sum + saleSubtotal(item), 0) + shipping;
}

export function salePaid(payment: PaymentStatus, deposit: number, total: number): number {
    if (payment === 'Lunas') {
        return total;
    }

    return payment === 'DP' ? Math.min(deposit, total) : 0;
}
