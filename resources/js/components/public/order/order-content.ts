import { formatRupiah } from '@/lib/currency';
import { formatLongDate } from '@/lib/date';
import type { OrderProductOption, OrderQuantityRules } from '@/types/domain';

export type ReceivingMethod = 'pickup' | 'delivery';

export const receivingMethods: readonly {
    value: ReceivingMethod;
    title: string;
    description: string;
}[] = [
    {
        value: 'pickup',
        title: 'Ambil di Lokasi',
        description: 'Kebun Cilongok',
    },
    {
        value: 'delivery',
        title: 'Kirim ke Alamat',
        description: 'Se-Pulau Jawa',
    },
];

export const orderCopy = {
    intro: 'Isi data di bawah, lalu pesan terbuka otomatis di WhatsApp DikaFarm. Tanpa daftar akun, data tidak disimpan di website.',
    nameHelper: 'Nama dipakai di pesan WhatsApp.',
    pickupNote:
        'Kendaraan pengangkut dibawa sendiri. Kabari kami dulu via WhatsApp sebelum datang.',
    deliveryNote:
        'Ongkos kirim dihitung dan disepakati lewat WhatsApp. Saat ini melayani pengiriman ke seluruh Pulau Jawa.',
    footnote: 'Pembayaran dan ongkos kirim disepakati langsung di WhatsApp.',
} as const;

export const unavailableRecipients = [
    { label: 'Kontak WhatsApp', description: 'Belum tersedia' },
    { label: 'Kontak WhatsApp', description: 'Belum tersedia' },
] as const;

export type OrderValues = {
    name: string;
    product: OrderProductOption;
    quantity: number | null;
    method: ReceivingMethod;
    pickupDate?: Date;
    address: string;
    notes: string;
};

export type OrderMessageTemplates = {
    orderMessageTemplate: string | null;
    openingMessageTemplate: string | null;
};

export function estimateTotal(
    product: OrderProductOption,
    quantity: number,
): string {
    return formatRupiah(product.price * quantity);
}

export function validateQuantity(
    quantity: number,
    rules: OrderQuantityRules,
): string | null {
    if (Number.isNaN(quantity)) {
        return 'Jumlah wajib diisi.';
    }

    if (!Number.isInteger(quantity)) {
        return 'Jumlah harus berupa bilangan bulat.';
    }

    if (quantity < rules.min) {
        return `Jumlah minimal ${rules.min.toLocaleString('id-ID')}.`;
    }

    if (rules.max !== null && quantity > rules.max) {
        return `Jumlah maksimal ${rules.max.toLocaleString('id-ID')}.`;
    }

    if (rules.step > 1 && (quantity - rules.min) % rules.step !== 0) {
        return `Jumlah harus kelipatan ${rules.step.toLocaleString('id-ID')} (mulai dari ${rules.min.toLocaleString('id-ID')}).`;
    }

    return null;
}

export function buildOrderMessage(
    values: OrderValues,
    templates: OrderMessageTemplates,
): string {
    const { product, quantity, method } = values;
    const name = values.name.trim();
    const receivingMethod =
        method === 'pickup' ? 'Ambil di Lokasi' : 'Kirim ke Alamat';
    const address = method === 'delivery' ? values.address.trim() : '';
    const pickupDate =
        method === 'pickup' && values.pickupDate
            ? formatLongDate(values.pickupDate)
            : '';
    const notes = values.notes.trim();
    const estimate = quantity === null ? '' : estimateTotal(product, quantity);
    const isInquiry = quantity === null;
    const template =
        (isInquiry
            ? templates.openingMessageTemplate
            : templates.orderMessageTemplate
        )?.trim() ||
        (isInquiry
            ? 'Halo DikaFarm, saya ingin menanyakan ketersediaan [nama bibit].'
            : 'Halo DikaFarm, saya ingin memesan bibit.');

    const replacements = new Map([
        ['[nama]', name],
        ['[nama bibit]', product.name],
        ['[jumlah]', quantity === null ? '' : String(quantity)],
        ['[satuan]', isInquiry ? '' : product.unit],
        ['[perkiraan]', estimate],
        ['[metode]', receivingMethod],
        ['[alamat]', address],
        ['[tanggal]', pickupDate],
        ['[catatan]', notes],
    ]);
    const opening = template.replace(/\[[^[\]\r\n]+\]/g, (placeholder) =>
        replacements.has(placeholder)
            ? replacements.get(placeholder) || '-'
            : placeholder,
    );

    const details = [
        name && !template.includes('[nama]') && `Nama: ${name}`,
        !template.includes('[nama bibit]') && `Bibit: ${product.name}`,
        quantity !== null &&
            (!template.includes('[jumlah]') ||
                !template.includes('[satuan]')) &&
            `Jumlah: ${quantity} ${product.unit}`,
        estimate &&
            !template.includes('[perkiraan]') &&
            `Perkiraan: ${estimate}`,
        !template.includes('[metode]') && `Metode: ${receivingMethod}`,
        address && !template.includes('[alamat]') && `Alamat: ${address}`,
        pickupDate &&
            !template.includes('[tanggal]') &&
            `Rencana ambil: ${pickupDate}`,
        notes && !template.includes('[catatan]') && `Catatan: ${notes}`,
    ];

    return [opening, ...details].filter(Boolean).join('\n');
}
