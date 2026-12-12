import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    store,
    update,
} from '@/actions/App/Http/Controllers/Admin/ExpenseController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField } from '@/components/admin/admin-field';
import {
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/expenses/expense-types';
import type { ExpenseRow } from '@/components/admin/expenses/expense-types';
import { MoneyInput } from '@/components/admin/sales/money-input';
import { Button } from '@/components/ui/button';
import { BottomSheet, BottomSheetContent } from '@/components/ui/bottom-sheet';
import { Chip } from '@/components/ui/chip';
import { DatePicker } from '@/components/ui/date-picker';
import {
    DialogClose,
    DialogCloseButton,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatMediumDate } from '@/lib/date';

type ExpenseFormData = {
    expense_date: string;
    category: string;
    amount: number;
    description: string;
};

/**
 * Inertia form of "Catat pengeluaran". It lives in the page so the desktop
 * panel and the mobile sheet edit the same values (resizing never resets
 * them). `editing` switches it from creating (POST) to updating (PUT) a row.
 */
export function useExpenseForm({
    categories,
    today,
}: {
    categories: string[];
    today: string;
}) {
    const form = useForm<ExpenseFormData>({
        expense_date: today,
        category: categories[0] ?? '',
        amount: 0,
        description: '',
    });
    const [editing, setEditing] = useState<ExpenseRow | null>(null);

    const startEdit = (expense: ExpenseRow) => {
        form.clearErrors();
        form.setData({
            expense_date: expense.date,
            category: expense.category,
            amount: expense.amount,
            description: expense.description,
        });
        setEditing(expense);
    };

    const reset = () => {
        form.reset();
        form.clearErrors();
        setEditing(null);
    };

    const submit = (onDone?: () => void) => {
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onDone?.();
            },
        };

        if (editing) {
            form.put(update.url(editing.id), options);
        } else {
            form.post(store().url, options);
        }
    };

    return { form, editing, categories, today, startEdit, reset, submit };
}

export type ExpenseFormState = ReturnType<typeof useExpenseForm>;

/** The four fields (category chips, date, amount, description). `idPrefix` keeps ids unique when the panel and the sheet are both mounted. */
function ExpenseFields({
    state,
    idPrefix,
}: {
    state: ExpenseFormState;
    idPrefix: string;
}) {
    const { form, categories, today } = state;
    const { data, setData, errors } = form;

    return (
        <>
            <fieldset className="mt-4">
                <legend className="text-label text-content">Kategori</legend>
                <div className="mt-1 flex flex-wrap gap-x-2">
                    {categories.map((name) => (
                        <Chip
                            key={name}
                            selected={name === data.category}
                            onClick={() => setData('category', name)}
                        >
                            {name}
                        </Chip>
                    ))}
                </div>
                {errors.category ? (
                    <p role="alert" className="mt-2 text-caption text-error">
                        {errors.category}
                    </p>
                ) : null}
            </fieldset>
            <AdminField
                className="mt-3"
                label="Tanggal"
                error={errors.expense_date}
                helper={data.expense_date === today ? 'Hari ini' : undefined}
            >
                <DatePicker
                    aria-label="Tanggal"
                    iconPosition="none"
                    value={parseIsoDate(data.expense_date)}
                    onChange={(date) =>
                        setData('expense_date', toIsoDate(date))
                    }
                    formatDate={formatMediumDate}
                />
            </AdminField>
            <AdminField
                className="mt-4"
                id={`${idPrefix}-amount`}
                label="Nominal"
                helper="Contoh: 250000"
                error={errors.amount}
            >
                <MoneyInput
                    id={`${idPrefix}-amount`}
                    placeholder="Rp"
                    value={data.amount}
                    onValueChange={(value) => setData('amount', value)}
                    aria-invalid={Boolean(errors.amount)}
                />
            </AdminField>
            <AdminField
                className="mt-4"
                id={`${idPrefix}-description`}
                label="Keterangan singkat"
                helper="Biar mudah dicari lagi"
                error={errors.description}
            >
                <Input
                    id={`${idPrefix}-description`}
                    placeholder="Contoh: polybag 15×20, 1.000 lembar"
                    value={data.description}
                    onChange={(event) =>
                        setData('description', event.target.value)
                    }
                    aria-invalid={Boolean(errors.description)}
                />
            </AdminField>
        </>
    );
}

/**
 * "Catat pengeluaran" panel (380 px, right column; a permanent panel, not a
 * modal), desktop only: category chips, date, amount, short description and
 * "Simpan pengeluaran". In edit mode it becomes "Ubah pengeluaran" with
 * "Simpan perubahan" and "Batal".
 */
export function ExpenseFormCard({ state }: { state: ExpenseFormState }) {
    const { form, editing } = state;

    return (
        <AdminCard
            aria-labelledby="expense-form-title"
            className="hidden w-full shrink-0 lg:block lg:w-95"
        >
            <form
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    state.submit();
                }}
            >
                <h2 id="expense-form-title" className="text-h2 text-content">
                    {editing ? 'Ubah pengeluaran' : 'Catat pengeluaran'}
                </h2>
                <p className="mt-1 text-caption text-content-muted">
                    {editing
                        ? 'Perubahan langsung masuk laporan.'
                        : 'Cukup empat isian, langsung masuk laporan.'}
                </p>
                <ExpenseFields state={state} idPrefix="expense" />
                <div
                    className={editing ? 'mt-4 grid grid-cols-2 gap-3' : 'mt-4'}
                >
                    {editing ? (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={form.processing}
                            onClick={state.reset}
                        >
                            Batal
                        </Button>
                    ) : null}
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={form.processing}
                    >
                        {editing ? 'Simpan perubahan' : 'Simpan pengeluaran'}
                    </Button>
                </div>
            </form>
        </AdminCard>
    );
}

/**
 * Mobile presentation of the same form: a bottom sheet opened by the
 * "Catat pengeluaran" button or a row's edit icon (PROVISIONAL: reuses the
 * desktop panel's fields and the Tandai lunas sheet pattern, with equal-width
 * Batal / Simpan).
 */
export function ExpenseFormSheet({
    state,
    open,
    onOpenChange,
}: {
    state: ExpenseFormState;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { form, editing } = state;

    return (
        <BottomSheet open={open} onOpenChange={onOpenChange}>
            <BottomSheetContent aria-describedby="expense-sheet-description">
                <DialogHeader className="flex-row items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <DialogTitle>
                            {editing ? 'Ubah pengeluaran' : 'Catat pengeluaran'}
                        </DialogTitle>
                        <DialogDescription id="expense-sheet-description">
                            {editing
                                ? 'Perubahan langsung masuk laporan.'
                                : 'Cukup empat isian, langsung masuk laporan.'}
                        </DialogDescription>
                    </div>
                    <DialogCloseButton />
                </DialogHeader>
                <form
                    noValidate
                    onSubmit={(event) => {
                        event.preventDefault();
                        state.submit(() => onOpenChange(false));
                    }}
                >
                    <ExpenseFields state={state} idPrefix="expense-sheet" />
                    <DialogFooter className="mt-6 grid grid-cols-2">
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Batal
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </form>
            </BottomSheetContent>
        </BottomSheet>
    );
}
