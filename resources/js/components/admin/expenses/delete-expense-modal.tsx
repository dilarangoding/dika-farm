import { useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { destroy } from '@/actions/App/Http/Controllers/Admin/ExpenseController';
import { AdminField } from '@/components/admin/admin-field';
import type { ExpenseRow } from '@/components/admin/expenses/expense-types';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import {
    DialogClose,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Modal, ModalContent } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';

/**
 * "Hapus pengeluaran …?" confirmation (same dialog as the product deletion,
 * a bottom sheet below `lg`) with a required reason. Mount it only while open;
 * `onClose` closes it, `onDeleted` runs after a successful delete.
 */
export function DeleteExpenseModal({
    expense,
    onClose,
    onDeleted,
}: {
    expense: ExpenseRow;
    onClose: () => void;
    onDeleted: () => void;
}) {
    const form = useForm({ reason: '' });

    return (
        <Modal
            open
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <ModalContent
                sheetOnMobile
                aria-describedby="delete-expense-description"
            >
                <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-full bg-error-soft text-error"
                >
                    <Trash2 className="size-5" />
                </span>
                <DialogTitle>
                    Hapus pengeluaran {expense.description}?
                </DialogTitle>
                <DialogDescription id="delete-expense-description">
                    Pengeluaran ini tidak akan dihitung lagi di laporan. Catatan
                    penghapusan beserta alasannya tetap tersimpan.
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.delete(destroy.url(expense.id), {
                            preserveScroll: true,
                            onSuccess: () => {
                                onDeleted();
                                onClose();
                            },
                        });
                    }}
                >
                    <AdminField
                        id="delete-expense-reason"
                        label="Alasan penghapusan"
                        error={form.errors.reason}
                    >
                        <Textarea
                            id="delete-expense-reason"
                            rows={3}
                            value={form.data.reason}
                            onChange={(event) =>
                                form.setData('reason', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.reason)}
                        />
                    </AdminField>
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Batal
                            </Button>
                        </DialogClose>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className={buttonClassName(
                                'primary',
                                'bg-clay disabled:opacity-80',
                            )}
                        >
                            Hapus pengeluaran
                        </button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}
