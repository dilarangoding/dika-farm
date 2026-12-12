import { cn } from '@/lib/utils';

export type GalleryCardProps = {
    /** Photo; without it a Light Leaf block keeps the tile's place. */
    imageSrc?: string;
    /** Describe the photo, or pass "" if the caption already says it. */
    imageAlt: string;
    caption: string;
    className?: string;
};

/**
 * Gallery tile (Galeri & Testimoni final): a 156 px-high image block with
 * 16 px radius (Light Leaf when there is no photo) and a 12 px muted caption
 * below. Static: the finals show no lightbox or hover behavior, so the tile is
 * not interactive. It fills its grid cell (190 px in the 6-column desktop grid).
 */
export function GalleryCard({
    imageSrc,
    imageAlt,
    caption,
    className,
}: GalleryCardProps) {
    return (
        <figure className={cn('flex flex-col gap-2', className)}>
            {imageSrc ? (
                <img
                    src={imageSrc}
                    alt={imageAlt}
                    className="h-39 w-full rounded-card object-cover"
                />
            ) : (
                <div
                    aria-hidden="true"
                    className="h-39 w-full rounded-card bg-surface-soft"
                />
            )}
            <figcaption className="text-caption text-content-muted">
                {caption}
            </figcaption>
        </figure>
    );
}
