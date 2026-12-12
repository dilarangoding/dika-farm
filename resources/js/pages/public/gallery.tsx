import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { filterGallery } from '@/components/public/gallery/gallery-content';
import type { GalleryFilter } from '@/components/public/gallery/gallery-content';
import { GalleryGrid } from '@/components/public/gallery/gallery-grid';
import { GalleryIntro } from '@/components/public/gallery/gallery-intro';
import { GalleryTestimonials } from '@/components/public/gallery/gallery-testimonials';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Galeri & Testimoni (route `gallery`, `/galeri`; navigation label "Galeri"),
 * desktop first, following Galeri & Testimoni · Desktop.png. The category chip
 * is local state (provisional, not in the URL); tiles and quotes are temporary
 * presentation data.
 */
export default function Gallery() {
    const [filter, setFilter] = useState<GalleryFilter>('Semua');

    return (
        <>
            <Head title="Galeri & Testimoni" />
            <GalleryIntro filter={filter} onFilterChange={setFilter} />
            <GalleryGrid items={filterGallery(filter)} />
            <GalleryTestimonials />
        </>
    );
}

Gallery.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
