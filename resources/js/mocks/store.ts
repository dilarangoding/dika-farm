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
