import { cn } from '@/lib/utils';

export type GalleryCardProps = {

    imageSrc?: string;

    imageAlt: string;
    caption: string;
    className?: string;
};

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
