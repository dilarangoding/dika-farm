/**
 * TEMPORARY FORM FIXTURE for Pengaturan kontak (Admin · Konten · Pengaturan
 * Kontak.png): the final's sample values, used only as initial local form state
 * so the composition can be compared. They are NOT production values, they never
 * reach `publicSite` (nothing is saved), and they disagree with the public
 * finals' sample footer/contact data (address "Desa Cilongok…", hours "Senin–
 * Sabtu, 07.00–16.00" here versus "Desa Pernasidi…", "Senin–Minggu, 07.00–17.00
 * WIB" there; unresolved). The shape mirrors `PublicSiteContent` (contacts with
 * label/phone/description, address, hours, directions URL, social handles) plus
 * the per-contact visibility switch and the opening message template.
 */
export const contactSettingsSample = {
    contacts: [
        { id: 'wa-1', name: 'Pak Sutaryo', phone: '0813 2735 7697', description: 'Pemilik · urusan pesanan dan harga', visible: true },
        { id: 'wa-2', name: 'Wisnu Handika', phone: '0882 1502 1518', description: 'Pengelola · pengiriman dan admin', visible: true },
    ],
    openingMessage: 'Halo DikaFarm, saya mau tanya bibit [nama bibit].',
    address: 'Desa Cilongok, Kec. Cilongok, Banyumas',
    hours: 'Senin–Sabtu, 07.00–16.00',
    mapsUrl: 'maps.app.goo.gl/dikafarm',
    instagram: '@dikafarm.bibit',
    tiktok: '',
};
