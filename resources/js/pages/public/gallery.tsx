import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import type {
    PublicGalleryPhoto,
    TestimonialData,
} from '@/components/public/content-types';
import { filterGallery } from '@/components/public/gallery/gallery-content';
import type { GalleryFilter } from '@/components/public/gallery/gallery-content';
import { GalleryGrid } from '@/components/public/gallery/gallery-grid';
import { GalleryIntro } from '@/components/public/gallery/gallery-intro';
import { GalleryTestimonials } from '@/components/public/gallery/gallery-testimonials';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Galeri & Testimoni (route `gallery`, `/galeri`; navigation label "Galeri"),
 * desktop first, following Galeri & Testimoni · Desktop.png. Visible photos and
 * testimonials come from the `photos` and `testimonials` props; the category
 * chip is local state (not in the URL).
 */
export default function Gallery({
    photos,
    testimonials,
}: {
    photos: PublicGalleryPhoto[];
    testimonials: TestimonialData[];
}) {
    const [filter, setFilter] = useState<GalleryFilter>('Semua');

    return (
        <>
            <Head title="Galeri & Testimoni" />
            <GalleryIntro filter={filter} onFilterChange={setFilter} />
            <GalleryGrid photos={filterGallery(photos, filter)} />
            <GalleryTestimonials testimonials={testimonials} />
        </>
    );
}

Gallery.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
