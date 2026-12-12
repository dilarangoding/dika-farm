import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { MoneyInput } from '@/components/admin/sales/money-input';
import { expenseCategories } from '@/components/admin/sample-expenses';
import type { ExpenseCategory } from '@/components/admin/sample-expenses';
import { sampleToday } from '@/components/admin/sample-transactions';
import { Button } from '@/components/ui/button';
import { BottomSheet, BottomSheetContent } from '@/components/ui/bottom-sheet';
import { Chip } from '@/components/ui/chip';
import { DatePicker } from '@/components/ui/date-picker';
import { DialogClose, DialogCloseButton, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatMediumDate } from '@/lib/date';

/**
 * Local draft of the "Catat pengeluaran" form. It lives in the page so the
 * desktop panel and the mobile sheet edit the same values (resizing never
 * resets them). Nothing is validated, saved or submitted.
 */
export function useExpenseDraft() {
    const [category, setCategory] = useState<ExpenseCategory>('Polybag');
    const [date, setDate] = useState<Date>(sampleToday);
    const [amount, setAmount] = useState(0);
    const [description, setDescription] = useState('');

    return { category, setCategory, date, setDate, amount, setAmount, description, setDescription };
}

export type ExpenseDraft = ReturnType<typeof useExpenseDraft>;

/** The four fields (category chips, date, amount, description). `idPrefix` keeps ids unique when the panel and the sheet are both mounted. */
function ExpenseFields({ draft, idPrefix }: { draft: ExpenseDraft; idPrefix: string }) {
    return (
        <>
            <fieldset className="mt-4">
                <legend className="text-label text-content">Kategori</legend>
                <div className="mt-1 flex flex-wrap gap-x-2">
                    {expenseCategories.map((name) => (
                        <Chip key={name} selected={name === draft.category} onClick={() => draft.setCategory(name)}>{name}</Chip>
                    ))}
                </div>
            </fieldset>
            <div className="mt-3">
                <p id={`${idPrefix}-date-label`} className="text-label text-content">Tanggal</p>
                <DatePicker aria-labelledby={`${idPrefix}-date-label`} iconPosition="none" className="mt-2" value={draft.date} onChange={draft.setDate} formatDate={formatMediumDate} />
                <p className="mt-2 text-caption text-content-muted">Hari ini</p>
            </div>
            <div className="mt-4">
                <label htmlFor={`${idPrefix}-amount`} className="text-label text-content">Nominal</label>
                <MoneyInput id={`${idPrefix}-amount`} className="mt-2" placeholder="Rp" value={draft.amount} onValueChange={draft.setAmount} />
                <p className="mt-2 text-caption text-content-muted">Contoh: 250000</p>
            </div>
            <div className="mt-4">
                <label htmlFor={`${idPrefix}-description`} className="text-label text-content">Keterangan singkat</label>
                <Input id={`${idPrefix}-description`} className="mt-2" placeholder="Contoh: polybag 15×20, 1.000 lembar" value={draft.description} onChange={(event) => draft.setDescription(event.target.value)} />
                <p className="mt-2 text-caption text-content-muted">Biar mudah dicari lagi</p>
            </div>
        </>
    );
}

/**
 * "Catat pengeluaran" panel (380 px, right column of the final; a permanent
 * panel, not a modal), desktop only: category chips, date, amount, short
 * description and "Simpan pengeluaran". **Nothing is saved**: the save button
 * is disabled (no persistence, no simulated success). No required fields,
 * categories beyond the drawn seven, payment methods or receipts.
 */
export function ExpenseFormCard({ draft }: { draft: ExpenseDraft }) {
    return (
        <AdminCard aria-labelledby="expense-form-title" className="hidden w-full shrink-0 lg:block lg:w-95">
            <form onSubmit={(event) => event.preventDefault()}>
                <h2 id="expense-form-title" className="text-h2 text-content">Catat pengeluaran</h2>
                <p className="mt-1 text-caption text-content-muted">Cukup empat isian, langsung masuk laporan.</p>
                <ExpenseFields draft={draft} idPrefix="expense" />
                <Button className="mt-4 w-full" disabled>Simpan pengeluaran</Button>
            </form>
        </AdminCard>
    );
}

/**
 * Mobile presentation of the same form: a bottom sheet opened by the
 * "Catat pengeluaran" button. The mobile final draws only the button, not the
 * form (PROVISIONAL: the sheet reuses the desktop panel's fields and the
 * Tandai lunas sheet pattern, with equal-width Batal / Simpan). Saving is
 * disabled.
 */
export function ExpenseFormSheet({ draft, open, onOpenChange }: { draft: ExpenseDraft; open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <BottomSheet open={open} onOpenChange={onOpenChange}>
            <BottomSheetContent aria-describedby="expense-sheet-description">
                <DialogHeader className="flex-row items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <DialogTitle>Catat pengeluaran</DialogTitle>
                        <DialogDescription id="expense-sheet-description">Cukup empat isian, langsung masuk laporan.</DialogDescription>
                    </div>
                    <DialogCloseButton />
                </DialogHeader>
                <form onSubmit={(event) => event.preventDefault()}>
                    <ExpenseFields draft={draft} idPrefix="expense-sheet" />
                    <DialogFooter className="mt-6 grid grid-cols-2">
                        <DialogClose asChild><Button variant="outline">Batal</Button></DialogClose>
                        <Button disabled className="disabled:opacity-80">Simpan</Button>
                    </DialogFooter>
                </form>
            </BottomSheetContent>
        </BottomSheet>
    );
}
