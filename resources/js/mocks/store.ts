/**
 * Design-reference samples for the online store slicing (plan Phase 2).
 * Not business data. Each export goes away when its backend lands.
 */
import type { Customer, ShippingArea } from '@/types/store';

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
