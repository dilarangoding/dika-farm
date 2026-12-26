import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function StoreCard({
    title,
    className,
    children,
}: {
    title?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section
            className={cn(
                'flex flex-col gap-4 rounded-card border border-line bg-surface p-4 lg:p-6',
                className,
            )}
        >
            {title ? <h2 className="text-h3 text-content">{title}</h2> : null}
            {children}
        </section>
    );
}
