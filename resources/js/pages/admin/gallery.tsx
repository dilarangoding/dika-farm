import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { GalleryPhotosCard, TestimonialsCard } from '@/components/admin/gallery/gallery-admin';
import { buttonClassName } from '@/components/ui/button-styles';
import { AdminLayout } from '@/layouts/admin-layout';
import { gallery as publicGallery } from '@/routes';

/**
 * Galeri & testimoni (route `admin.gallery`, `/admin/galeri`, local development
 * preview only), following Admin · Konten · Galeri & Testimoni.png. The final
 * draws no photo or testimonial form, so creation/upload actions are disabled.
 */
export default function Gallery() {
    return (
        <>
            <Head title="Galeri & testimoni" />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Galeri & testimoni"
                description="Foto kebun dan cerita pembeli yang tampil di halaman Galeri."
                actions={<Link href={publicGallery().url} className={buttonClassName('outline')}>Lihat halaman</Link>}
            />
            <div className="mt-5 flex flex-col items-start gap-4 lg:flex-row">
                <GalleryPhotosCard />
                <TestimonialsCard />
            </div>
        </>
    );
}

Gallery.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
