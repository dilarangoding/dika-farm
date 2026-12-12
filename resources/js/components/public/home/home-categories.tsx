import { Link } from '@inertiajs/react';
import { Apple, ArrowRight, Plus, Sprout, TreePine } from 'lucide-react';
import type { ReactNode } from 'react';
import { SectionHeading } from '@/components/public/section-heading';
import { seedCategories } from '@/components/public/home/home-content';
import { cn } from '@/lib/utils';

const categoryIcons = {
    sprout: Sprout,
    apple: Apple,
    tree: TreePine,
    plus: Plus,
} as const;

/**
 * Category tile: tinted 89 px band with a white 48 px icon circle, then name,
 * examples and an arrow. A link only when `href` exists (the catalog is not
 * implemented yet); otherwise a plain block.
 */
function CategoryCard({
    href,
    tint,
    icon,
    name,
    examples,
}: {
    href?: string;
    tint: string;
    icon: keyof typeof categoryIcons;
    name: string;
    examples: string;
}) {
    const Icon = categoryIcons[icon];
    const classes =
        'flex flex-col overflow-hidden rounded-card border border-line bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest';
    const content: ReactNode = (
        <>
            <div className={cn('grid h-22 place-items-center', tint)}>
                <span className="grid size-12 place-items-center rounded-full bg-surface text-forest">
                    <Icon aria-hidden="true" className="size-6" />
                </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
                <span className="flex min-w-0 flex-col">
                    <span className="text-label text-content">{name}</span>
                    <span className="text-caption text-content-muted">
                        {examples}
                    </span>
                </span>
                <ArrowRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-forest"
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

export function HomeCategories({ catalogHref }: { catalogHref?: string }) {
    return (
        <section
            aria-labelledby="home-categories-title"
            className="layout-container pt-10"
        >
            <SectionHeading
                id="home-categories-title"
                number="01"
                overline="Kategori bibit"
                title="Cari sesuai kebutuhan kebun"
            />
            <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {seedCategories.map((category) => (
                    <li key={category.name}>
                        <CategoryCard href={catalogHref} {...category} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
