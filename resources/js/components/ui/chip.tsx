import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type ChipProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {
    /** Selection is owned by the consumer. */
    selected?: boolean;
};

/** Pill toggle button. Reports its state through `aria-pressed`. */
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
                'inline-flex h-9 items-center rounded-full border px-4 text-label whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50',
                selected
                    ? 'border-forest bg-primary text-white'
                    : 'border-line bg-surface text-content',
                className,
            )}
            {...props}
        />
    );
}
