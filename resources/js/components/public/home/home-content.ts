import { catalog, order } from '@/routes';

export const homeDestinations: {
    catalog?: string;
    orderForm?: string;
} = { catalog: catalog().url, orderForm: order().url };

export const heroHighlights = [
    { icon: 'sprout', label: 'Disemai sendiri di kebun' },
    { icon: 'check', label: 'Harga jelas per polybag' },
    { icon: 'truck', label: 'Dikirim se-Pulau Jawa' },
] as const;

export const seedCategories = [
    {
        icon: 'sprout',
        tint: 'bg-surface-soft',
        name: 'Perkebunan',
        examples: 'Kopi Arabika, Aren',
    },
    {
        icon: 'apple',
        tint: 'bg-harvest-light',
        name: 'Buah',
        examples: 'Dukuh',
    },
    {
        icon: 'tree',
        tint: 'bg-surface-alt',
        name: 'Kayu',
        examples: 'Mahoni, Mangklid',
    },
    {
        icon: 'plus',
        tint: 'bg-sky-light',
        name: 'Lainnya',
        examples: 'Tanya stok via WA',
    },
] as const;

export const nurserySteps = [
    {
        title: 'Semai biji',
        description:
            'Benih unggul ditanam di media semai dengan kelembapan dan cahaya yang dijaga hingga muncul daun pertama.',
    },
    {
        title: 'Pindah tanam ke polybag',
        description:
            'Kecambah yang kuat dipindah ke polybag berisi tanah dan pupuk organik agar akarnya kokoh.',
    },
    {
        title: 'Rawat hingga siap tanam',
        description:
            'Disiram, disiangi, dan dipupuk rutin. Siap jual di umur sekitar 3–6 bulan, tergantung jenis bibit.',
    },
] as const;
