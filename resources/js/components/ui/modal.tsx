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
 *
 * `sheetOnMobile` turns the same content into the BottomSheet presentation
 * below `lg` (full width, pinned to the bottom, rounded top corners, handle,
 * safe-area padding), through CSS only, so one dialog (one state, one set of
 * fields) serves both the desktop modal and the mobile sheet finals (Tandai
 * lunas, Konfirmasi hapus). Like BottomSheet, the handle is decorative.
 */
const sheetBelowLg =
    'max-lg:inset-x-0 max-lg:top-auto max-lg:bottom-0 max-lg:left-0 max-lg:max-h-[90dvh] max-lg:w-full max-lg:max-w-none max-lg:translate-none max-lg:rounded-t-hero max-lg:rounded-b-none max-lg:px-5 max-lg:pt-3 max-lg:pb-[max(1.25rem,env(safe-area-inset-bottom))] max-lg:shadow-none';

export function ModalContent({
    className,
    children,
    sheetOnMobile = false,
    ...props
}: ComponentProps<typeof DialogPrimitive.Content> & {
    sheetOnMobile?: boolean;
}) {
    return (
        <DialogPrimitive.Portal>
            <DialogOverlay />
            <DialogPrimitive.Content
                className={cn(
                    'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-120 -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-hero bg-surface p-6 shadow-floating outline-none',
                    sheetOnMobile && sheetBelowLg,
                    className,
                )}
                {...props}
            >
                {sheetOnMobile ? (
                    <span
                        aria-hidden="true"
                        className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line lg:hidden"
                    />
                ) : null}
                {children}
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
}
