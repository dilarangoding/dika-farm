import { Link } from '@inertiajs/react';
import { StatusBadge } from '@/components/shared/status-badge';
import type { StatusBadgeProps } from '@/components/shared/status-badge';
import { cn } from '@/lib/utils';

export type ProductCardProps = {

    href?: string;
    imageSrc: string;

    imageAlt: string;

    category: string;
    name: string;

    price: string;
    availability: StatusBadgeProps<'availability'>['status'];
    className?: string;
};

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
