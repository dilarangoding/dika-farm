import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type ChipProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {
    /** Selection is owned by the consumer. */
    selected?: boolean;
    /** `compact` draws a 32px pill instead of 36px (DateRangePopover presets). */
    size?: 'default' | 'compact';
};

/**
 * Pill toggle button. Reports its state through `aria-pressed`.
 *
 * The button itself is the 44px touch target (real layout height, not an
 * extended pseudo-element), so targets can never overlap or sit invisibly on
 * top of neighbors. The visible pill inside is 36px high (32px when
 * `size="compact"`), vertically centered, and carries the border, fill and
 * focus ring. Consequence for layout: a chip row occupies 44px; in wrapping
 * groups use `gap-x-*` only (`gap-y-0` leaves 8px between 36px pills).
 */
export function Chip({
    selected = false,
    size = 'default',
    type = 'button',
    className,
    children,
    ...props
}: ChipProps) {
    return (
        <button
            type={type}
            aria-pressed={selected}
            className={cn(
                'group/chip inline-flex h-11 items-center bg-transparent p-0 outline-none disabled:cursor-not-allowed',
                className,
            )}
            {...props}
        >
            <span
                className={cn(
                    'inline-flex items-center rounded-full border px-4 text-label whitespace-nowrap group-focus-visible/chip:outline-2 group-focus-visible/chip:outline-offset-2 group-focus-visible/chip:outline-forest group-disabled/chip:opacity-50',
                    size === 'compact' ? 'h-8' : 'h-9',
                    selected
                        ? 'border-forest bg-primary text-white'
                        : 'border-line bg-surface font-medium text-content',
                )}
            >
                {children}
            </span>
        </button>
    );
}
