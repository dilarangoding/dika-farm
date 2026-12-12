import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Shared Radix Dialog parts for Modal and BottomSheet. One `Dialog` root owns
 * the open state (controlled `open`/`onOpenChange`, or uncontrolled), so the
 * same state can later drive either presentation. Radix provides the focus
 * trap, focus restoration, Escape, outside-click dismissal and scroll lock;
 * dismissal is configurable through the content's `onEscapeKeyDown` and
 * `onInteractOutside` (call `event.preventDefault()`). Provide a
 * `DialogTitle` and a `DialogDescription` (or `aria-describedby={undefined}`).
 */
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

/**
 * Backdrop. Scrim color is Estimated: Forest Deep at 70% fits the pixels of
 * the final designs exactly, but the design system does not specify it.
 */
export function DialogOverlay({
    className,
    ...props
}: ComponentProps<typeof DialogPrimitive.Overlay>) {
    return (
        <DialogPrimitive.Overlay
            className={cn('fixed inset-0 z-50 bg-forest-deep/70', className)}
            {...props}
        />
    );
}

export function DialogTitle({
    className,
    ...props
}: ComponentProps<typeof DialogPrimitive.Title>) {
    return (
        <DialogPrimitive.Title
            className={cn('text-h2 text-content', className)}
            {...props}
        />
    );
}

export function DialogDescription({
    className,
    ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
    return (
        <DialogPrimitive.Description
            className={cn('text-body text-content-muted', className)}
            {...props}
        />
    );
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn('flex flex-col gap-1', className)} {...props} />;
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div className={cn('flex justify-end gap-2.5', className)} {...props} />
    );
}

/** Icon-only close button (the design places an X at the top right of some overlays). */
export function DialogCloseButton({
    className,
    'aria-label': ariaLabel = 'Tutup',
    ...props
}: ComponentProps<typeof DialogPrimitive.Close>) {
    return (
        <DialogPrimitive.Close
            aria-label={ariaLabel}
            className={cn(
                'grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
                className,
            )}
            {...props}
        >
            <X aria-hidden="true" />
        </DialogPrimitive.Close>
    );
}
