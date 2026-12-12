import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** White bordered card (radius 16, Line border) used by every administrative page; padding 16 on mobile and 24 from `lg` by default, `className` overrides. */
export function AdminCard({ className, ...props }: ComponentProps<'section'>) {
    return (
        <section
            className={cn(
                'rounded-card border border-line bg-surface p-4 lg:p-6',
                className,
            )}
            {...props}
        />
    );
}
