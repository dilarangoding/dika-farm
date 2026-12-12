import { Breadcrumb } from '@/components/public/breadcrumb';
import { galleryFilters } from '@/components/public/gallery/gallery-content';
import type { GalleryFilter } from '@/components/public/gallery/gallery-content';
import { Chip } from '@/components/ui/chip';
import { home } from '@/routes';

/** Cream band: breadcrumb, h1, intro line and category chips (Galeri final, 81–277). */
export function GalleryIntro({
    filter,
    onFilterChange,
}: {
    filter: GalleryFilter;
    onFilterChange: (value: GalleryFilter) => void;
}) {
    return (
        <section aria-labelledby="gallery-title" className="bg-surface-alt">
            <div className="layout-container pt-6 pb-5">
                <Breadcrumb
                    items={[
                        { label: 'Beranda', href: home().url },
                        { label: 'Galeri & Testimoni' },
                    ]}
                />
                <h1
                    id="gallery-title"
                    className="mt-4 text-title-mobile text-forest lg:text-h1"
                >
                    Galeri &amp; Testimoni
                </h1>
                <p className="mt-2 text-body text-content-muted">
                    Dokumentasi kegiatan kebun dan kondisi bibit terbaru,
                    langsung dari Cilongok.
                </p>
                <div
                    role="group"
                    aria-label="Kategori galeri"
                    className="mt-2 flex flex-wrap gap-x-2"
                >
                    {galleryFilters.map((name) => (
                        <Chip
                            key={name}
                            selected={name === filter}
                            onClick={() => onFilterChange(name)}
                        >
                            {name}
                        </Chip>
                    ))}
                </div>
            </div>
        </section>
    );
}
