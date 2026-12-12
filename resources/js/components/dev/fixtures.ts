/**
 * Development-only fixtures for the component playground. Everything here is
 * placeholder content: no real contact data, customers or photographs.
 */

/** Fictional, non-routable numbers (never real recipients). */
export const devPhoneA = '6200000000001';
export const devPhoneB = '6200000000002';

export function placeholderImage(
    width: number,
    height: number,
    label: string,
): string {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#E8EFE5"/><path d="M0 0L${width} ${height}M${width} 0L0 ${height}" stroke="#D8E0D7" stroke-width="2"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#57655C">${label} ${width}x${height}</text></svg>`;

    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const publicNavItems = [
    { label: 'Beranda', href: '/dev/components?fixture=beranda' },
    { label: 'Katalog Bibit', href: '/dev/components?fixture=katalog', active: true },
    { label: 'Profil & Alur', href: '/dev/components?fixture=profil' },
    { label: 'Galeri', href: '/dev/components?fixture=galeri' },
    { label: 'Artikel', href: '/dev/components?fixture=artikel' },
    { label: 'Lokasi & Kontak', href: '/dev/components?fixture=lokasi' },
];

export const placeholderText = {
    short: 'Contoh teks pendek',
    long: 'Contoh teks yang sangat panjang untuk memeriksa pembungkusan baris, pemotongan, dan tinggi kartu pada layar sempit tanpa memutus tata letak komponen',
    unbroken: 'KataTanpaSpasiYangSangatPanjangUntukMemeriksaLuapanKonten1234567890',
};
