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
    {
        label: 'Katalog Bibit',
        href: '/dev/components?fixture=katalog',
        active: true,
    },
    { label: 'Profil & Alur', href: '/dev/components?fixture=profil' },
    { label: 'Galeri', href: '/dev/components?fixture=galeri' },
    { label: 'Artikel', href: '/dev/components?fixture=artikel' },
    { label: 'Lokasi & Kontak', href: '/dev/components?fixture=lokasi' },
];

export const placeholderText = {
    short: 'Contoh teks pendek',
    long: 'Contoh teks yang sangat panjang untuk memeriksa pembungkusan baris, pemotongan, dan tinggi kartu pada layar sempit tanpa memutus tata letak komponen',
    unbroken:
        'KataTanpaSpasiYangSangatPanjangUntukMemeriksaLuapanKonten1234567890',
};

/**
 * PublicLayout preview fixtures (Phase 5A). Neutral placeholders: the paths do
 * not exist as routes (the preview blocks navigation), the contacts are the
 * fictional numbers above, and nothing here is production configuration.
 */
export const devLayoutNavigation = [
    { label: 'Beranda', href: '/dev/fixture/beranda' },
    { label: 'Katalog Bibit', href: '/dev/fixture/katalog' },
    { label: 'Profil & Alur', href: '/dev/fixture/profil' },
    {
        label: 'Galeri',
        footerLabel: 'Galeri & Testimoni',
        href: '/dev/fixture/galeri',
    },
    { label: 'Artikel', href: '/dev/fixture/artikel' },
    { label: 'Lokasi & Kontak', href: '/dev/fixture/lokasi' },
] as const;

/** Nested path: demonstrates that "Katalog Bibit" stays active below its path. */
export const devLayoutCurrentPath = '/dev/fixture/katalog/contoh-halaman-dalam';

export const devLayoutSite = {
    homeHref: '/dev/fixture/beranda',
    tagline: 'Tagline contoh (fixture)',
    description: 'Teks deskripsi contoh (fixture). Bukan konten bisnis.',
    copyright: '© 0000 Fixture · Tempat contoh',
    whatsAppMessage: 'Halo (fixture)',
    contacts: [
        {
            label: 'Kontak A (fixture)',
            phone: devPhoneA,
            description: '0000 0000 0001',
        },
        { label: 'Kontak B (fixture)', phone: devPhoneB },
    ],
    displayContacts: [],
    socialLinks: [
        { platform: 'instagram', href: '/dev/fixture/instagram' },
        { platform: 'whatsapp' },
    ],
    footerColumns: [
        {
            title: 'Kontak',
            lines: [
                'Baris kontak contoh 1',
                '0000 0000 0001',
                'Baris kontak contoh 2',
                '0000 0000 0002',
            ],
        },
        {
            title: 'Alamat kebun',
            lines: ['Alamat contoh, RT 0 RW 0, Kecamatan Contoh'],
        },
        { title: 'Jam layanan', lines: ['Hari contoh', '00.00–00.00'] },
    ],
} as const;

/**
 * Layout fixture with NO verified destination: display values only (as the
 * production configuration while contacts are unconfirmed). Header and inline
 * WhatsApp buttons, the footer social icons and the floating button are
 * visible but unavailable. Names and numbers are fake and never build links.
 */
export const devLayoutSiteUnavailable = {
    homeHref: '/dev/fixture/beranda',
    tagline: 'Tagline contoh (fixture)',
    description: 'Teks deskripsi contoh (fixture). Bukan konten bisnis.',
    copyright: '© 0000 Fixture · Tempat contoh',
    contacts: [],
    displayContacts: [
        {
            name: 'Kontak A (fixture)',
            phone: '0000 0000 0001',
            role: 'Peran contoh',
        },
    ],
    socialLinks: [{ platform: 'instagram' }, { platform: 'whatsapp' }],
    footerColumns: devLayoutSite.footerColumns,
} as const;
