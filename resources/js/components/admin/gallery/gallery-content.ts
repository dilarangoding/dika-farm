/**
 * TEMPORARY PRESENTATION DATA for the administrative gallery and testimonials
 * (Admin · Konten · Galeri & Testimoni.png). Captions, names, cities and quotes
 * are the final's samples (placeholder people, not real customers or
 * testimonials). They differ from the public gallery/testimonial samples
 * (`gallery-content.ts`, `sample-testimonials.ts`) because the admin and public
 * finals disagree; the datasets were not reconciled. The only image is the
 * supplied `hero.jpg`. Replace with page props in the backend phase.
 */
export const adminGalleryPhotos = [
    'Persemaian aren',
    'Bibit kopi siap kirim',
    'Penyiraman pagi',
    'Polybag mahoni',
    'Pengemasan pesanan',
    'Kebun induk dukuh',
] as const;

export type AdminTestimonial = { id: string; initials: string; name: string; city: string; quote: string; visible: boolean };

export const adminTestimonials: readonly AdminTestimonial[] = [
    { id: 'tes-1', initials: 'BR', name: 'Bu Rina', city: 'Purwokerto', quote: 'Bibit kopinya sehat dan akarnya padat. Dikirim rapi, tidak ada yang layu.', visible: true },
    { id: 'tes-2', initials: 'DT', name: 'Pak Darto', city: 'Ajibarang', quote: 'Pesan 300 bibit mahoni, datang sesuai jadwal. Pak Sutaryo juga kasih tips tanam.', visible: true },
    { id: 'tes-3', initials: 'KS', name: 'CV Kopi Serayu', city: 'Banyumas', quote: 'Kualitas konsisten untuk pesanan besar. Akan pesan lagi musim depan.', visible: false },
];
