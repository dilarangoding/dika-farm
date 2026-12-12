import * as PopoverPrimitive from '@radix-ui/react-popover';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Non-modal floating panel on Radix Popover. Controlled (`open` +
 * `onOpenChange`) or uncontrolled. Escape and outside click close it; focus
 * moves into the content on open and returns to the trigger on close; the
 * panel flips/shifts at viewport edges. Content is entirely up to the consumer.
 */
export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverClose = PopoverPrimitive.Close;

export function PopoverContent({
    className,
    align = 'start',
    sideOffset = 6,
    collisionPadding = 16,
    ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
                align={align}
                sideOffset={sideOffset}
                collisionPadding={collisionPadding}
                className={cn(
                    'z-50 max-w-(--radix-popover-content-available-width) rounded-control border border-line bg-surface shadow-card outline-none',
                    className,
                )}
                {...props}
            />
        </PopoverPrimitive.Portal>
    );
}
