import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ComponentProps } from 'react';
import { Dialog, DialogOverlay, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

/** Centered dialog presentation. Root and trigger are the shared Dialog ones. */
export const Modal = Dialog;
export const ModalTrigger = DialogTrigger;

/**
 * Centered panel: 480px wide at most (Tandai Lunas / Konfirmasi Hapus), at
 * least 16px from the viewport edges, scrolls when taller than the viewport.
 * Width is overridable with `className` (e.g. `max-w-160`). Compose
 * DialogHeader/DialogTitle/DialogDescription/DialogFooter inside.
 */
export function ModalContent({
    className,
    children,
    ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
    return (
        <DialogPrimitive.Portal>
            <DialogOverlay />
            <DialogPrimitive.Content
                className={cn(
                    'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-120 -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-hero bg-surface p-6 shadow-floating outline-none',
                    className,
                )}
                {...props}
            >
                {children}
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
}
