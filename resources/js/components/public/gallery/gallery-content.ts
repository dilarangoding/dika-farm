/**
 * TEMPORARY PRESENTATION DATA for Galeri & Testimoni (Phase 5G). Captions and
 * the order come from the final; the final shows photos only on tiles 1 and 4,
 * which `hasPhoto` reproduces (the rest are empty tiles, as drawn). The final
 * does not say which category each tile belongs to: the `category` values are
 * a provisional assignment so the filter chips can work, NOT confirmed data.
 */
export const galleryFilters = ['Semua', 'Semai', 'Polybag', 'Kegiatan kebun'] as const;
export type GalleryFilter = (typeof galleryFilters)[number];

export type GalleryItem = {
    caption: string;
    category: Exclude<GalleryFilter, 'Semua'>;
    hasPhoto: boolean;
};

export const galleryItems: readonly GalleryItem[] = [
    { caption: 'Bibit kopi umur 6 bulan', category: 'Polybag', hasPhoto: true },
    { caption: 'Bedengan semai biji aren', category: 'Semai', hasPhoto: false },
    { caption: 'Pindah tanam ke polybag', category: 'Polybag', hasPhoto: false },
    { caption: 'Bibit mahoni siap kirim', category: 'Polybag', hasPhoto: true },
    { caption: 'Muat bibit ke kendaraan pembeli', category: 'Kegiatan kebun', hasPhoto: false },
    { caption: 'Penyiraman pagi di kebun', category: 'Kegiatan kebun', hasPhoto: false },
];

/** Provisional: exact category match; "Semua" shows everything. */
export function filterGallery(filter: GalleryFilter): GalleryItem[] {
    return galleryItems.filter((item) => filter === 'Semua' || item.category === filter);
}
