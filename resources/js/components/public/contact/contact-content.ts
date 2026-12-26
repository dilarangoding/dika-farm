

export const contactCopy = {
    intro: 'Mampir ke kebun atau tanya dulu lewat WhatsApp. Kami siap membantu memilih bibit.',
    contactsTitle: 'Hubungi kami',
    fulfilmentTitle: 'Ambil atau kirim bibit',
} as const;

export function fulfilmentOptions(onlineDelivery: boolean) {
    return [
        {
            icon: 'pickup',
            title: 'Ambil di Lokasi',
            text: 'Buat janji dulu via WhatsApp sebelum datang. Kendaraan atau mobil pengangkut dibawa sendiri.',
        },
        {
            icon: 'delivery',
            title: 'Kirim ke Alamat',
            text: onlineDelivery
                ? 'Melayani pengiriman ke seluruh Pulau Jawa. Ongkir pesanan di website dihitung saat checkout; pesanan lewat WhatsApp dibicarakan di sana.'
                : 'Melayani pengiriman ke seluruh Pulau Jawa. Ongkos kirim dan biaya tambahan dibicarakan via WhatsApp.',
        },
    ] as const;
}

export const unavailableText = {
    location: 'Lokasi kebun',
    address: 'Alamat belum tersedia',
    hours: 'Jam layanan belum tersedia',
    whatsAppTitle: 'WhatsApp',
    whatsAppDescription: 'Kontak belum tersedia',
    instagramTitle: 'Instagram',
    instagramDescription: 'Akun belum tersedia',
} as const;
