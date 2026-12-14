import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type ChipProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {

    selected?: boolean;

    size?: 'default' | 'compact';
};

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
