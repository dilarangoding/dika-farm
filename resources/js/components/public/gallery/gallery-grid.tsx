import { GalleryCard } from '@/components/public/gallery-card';
import type { GalleryItem } from '@/components/public/gallery/gallery-content';
import { samplePhoto } from '@/components/public/sample-products';

/** Six-column grid of GalleryCards (190 px, 12 px gaps). Captions describe the tiles, so photos carry empty alt text. */
export function GalleryGrid({ items }: { items: readonly GalleryItem[] }) {
    return (
        <section aria-label="Galeri foto" className="layout-container pt-6 pb-8">
            <ul className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4 lg:grid-cols-6">
                {items.map((item) => (
                    <li key={item.caption}>
                        <GalleryCard imageSrc={item.hasPhoto ? samplePhoto : undefined} imageAlt="" caption={item.caption} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
