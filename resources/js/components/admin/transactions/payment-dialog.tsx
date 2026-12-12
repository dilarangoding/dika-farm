import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { store } from '@/actions/App/Http/Controllers/Admin/PaymentController';
import { AdminField } from '@/components/admin/admin-field';
import { MoneyInput } from '@/components/admin/sales/money-input';
import {
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/transactions/transaction-format';
import { Button } from '@/components/ui/button';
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
import { Modal, ModalContent } from '@/components/ui/modal';
import { formatRupiah } from '@/lib/currency';
import { formatMediumDate } from '@/lib/date';

type PaymentFormData = {
    submission_token: string;
    amount: number;
    paid_on: string;
    note: string;
};

/**
 * "Catat pembayaran" / "Tandai lunas" dialog (Admin · Tandai Lunas (modal).png;
 * a bottom sheet below `lg`). Mount it only while open: the idempotency token
 * is generated once per opening, so a double submit records one payment. The
 * amount starts at the outstanding balance; the server rejects overpayment and
 * its message appears under the amount.
 */
export function PaymentDialog({
    transactionId,
    buyer,
    outstanding,
    today,
    onClose,
}: {
    transactionId: number;
    buyer: string;
    outstanding: number;
    today: string;
    onClose: () => void;
}) {
    const [initial] = useState<PaymentFormData>(() => ({
        submission_token: crypto.randomUUID(),
        amount: outstanding,
        paid_on: today,
        note: '',
    }));
    const form = useForm<PaymentFormData>(initial);
    const { data, setData } = form;
    const errors: Record<string, string | undefined> = form.errors;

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
                aria-describedby="payment-dialog-description"
            >
                <DialogHeader className="flex-row items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <DialogTitle>Catat pembayaran</DialogTitle>
                        <DialogDescription id="payment-dialog-description">
                            {buyer}
                        </DialogDescription>
                    </div>
                    <DialogCloseButton aria-label="Tutup" />
                </DialogHeader>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        form.post(store.url(transactionId), {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                >
                    <dl className="flex flex-col gap-1.5 rounded-control bg-surface-alt p-4 text-body text-content-muted">
                        <div className="flex items-center justify-between">
                            <dt className="text-label text-content">
                                Sisa tagihan
                            </dt>
                            <dd className="text-h2 text-forest">
                                {formatRupiah(outstanding)}
                            </dd>
                        </div>
                    </dl>
                    <AdminField
                        id="payment-amount"
                        label="Nominal diterima"
                        helper="Isi sebagian untuk DP; isi sisa tagihan untuk pelunasan"
                        error={errors.amount}
                    >
                        <MoneyInput
                            id="payment-amount"
                            value={data.amount}
                            onValueChange={(value) => setData('amount', value)}
                            aria-invalid={Boolean(errors.amount)}
                        />
                    </AdminField>
                    <AdminField
                        id="payment-date"
                        label="Tanggal diterima"
                        helper="Hari uang diterima"
                        error={errors.paid_on}
                    >
                        <DatePicker
                            id="payment-date"
                            iconPosition="none"
                            value={parseIsoDate(data.paid_on)}
                            onChange={(date) =>
                                setData('paid_on', toIsoDate(date))
                            }
                            formatDate={formatMediumDate}
                            calendarProps={{
                                disabled: { after: parseIsoDate(today) },
                            }}
                        />
                    </AdminField>
                    <AdminField
                        id="payment-note"
                        label="Catatan (opsional)"
                        helper="Contoh: Transfer BRI, bukti ada di chat WA"
                        error={errors.note ?? errors.submission_token}
                    >
                        <Input
                            id="payment-note"
                            maxLength={255}
                            value={data.note}
                            onChange={(event) =>
                                setData('note', event.target.value)
                            }
                            aria-invalid={Boolean(errors.note)}
                        />
                    </AdminField>
                    <DialogFooter className="pt-2 max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Batal</Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            Simpan pembayaran
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}
