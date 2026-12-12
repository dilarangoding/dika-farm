/**
 * Static copy of Lokasi & Kontak · Desktop.png (Phase 5J) plus the neutral
 * wording shown while the public-site configuration has no confirmed value.
 * Business details themselves (numbers, address, hours, handles) are NOT here:
 * they come from the shared `site` prop (config/public-site.ts).
 */
export const contactCopy = {
    intro: 'Mampir ke kebun atau tanya dulu lewat WhatsApp. Kami siap membantu memilih bibit.',
    contactsTitle: 'Hubungi kami',
    fulfilmentTitle: 'Ambil atau kirim bibit',
} as const;

export const fulfilmentOptions = [
    {
        icon: 'pickup',
        title: 'Ambil di Lokasi',
        text: 'Buat janji dulu via WhatsApp sebelum datang. Kendaraan atau mobil pengangkut dibawa sendiri.',
    },
    {
        icon: 'delivery',
        title: 'Kirim ke Alamat',
        text: 'Melayani pengiriman ke seluruh Pulau Jawa. Ongkos kirim dan biaya tambahan dibicarakan via WhatsApp.',
    },
] as const;

/** Shown in place of missing configuration (not business data). */
export const unavailableText = {
    location: 'Lokasi kebun',
    address: 'Alamat belum tersedia',
    hours: 'Jam layanan belum tersedia',
    whatsAppTitle: 'WhatsApp',
    whatsAppDescription: 'Kontak belum tersedia',
    instagramTitle: 'Instagram',
    instagramDescription: 'Akun belum tersedia',
} as const;
