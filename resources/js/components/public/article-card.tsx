import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ArticleCardProps = {

    href?: string;
    imageSrc: string;

    imageAlt: string;

    category: string;
    title: string;
    excerpt: string;

    actionLabel: string;
    className?: string;
};

export function ArticleCard({
    href,
    imageSrc,
    imageAlt,
    category,
    title,
    excerpt,
    actionLabel,
    className,
}: ArticleCardProps) {
    const classes = cn(
        'flex flex-col overflow-hidden rounded-card border border-line bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
        className,
    );
    const content = (
        <>
            <img
                src={imageSrc}
                alt={imageAlt}
                className="h-40 w-full object-cover"
            />
            <div className="flex flex-1 flex-col gap-2 p-4">
                <span className="text-overline text-leaf uppercase">
                    {category}
                </span>
                <span className="text-h3 text-content">{title}</span>
                <span className="text-body text-content-muted">{excerpt}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-1 text-label text-forest">
                    {actionLabel}
                    <ArrowRight aria-hidden="true" className="size-4" />
                </span>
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
