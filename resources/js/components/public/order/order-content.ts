import { formatLongDate } from '@/lib/date';
import { formatRupiah } from '@/lib/currency';
import type { OrderProductOption, OrderQuantityRules } from '@/types/domain';

/** Receiving methods of the final ("Metode Penerimaan"). */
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

/** Static copy of the final. The "Rp500.000" example of the final is not copied: the estimate is computed from the sample price. */
export const orderCopy = {
    intro: 'Isi data di bawah, lalu pesan terbuka otomatis di WhatsApp DikaFarm. Tanpa daftar akun, data tidak disimpan di website.',
    nameHelper: 'Nama dipakai di pesan WhatsApp.',
    pickupNote:
        'Kendaraan pengangkut dibawa sendiri. Kabari kami dulu via WhatsApp sebelum datang.',
    deliveryNote:
        'Ongkos kirim dihitung dan disepakati lewat WhatsApp. Saat ini melayani pengiriman ke seluruh Pulau Jawa.',
    footnote: 'Pembayaran dan ongkos kirim disepakati langsung di WhatsApp.',
} as const;

/**
 * Recipient cards shown while no WhatsApp contact is configured: the group keeps
 * its place and composition, but the cards are disabled, never selected and
 * carry no number or link (neutral wording, not business data).
 */
export const unavailableRecipients = [
    { label: 'Kontak WhatsApp', description: 'Belum tersedia' },
    { label: 'Kontak WhatsApp', description: 'Belum tersedia' },
] as const;

export type OrderValues = {
    name: string;
    product: OrderProductOption;
    quantity: number;
    method: ReceivingMethod;
    pickupDate?: Date;
    address: string;
    notes: string;
};

/** Message templates from the business settings; null = the built-in wording. */
export type OrderMessageTemplates = {
    orderMessageTemplate: string | null;
    openingMessageTemplate: string | null;
};

/** Display estimate: quantity × unit price (informational, not a price rule). */
export function estimateTotal(
    product: OrderProductOption,
    quantity: number,
): string {
    return formatRupiah(product.price * quantity);
}

/** Inline error of the quantity field, or null when the quantity satisfies the rules. */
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

function methodLabel(method: ReceivingMethod): string {
    return method === 'pickup' ? 'Ambil di Lokasi' : 'Kirim ke Alamat';
}

/**
 * WhatsApp order message. With `orderMessageTemplate` the placeholders
 * [nama bibit], [jumlah], [satuan], [nama], [metode], [alamat] and [tanggal]
 * are replaced (empty name, address or date become "-"); the notes, when
 * filled, are appended as a "Catatan" line. Without a template the built-in
 * wording is used (only filled fields are included, nothing is required).
 */
export function buildOrderMessage(
    values: OrderValues,
    templates: OrderMessageTemplates,
): string {
    const name = values.name.trim();
    const notes = values.notes.trim();
    const dateText = values.pickupDate ? formatLongDate(values.pickupDate) : '';
    const address = values.address.trim();

    if (templates.orderMessageTemplate) {
        const replacements: Record<string, string> = {
            '[nama bibit]': values.product.name,
            '[jumlah]': String(values.quantity),
            '[satuan]': values.product.unit,
            '[nama]': name || '-',
            '[metode]': methodLabel(values.method),
            '[alamat]': values.method === 'delivery' && address ? address : '-',
            '[tanggal]':
                values.method === 'pickup' && dateText ? dateText : '-',
        };
        const filled = Object.entries(replacements).reduce(
            (text, [placeholder, value]) => text.split(placeholder).join(value),
            templates.orderMessageTemplate,
        );

        return notes ? `${filled}\nCatatan: ${notes}` : filled;
    }

    const lines = [
        'Halo DikaFarm, saya ingin memesan bibit.',
        name ? `Nama: ${name}` : null,
        `Bibit: ${values.product.name}`,
        `Jumlah: ${values.quantity} ${values.product.unit}`,
        `Perkiraan: ${estimateTotal(values.product, values.quantity)}`,
        values.method === 'pickup'
            ? `Metode: Ambil di Lokasi${dateText ? ` (rencana ambil: ${dateText})` : ''}`
            : `Metode: Kirim ke Alamat${address ? ` — ${address}` : ''}`,
        notes ? `Catatan: ${notes}` : null,
    ];

    return lines.filter((line): line is string => line !== null).join('\n');
}

/**
 * Availability inquiry for `masa_semai` / `habis` products: no quantity or
 * price. `openingMessageTemplate` ([nama bibit], [nama]) is used when set.
 */
export function buildInquiryMessage(
    product: OrderProductOption,
    name: string,
    templates: OrderMessageTemplates,
    notes: string,
): string {
    const buyer = name.trim();
    const trimmedNotes = notes.trim();
    const base = templates.openingMessageTemplate
        ? templates.openingMessageTemplate
              .split('[nama bibit]')
              .join(product.name)
              .split('[nama]')
              .join(buyer || '-')
        : `Halo DikaFarm, saya ingin menanyakan ketersediaan ${product.name}.${buyer ? `\nNama: ${buyer}` : ''}`;

    return trimmedNotes ? `${base}\nCatatan: ${trimmedNotes}` : base;
}
