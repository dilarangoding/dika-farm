import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ComponentProps } from 'react';
import { Dialog, DialogOverlay, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export const BottomSheet = Dialog;
export const BottomSheetTrigger = DialogTrigger;

export function BottomSheetContent({
    className,
    children,
    ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
    return (
        <DialogPrimitive.Portal>
            <DialogOverlay />
            <DialogPrimitive.Content
                className={cn(
                    'fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col gap-4 overflow-y-auto rounded-t-hero bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] outline-none',
                    className,
                )}
                {...props}
            >
                <span
                    aria-hidden="true"
                    className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line"
                />
                {children}
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
}
