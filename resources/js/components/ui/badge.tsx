import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'leaf' | 'harvest' | 'sky' | 'clay' | 'neutral';

const toneClasses: Record<BadgeTone, string> = {
    leaf: 'border-transparent bg-light-leaf text-forest',
    harvest: 'border-transparent bg-harvest-light text-harvest-ink',
    sky: 'border-transparent bg-sky-light text-sky',
    clay: 'border-transparent bg-clay-light text-clay',
    neutral: 'border-line bg-cream text-muted',
};

export type BadgeProps = Omit<ComponentProps<'span'>, 'children'> & {
    tone?: BadgeTone;
    /** Visible text. A badge never relies on color alone. */
    children: string;
};

/**
 * Colored dot plus text label. Tones are purely visual; mapping domain values
 * (availability, payment, order status) to tones belongs to a StatusBadge.
 */
export function Badge({
    tone = 'leaf',
    className,
    children,
    ...props
}: BadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-badge',
                toneClasses[tone],
                className,
            )}
            {...props}
        >
            <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-current"
            />
            {children}
        </span>
    );
}
