import { GalleryCard } from '@/components/public/gallery-card';
import type { PublicGalleryPhoto } from '@/components/public/content-types';

/** Six-column grid of GalleryCards (190 px, 12 px gaps). Captions describe the tiles, so photos carry empty alt text. */
export function GalleryGrid({
    photos,
}: {
    photos: readonly PublicGalleryPhoto[];
}) {
    return (
        <section
            aria-label="Galeri foto"
            className="layout-container pt-6 pb-8"
        >
            {photos.length > 0 ? (
                <ul className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4 lg:grid-cols-6">
                    {photos.map((photo) => (
                        <li key={photo.id}>
                            <GalleryCard
                                imageSrc={photo.url ?? undefined}
                                imageAlt=""
                                caption={photo.caption}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-body text-content-muted">Belum ada foto.</p>
            )}
        </section>
    );
}
