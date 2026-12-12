import { formatLongDate } from '@/lib/date';
import { formatRupiah } from '@/lib/currency';
import { sampleProductUnit } from '@/components/public/sample-products';
import type { SampleProduct } from '@/components/public/sample-products';

/**
 * PROVISIONAL order-form configuration (Phase 5E). None of these values is a
 * confirmed business rule. The quantity numbers come from the sample in
 * Stepper · Jumlah Bibit.pdf and the 100-polybag example of the final; the
 * minimum order, increment, maximum and any minimum transaction value are
 * still open decisions (see docs/INTERACTIONS.md). Replace with owner-approved
 * values when they exist.
 */
export const orderQuantityRules = { initial: 100, min: 10, max: 200, step: 10 } as const;

/** Receiving methods of the final ("Metode Penerimaan"). */
export type ReceivingMethod = 'pickup' | 'delivery';

export const receivingMethods: readonly { value: ReceivingMethod; title: string; description: string }[] = [
    { value: 'pickup', title: 'Ambil di Lokasi', description: 'Kebun Cilongok' },
    { value: 'delivery', title: 'Kirim ke Alamat', description: 'Se-Pulau Jawa' },
];

/**
 * Illustrative pickup location copied from the final (NOT confirmed business
 * data). `mapsUrl` is intentionally missing: no Google Maps URL is confirmed,
 * so the "Buka di Google Maps" action renders disabled.
 */
export const pickupLocation: { name: string; address: string; mapsUrl?: string } = {
    name: 'Kebun DikaFarm',
    address: 'Desa Pernasidi RT 2 RW 4, Kec. Cilongok, Kab. Banyumas',
};

/** Static copy of the final. The "Rp500.000" example of the final is not copied: the estimate is computed from the sample price. */
export const orderCopy = {
    intro: 'Isi data di bawah, lalu pesan terbuka otomatis di WhatsApp DikaFarm. Tanpa daftar akun, data tidak disimpan di website.',
    nameHelper: 'Nama dipakai di pesan WhatsApp.',
    pickupNote: 'Kendaraan pengangkut dibawa sendiri. Kabari kami dulu via WhatsApp sebelum datang.',
    deliveryNote: 'Ongkos kirim dihitung dan disepakati lewat WhatsApp. Saat ini melayani pengiriman ke seluruh Pulau Jawa.',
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
    product: SampleProduct;
    quantity: number;
    method: ReceivingMethod;
    pickupDate?: Date;
    address: string;
    notes: string;
};

/** Display estimate: quantity × sample unit price (presentation only, not a price rule). */
export function estimateTotal(product: SampleProduct, quantity: number): string {
    return formatRupiah(product.unitPrice * quantity);
}

/**
 * PROVISIONAL WhatsApp message wording (no approved template exists). Only
 * filled fields are included; nothing is validated or required.
 */
export function buildOrderMessage(values: OrderValues): string {
    const lines = [
        'Halo DikaFarm, saya ingin memesan bibit.',
        values.name.trim() ? `Nama: ${values.name.trim()}` : null,
        `Bibit: ${values.product.name}`,
        `Jumlah: ${values.quantity} ${sampleProductUnit}`,
        `Perkiraan: ${estimateTotal(values.product, values.quantity)}`,
        values.method === 'pickup'
            ? `Metode: Ambil di Lokasi${values.pickupDate ? ` (rencana ambil: ${formatLongDate(values.pickupDate)})` : ''}`
            : `Metode: Kirim ke Alamat${values.address.trim() ? ` — ${values.address.trim()}` : ''}`,
        values.notes.trim() ? `Catatan: ${values.notes.trim()}` : null,
    ];

    return lines.filter((line): line is string => line !== null).join('\n');
}
