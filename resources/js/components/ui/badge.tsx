import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'leaf' | 'harvest' | 'sky' | 'clay' | 'neutral';

const toneClasses: Record<BadgeTone, string> = {
    leaf: 'bg-light-leaf text-forest',
    harvest: 'bg-harvest-light text-harvest-ink',
    sky: 'bg-sky-light text-sky',
    clay: 'bg-clay-light text-clay',
    neutral: 'border border-line bg-cream text-muted',
};

export type BadgeProps = Omit<ComponentProps<'span'>, 'children'> & {
    tone?: BadgeTone;
    /** Visible text. A badge never relies on color alone. */
    children: string;
};

/**
 * Colored dot plus text label. Height follows the design sheet: 24px for the
 * filled tones (no border) and 26px for `neutral`, whose 1px Line border adds
 * 2px. Tones are purely visual; mapping domain values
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
                'inline-flex items-center gap-2 rounded-full px-3 py-1 text-badge',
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
