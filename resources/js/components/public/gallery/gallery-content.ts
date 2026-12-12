import type { PublicGalleryPhoto } from '@/components/public/content-types';

/**
 * Filter chips of Galeri & Testimoni: "Semua" plus the fixed gallery categories
 * of the backend (`GalleryCategory`). Filtering is client-side by exact category.
 */
export const galleryFilters = [
    'Semua',
    'Semai',
    'Polybag',
    'Kegiatan kebun',
] as const;
export type GalleryFilter = (typeof galleryFilters)[number];

export function filterGallery(
    photos: readonly PublicGalleryPhoto[],
    filter: GalleryFilter,
): PublicGalleryPhoto[] {
    return photos.filter(
        (photo) => filter === 'Semua' || photo.category === filter,
    );
}
