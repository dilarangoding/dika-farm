/**
 * Design-reference samples for the admin pages of the online store (plan Phase 2).
 * Not business data. Removed when the backend lands.
 */
import type {
    SaleProductOption,
    TransactionRow,
} from '@/components/admin/transactions/transaction-types';
import type {
    AdminStoreOrder,
    Courier,
    StockItem,
    StoreCustomerRow,
    StoreOrder,
} from '@/types/store';

const address = 'Jl. Melati 12, Purwokerto Timur, Banyumas 53114';
const courier = { name: 'JNE', service: 'Reguler' };

const budi = { name: 'Budi Santoso', phone: '0812 3456 7890' };
const rina = { name: 'Rina Wati', phone: '0821 5555 7781' };

const coffeeAndSugarPalm = [
    { name: 'Bibit Kopi Arabika', quantity: 50, price: 5000 },
    { name: 'Bibit Aren', quantity: 20, price: 8000 },
];

function paid(paidAt: string, recorded = true) {
    return { reference: '9aed5972-5b6a', paidAt, recorded };
}

function pickup(recipient: StoreOrder['recipient']) {
    return { method: 'pickup', recipient, shippingCost: 0 } as const;
}

function delivery(recipient: StoreOrder['recipient'], shippingCost: number) {
    return {
        method: 'delivery',
        recipient,
        address,
        courier,
        shippingCost,
        weightKg: 14,
    } as const;
}

export const adminSampleOrders: AdminStoreOrder[] = [
    {
        ...delivery(budi, 48000),
        code: 'DF-261225-7K3QXZ',
        status: 'dibayar',
        createdAt: '2026-12-25T14:05:00+07:00',
        email: 'budi@email.com',
        items: coffeeAndSugarPalm,
        payment: paid('2026-12-25T14:20:00+07:00'),
        note: 'Tolong pilih bibit yang tingginya seragam.',
    },
    {
        ...pickup(rina),
        code: 'DF-261224-HX4N2B',
        status: 'disiapkan',
        createdAt: '2026-12-24T10:15:00+07:00',
        email: 'rina@email.com',
        items: [{ name: 'Bibit Aren', quantity: 30, price: 8000 }],
        payment: paid('2026-12-24T10:32:00+07:00'),
    },
    {
        ...delivery({ name: 'Joko Susilo', phone: '0857 2222 3310' }, 52000),
        code: 'DF-261223-P8ZK1C',
        status: 'dibatalkan',
        createdAt: '2026-12-23T18:40:00+07:00',
        email: 'joko@email.com',
        items: [{ name: 'Bibit Mahoni', quantity: 100, price: 3000 }],
        payment: paid('2026-12-24T07:05:00+07:00', false),
        attentionNote:
            'Dana masuk untuk pesanan batal, perlu dikembalikan manual.',
    },
    {
        ...pickup({ name: 'Fajar Nugroho', phone: '0896 1111 0412' }),
        code: 'DF-261223-VD7M5E',
        status: 'menunggu_bayar',
        createdAt: '2026-12-23T09:50:00+07:00',
        expiresAt: '2026-12-24T09:50:00+07:00',
        email: 'fajar@email.com',
        items: [{ name: 'Bibit Dukuh', quantity: 10, price: 15000 }],
        payment: null,
    },
    {
        ...delivery({ name: 'Sari Dewi', phone: '0813 4444 9021' }, 48000),
        code: 'DF-261222-K2M9TA',
        status: 'disiapkan',
        createdAt: '2026-12-22T11:20:00+07:00',
        email: 'sari@email.com',
        items: coffeeAndSugarPalm,
        payment: paid('2026-12-22T11:41:00+07:00'),
    },
    {
        ...delivery(budi, 52000),
        code: 'DF-261220-M2PD8A',
        status: 'dikirim',
        createdAt: '2026-12-20T16:20:00+07:00',
        email: 'budi@email.com',
        items: [{ name: 'Bibit Mahoni', quantity: 100, price: 3000 }],
        trackingNumber: 'JNE0012345678901',
        payment: paid('2026-12-20T16:38:00+07:00'),
    },
    {
        ...pickup(rina),
        code: 'DF-261219-R5QX7C',
        status: 'siap_diambil',
        createdAt: '2026-12-19T08:05:00+07:00',
        email: 'rina@email.com',
        items: coffeeAndSugarPalm,
        payment: paid('2026-12-19T08:20:00+07:00'),
    },
    {
        ...pickup(budi),
        code: 'DF-261202-QW9RTL',
        status: 'selesai',
        createdAt: '2026-12-02T11:00:00+07:00',
        email: 'budi@email.com',
        items: [{ name: 'Bibit Sengon', quantity: 200, price: 2500 }],
        payment: paid('2026-12-02T11:12:00+07:00'),
    },
    {
        ...pickup({ name: 'Fajar Nugroho', phone: '0896 1111 0412' }),
        code: 'DF-261115-Z7GFA1',
        status: 'kedaluwarsa',
        createdAt: '2026-11-15T19:40:00+07:00',
        email: 'fajar@email.com',
        items: [{ name: 'Bibit Kopi Arabika', quantity: 50, price: 5000 }],
        payment: null,
    },
];

export const sampleStock: StockItem[] = [
    {
        slug: 'kopi-arabika',
        name: 'Kopi Arabika',
        stock: 240,
        availability: 'tersedia',
        weightGrams: 200,
        movements: [
            {
                id: 1,
                label: 'Penyesuaian',
                at: '2026-12-18T09:00:00+07:00',
                actor: 'Admin',
                note: 'Stok awal',
                delta: 240,
                balance: 240,
            },
        ],
    },
    {
        slug: 'aren',
        name: 'Aren',
        stock: 12,
        availability: 'terbatas',
        weightGrams: 350,
        movements: [
            {
                id: 3,
                label: 'Pesanan DF-261224-HX4N2B',
                at: '2026-12-24T10:15:00+07:00',
                actor: 'Sistem',
                delta: -30,
                balance: 12,
            },
            {
                id: 2,
                label: 'Dikembalikan (kedaluwarsa)',
                at: '2026-12-22T10:00:00+07:00',
                actor: 'Sistem',
                delta: 5,
                balance: 42,
            },
            {
                id: 1,
                label: 'Penyesuaian',
                at: '2026-12-20T08:30:00+07:00',
                actor: 'Admin',
                note: 'Semaian baru',
                delta: 37,
                balance: 37,
            },
        ],
    },
    {
        slug: 'mahoni',
        name: 'Mahoni',
        stock: -5,
        availability: 'tersedia',
        weightGrams: 300,
        movements: [
            {
                id: 2,
                label: 'Penjualan manual',
                at: '2026-12-21T15:10:00+07:00',
                actor: 'Admin',
                delta: -25,
                balance: -5,
            },
            {
                id: 1,
                label: 'Penyesuaian',
                at: '2026-12-15T08:00:00+07:00',
                actor: 'Admin',
                note: 'Stok awal',
                delta: 20,
                balance: 20,
            },
        ],
    },
    {
        slug: 'sengon',
        name: 'Sengon',
        stock: 0,
        availability: 'masa_semai',
        weightGrams: null,
        movements: [],
    },
];

export const sampleCouriers: Courier[] = [
    { code: 'jne', name: 'JNE', services: 'Reguler, kargo' },
    { code: 'jnt', name: 'J&T', services: 'Reguler' },
    { code: 'sicepat', name: 'SiCepat', services: 'Reguler, kargo' },
];

export const sampleCustomers: StoreCustomerRow[] = [
    {
        name: 'Budi Santoso',
        email: 'budi@email.com',
        phone: '0812 3456 7890',
        paidOrders: 3,
        registeredAt: '2026-12-25T13:50:00+07:00',
    },
    {
        name: 'Rina Wati',
        email: 'rina@email.com',
        phone: '0821 5555 7781',
        paidOrders: 1,
        registeredAt: '2026-12-24T09:30:00+07:00',
    },
    {
        name: 'Joko Susilo',
        email: 'joko@email.com',
        phone: '0857 2222 3310',
        paidOrders: 0,
        registeredAt: '2026-12-20T17:05:00+07:00',
    },
];

export const sampleSaleProducts: SaleProductOption[] = [
    {
        id: 1,
        name: 'Bibit Aren',
        unit: 'polybag',
        price: 8000,
        availability: 'terbatas',
        stock: 12,
    },
];

/** Online orders as Riwayat transaksi would list them; each opens its sample detail. */
export const sampleOnlineRows: TransactionRow[] = [
    {
        id: 1,
        date: '2026-12-25',
        buyer: 'Budi Santoso',
        phone: '0812 3456 7890',
        items: [{ product: 'Kopi Arabika', quantity: 50, unit: 'polybag' }],
        receiving: 'delivery',
        total: 458000,
        paid: 458000,
        outstanding: 0,
        paymentStatus: 'lunas',
        orderStatus: 'disiapkan',
        online: { orderCode: 'DF-261225-7K3QXZ', status: 'dibayar' },
    },
];
