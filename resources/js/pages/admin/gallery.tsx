import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { KontenMobileHeader } from '@/components/admin/konten-tabs';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { GalleryPhotosCard, TestimonialsCard } from '@/components/admin/gallery/gallery-admin';
import { buttonClassName } from '@/components/ui/button-styles';
import { AdminLayout } from '@/layouts/admin-layout';
import { gallery as publicGallery } from '@/routes';

/**
 * Galeri & testimoni (route `admin.gallery`, `/admin/galeri`, local development
 * preview only), following Admin · Konten · Galeri & Testimoni.png. The final
 * draws no photo or testimonial form, so creation/upload actions are disabled.
 * Below `lg` (Admin Mobile · Galeri & Testimoni.png) the two cards stack under
 * the Konten header; the mobile final draws no "Lihat halaman" link, so the
 * public-page link exists on desktop only.
 */
export default function Gallery() {
    return (
        <>
            <Head title="Galeri & testimoni" />
            <KontenMobileHeader active="gallery" />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Galeri & testimoni"
                description="Foto kebun dan cerita pembeli yang tampil di halaman Galeri."
                actions={<Link href={publicGallery().url} className={buttonClassName('outline')}>Lihat halaman</Link>}
            />
            <div className="mt-4 flex flex-col gap-4 lg:mt-5 lg:flex-row lg:items-start">
                <GalleryPhotosCard />
                <TestimonialsCard />
            </div>
        </>
    );
}

Gallery.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
