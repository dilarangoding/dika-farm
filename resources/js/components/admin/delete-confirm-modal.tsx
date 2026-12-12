import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import {
    DialogClose,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Modal, ModalContent } from '@/components/ui/modal';

/**
 * Delete confirmation (the Konfirmasi Hapus modal, a bottom sheet below `lg`):
 * clay icon, title, consequence text and Batal / confirm button. Confirming
 * calls `onConfirm`; the caller sends the DELETE request. Mount it while a
 * deletion is pending.
 */
export function DeleteConfirmModal({
    title,
    description,
    confirmLabel,
    open,
    processing = false,
    onOpenChange,
    onConfirm,
}: {
    title: string;
    description: string;
    confirmLabel: string;
    open: boolean;
    processing?: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
}) {
    return (
        <Modal open={open} onOpenChange={onOpenChange}>
            <ModalContent
                sheetOnMobile
                aria-describedby="delete-confirm-description"
            >
                <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-full bg-error-soft text-error"
                >
                    <Trash2 className="size-5" />
                </span>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription id="delete-confirm-description">
                    {description}
                </DialogDescription>
                <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                    <DialogClose asChild>
                        <Button variant="outline">Batal</Button>
                    </DialogClose>
                    <button
                        type="button"
                        disabled={processing}
                        onClick={onConfirm}
                        className={buttonClassName(
                            'primary',
                            'bg-clay disabled:opacity-80',
                        )}
                    >
                        {confirmLabel}
                    </button>
                </DialogFooter>
            </ModalContent>
        </Modal>
    );
}
