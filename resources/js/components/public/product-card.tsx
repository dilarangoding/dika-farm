import { Link } from '@inertiajs/react';
import { StatusBadge } from '@/components/shared/status-badge';
import type { StatusBadgeProps } from '@/components/shared/status-badge';
import { cn } from '@/lib/utils';

export type ProductCardProps = {
    /** Destination of the whole card (e.g. the product detail). Without it the card renders as a plain, non-interactive block (destination not available yet). */
    href?: string;
    imageSrc: string;
    /** Describe the photo, or pass "" if it is purely decorative. */
    imageAlt: string;
    /** Overline, e.g. the product category. */
    category: string;
    name: string;
    /** Already formatted for display, e.g. "Rp5.000 / polybag". */
    price: string;
    availability: StatusBadgeProps<'availability'>['status'];
    className?: string;
};

/**
 * Catalog product card (Sistem Visual §04 "Kartu produk", Katalog, Beranda):
 * a single link around a 140px-high cover image and a 12px-padded body with
 * category overline, name, price and availability badge. The same component
 * serves the 2-column mobile grid and the wider desktop columns (the card
 * fills its grid cell; image height stays 140). Presentation only: no price
 * or stock logic, no nested interactive elements.
 */
export function ProductCard({
    href,
    imageSrc,
    imageAlt,
    category,
    name,
    price,
    availability,
    className,
}: ProductCardProps) {
    const classes = cn(
        'flex flex-col overflow-hidden rounded-card border border-line bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
        className,
    );
    const content = (
        <>
            <img
                src={imageSrc}
                alt={imageAlt}
                className="h-35 w-full object-cover"
            />
            <div className="flex flex-col gap-1 p-3">
                <span className="text-overline text-leaf uppercase">
                    {category}
                </span>
                <span className="text-label text-content">{name}</span>
                <span className="text-label text-forest">{price}</span>
                <StatusBadge
                    domain="availability"
                    status={availability}
                    className="mt-1 self-start"
                />
            </div>
        </>
    );

    return href ? (
        <Link href={href} className={classes}>
            {content}
        </Link>
    ) : (
        <div className={classes}>{content}</div>
    );
}
