import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type ChipProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {
    /** Selection is owned by the consumer. */
    selected?: boolean;
};

/**
 * Pill toggle button. Reports its state through `aria-pressed`.
 * Visual height is 36px (34px padding box + 1px border); a `before`
 * pseudo-element extends the hit area 5px above and below the padding box,
 * giving a 44px target. Keep at least 8px of vertical clearance from other
 * interactive elements so targets do not overlap (horizontal gaps are unaffected).
 */
export function Chip({
    selected = false,
    type = 'button',
    className,
    ...props
}: ChipProps) {
    return (
        <button
            type={type}
            aria-pressed={selected}
            className={cn(
                'relative inline-flex h-9 items-center rounded-full before:absolute before:inset-x-0 before:-inset-y-1.25 border px-4 text-label whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50',
                selected
                    ? 'border-forest bg-primary text-white'
                    : 'border-line bg-surface font-medium text-content',
                className,
            )}
            {...props}
        />
    );
}
