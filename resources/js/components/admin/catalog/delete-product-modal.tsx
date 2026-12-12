import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { Callout } from '@/components/ui/callout';
import {
    DialogClose,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Modal, ModalContent } from '@/components/ui/modal';

/**
 * "Hapus bibit …?" confirmation (Admin · Konfirmasi Hapus (modal).png; mobile:
 * Katalog · Konfirmasi Hapus (sheet).png, the same dialog as a bottom sheet
 * below `lg`): clay icon, title, consequence text, a Sky info callout
 * suggesting to hide instead, and Batal / Hapus bibit. Confirming calls
 * `onConfirm` (the caller archives the product). Its trigger is the red
 * "Hapus bibit ini dari katalog" link of the edit page.
 */
export function DeleteProductModal({
    name,
    open,
    processing = false,
    onOpenChange,
    onConfirm,
}: {
    name: string;
    open: boolean;
    processing?: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
}) {
    return (
        <Modal open={open} onOpenChange={onOpenChange}>
            <ModalContent
                sheetOnMobile
                aria-describedby="delete-product-description"
            >
                <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-full bg-error-soft text-error"
                >
                    <Trash2 className="size-5" />
                </span>
                <DialogTitle>Hapus bibit {name}?</DialogTitle>
                <DialogDescription id="delete-product-description">
                    Bibit ini akan hilang dari katalog website. Riwayat
                    penjualan yang memakai {name} tetap tersimpan di buku kas.
                </DialogDescription>
                <Callout title="Cuma ingin menyembunyikan sementara?">
                    Matikan "Tampil di katalog" di halaman Ubah bibit, datanya
                    tetap aman.
                </Callout>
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
                        Hapus bibit
                    </button>
                </DialogFooter>
            </ModalContent>
        </Modal>
    );
}
