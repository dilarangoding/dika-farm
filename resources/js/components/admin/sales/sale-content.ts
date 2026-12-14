import type {
    SaleFormItem,
    SaleOrderChoice,
    SalePaymentChoice,
    ReceivingMethod,
} from '@/components/admin/transactions/transaction-types';

export const paymentOptions: readonly {
    value: SalePaymentChoice;
    label: string;
}[] = [
    { value: 'belum', label: 'Belum Dibayar' },
    { value: 'dp', label: 'DP (uang muka)' },
    { value: 'lunas', label: 'Lunas' },
];

export const orderOptions: readonly {
    value: SaleOrderChoice;
    label: string;
}[] = [
    { value: 'disiapkan', label: 'Disiapkan' },
    { value: 'selesai', label: 'Selesai' },
];

export const saleReceivingOptions: readonly {
    value: ReceivingMethod;
    title: string;
    description: string;
}[] = [
    {
        value: 'pickup',
        title: 'Ambil di lokasi',
        description: 'Pembeli datang ke kebun Cilongok',
    },
    {
        value: 'delivery',
        title: 'Kirim ke alamat',
        description: 'Ongkir sudah disepakati di WhatsApp',
    },
];

export function saleSubtotal(
    item: Pick<SaleFormItem, 'quantity' | 'unit_price'>,
): number {
    return (
        (Number.isFinite(item.quantity) ? item.quantity : 0) * item.unit_price
    );
}

export function saleTotal(
    items: readonly Pick<SaleFormItem, 'quantity' | 'unit_price'>[],
    deliveryCharge: number,
): number {
    return (
        items.reduce((sum, item) => sum + saleSubtotal(item), 0) +
        deliveryCharge
    );
}
