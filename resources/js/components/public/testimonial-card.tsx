import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export type TestimonialCardProps = {
    quote: string;
    name: string;
    /** Supporting line, e.g. "Petani kopi · Purwokerto". */
    description?: string;
    /** Number of filled stars (1–5); no stars are shown when omitted. */
    rating?: number;
    /** Avatar text; defaults to the first letters of the first two words of `name`. */
    initials?: string;
    ratingLabel?: string;
    className?: string;
};

function getInitials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('');
}

/**
 * Customer quote card (Komponen Halaman Publik; Beranda, Galeri & Testimoni):
 * optional stars, quote, avatar with initials, name and supporting line. The
 * default background is Cream (as in the component sheet); pass
 * `className="bg-surface"` where the designs place it on a tinted section.
 * Content is entirely supplied by the consumer.
 */
export function TestimonialCard({
    quote,
    name,
    description,
    rating,
    initials,
    ratingLabel,
    className,
}: TestimonialCardProps) {
    const stars =
        rating === undefined ? 0 : Math.max(0, Math.min(5, Math.round(rating)));

    return (
        <figure
            className={cn(
                'flex flex-col gap-3 rounded-card bg-surface-alt p-5',
                className,
            )}
        >
            {stars > 0 ? (
                <div
                    role="img"
                    aria-label={ratingLabel ?? `Peringkat ${stars} dari 5`}
                    className="flex gap-0.5 text-harvest-ink"
                >
                    {Array.from({ length: stars }, (_, index) => (
                        <Star
                            key={index}
                            aria-hidden="true"
                            className="size-3.5 fill-current"
                        />
                    ))}
                </div>
            ) : null}
            <blockquote className="text-body text-content">
                “{quote}”
            </blockquote>
            <figcaption className="flex items-center gap-3">
                <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-soft text-label text-forest"
                >
                    {initials ?? getInitials(name)}
                </span>
                <span className="flex min-w-0 flex-col">
                    <span className="text-label text-content">{name}</span>
                    {description ? (
                        <span className="text-caption text-content-muted">
                            {description}
                        </span>
                    ) : null}
                </span>
            </figcaption>
        </figure>
    );
}
