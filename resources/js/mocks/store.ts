/**
 * Design-reference samples for the online store slicing (plan Phase 2).
 * Not business data. Each export goes away when its backend lands.
 */
import type { ProductDetailData } from '@/types/domain';
import type {
    CartItem,
    CourierRate,
    Customer,
    ShippingArea,
    StoreOrder,
} from '@/types/store';

export const sampleCustomer: Customer = {
    name: 'Budi Santoso',
    email: 'budi@email.com',
    phone: '0812 3456 7890',
    address: 'Jl. Melati 12, RT 02/RW 04',
    areaId: 'sample-purwokerto-timur',
};

export const sampleAreas: ShippingArea[] = [
    {
        value: 'sample-purwokerto-timur',
        label: 'Purwokerto Timur, Banyumas, Jawa Tengah 53114',
    },
    {
        value: 'sample-purwokerto-utara',
        label: 'Purwokerto Utara, Banyumas, Jawa Tengah 53121',
    },
    {
        value: 'sample-cilongok',
        label: 'Cilongok, Banyumas, Jawa Tengah 53162',
    },
];

export const sampleCartItems: CartItem[] = [
    {
        slug: 'bibit-kopi-arabika',
        name: 'Bibit Kopi Arabika',
        unit: 'polybag',
        price: 5000,
        quantity: 50,
        stock: 240,
    },
    {
        slug: 'bibit-aren',
        name: 'Bibit Aren',
        unit: 'polybag',
        price: 8000,
        quantity: 20,
        stock: 60,
    },
];

export const sampleCourierRates: CourierRate[] = [
    {
        value: 'jne-reg',
        courier: 'JNE',
        service: 'Reguler',
        estimate: 'Estimasi 2–3 hari',
        price: 48000,
    },
    {
        value: 'sicepat-reg',
        courier: 'SiCepat',
        service: 'Reguler',
        estimate: 'Estimasi 2–4 hari',
        price: 52000,
    },
];

export const sampleProduct: ProductDetailData = {
    id: 0,
    slug: 'contoh-kopi-arabika',
    name: 'Bibit Kopi Arabika',
    category: 'Perkebunan',
    unit: 'polybag',
    price: 5000,
    availability: 'tersedia',
    imageUrl: null,
    latinName: null,
    ageText: null,
    heightText: null,
    polybagSize: null,
    shortDescription: null,
    benefit: null,
    traits: null,
    description: [],
    images: [],
    showBulkWhatsApp: true,
    careArticle: {
        slug: 'contoh-perawatan',
        title: 'Panduan merawat setelah dibeli',
    },
};

const recipient = {
    name: sampleCustomer.name,
    phone: sampleCustomer.phone,
};

const delivery = {
    method: 'delivery',
    recipient,
    address: 'Jl. Melati 12, Purwokerto Timur, Banyumas 53114',
    courier: { name: 'JNE', service: 'Reguler' },
} as const;

const pickup = { method: 'pickup', recipient, shippingCost: 0 } as const;

const coffeeAndSugarPalm = [
    { name: 'Bibit Kopi Arabika', quantity: 50, price: 5000 },
    { name: 'Bibit Aren', quantity: 20, price: 8000 },
];

/** One order per status, newest first, so every detail state is reachable. */
export const sampleOrders: StoreOrder[] = [
    {
        ...delivery,
        code: 'DF-261225-7K3QXZ',
        status: 'menunggu_bayar',
        createdAt: '2026-12-25T14:05:00+07:00',
        expiresAt: '2026-12-26T14:05:00+07:00',
        items: coffeeAndSugarPalm,
        shippingCost: 48000,
    },
    {
        ...delivery,
        code: 'DF-261224-B4NW8T',
        status: 'dibayar',
        createdAt: '2026-12-24T09:12:00+07:00',
        items: coffeeAndSugarPalm,
        shippingCost: 48000,
    },
    {
        ...pickup,
        code: 'DF-261223-C9RHM2',
        status: 'disiapkan',
        createdAt: '2026-12-23T10:30:00+07:00',
        items: [{ name: 'Bibit Aren', quantity: 40, price: 8000 }],
    },
    {
        ...pickup,
        code: 'DF-261222-T6YKD4',
        status: 'siap_diambil',
        createdAt: '2026-12-22T08:45:00+07:00',
        items: coffeeAndSugarPalm,
    },
    {
        ...delivery,
        code: 'DF-261220-M2PD8A',
        status: 'dikirim',
        createdAt: '2026-12-20T16:20:00+07:00',
        items: [{ name: 'Bibit Mahoni', quantity: 100, price: 3000 }],
        trackingNumber: 'JNE0012345678901',
        shippingCost: 52000,
    },
    {
        ...pickup,
        code: 'DF-261202-QW9RTL',
        status: 'selesai',
        createdAt: '2026-12-02T11:00:00+07:00',
        items: [{ name: 'Bibit Sengon', quantity: 200, price: 2500 }],
    },
    {
        ...delivery,
        code: 'DF-261118-H3LVS5',
        status: 'dibatalkan',
        createdAt: '2026-11-18T13:25:00+07:00',
        refundedAt: '2026-11-19T09:00:00+07:00',
        items: coffeeAndSugarPalm,
        shippingCost: 48000,
    },
    {
        ...pickup,
        code: 'DF-261115-Z7GFA1',
        status: 'kedaluwarsa',
        createdAt: '2026-11-15T19:40:00+07:00',
        items: [{ name: 'Bibit Kopi Arabika', quantity: 50, price: 5000 }],
    },
];
