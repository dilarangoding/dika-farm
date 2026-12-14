import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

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
