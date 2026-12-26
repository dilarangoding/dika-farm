import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { AdminField } from '@/components/admin/admin-field';
import { MoneyInput } from '@/components/admin/sales/money-input';
import {
    businessToday,
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/transactions/transaction-format';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { DatePicker } from '@/components/ui/date-picker';
import {
    DialogClose,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Modal, ModalContent } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { formatMediumDate } from '@/lib/date';
import { cancel, update } from '@/routes/admin/orders';
import type { Rupiah } from '@/types/domain';

export function ShipOrderDialog({
    code,
    onClose,
}: {
    code: string;
    onClose: () => void;
}) {
    const form = useForm({ status: 'dikirim', tracking_number: '' });
    const errors: Record<string, string | undefined> = form.errors;
    const error = errors.tracking_number ?? errors.status;

    return (
        <Modal
            open
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <ModalContent sheetOnMobile aria-describedby="ship-description">
                <DialogTitle>Kirim pesanan</DialogTitle>
                <DialogDescription id="ship-description">
                    {code}
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.patch(update({ orderCode: code }).url, {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                >
                    <AdminField
                        id="ship-tracking"
                        label="Nomor resi"
                        helper="Wajib sebelum status jadi Dikirim."
                        error={error}
                    >
                        <Input
                            id="ship-tracking"
                            maxLength={60}
                            value={form.data.tracking_number}
                            onChange={(event) =>
                                form.setData(
                                    'tracking_number',
                                    event.target.value,
                                )
                            }
                            aria-invalid={Boolean(error)}
                        />
                    </AdminField>
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Batal</Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            Simpan &amp; tandai dikirim
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}

export function CancelOrderDialog({
    code,
    refundAmount,
    onClose,
}: {
    code: string;
    /** Zero when nothing has been paid yet. */
    refundAmount: Rupiah;
    onClose: () => void;
}) {
    const [today] = useState(businessToday);
    const form = useForm({ reason: '', refunded_on: today });
    const errors: Record<string, string | undefined> = form.errors;
    const refunds = refundAmount > 0;
    // A rule of the cancellation itself, for example the order moved on meanwhile.
    const blocked = errors.resolutions;

    return (
        <Modal
            open
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <ModalContent sheetOnMobile aria-describedby="cancel-description">
                <DialogTitle>Batalkan pesanan?</DialogTitle>
                <DialogDescription id="cancel-description">
                    {code}
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.transform((data) => ({
                            reason: data.reason,
                            ...(refunds
                                ? { refunded_on: data.refunded_on }
                                : {}),
                        }));
                        form.post(cancel({ orderCode: code }).url, {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                >
                    {refunds ? (
                        <Callout tone="warning" showIcon>
                            Uang tidak dikembalikan otomatis. Transfer manual ke
                            pembeli, lalu catat di sini.
                        </Callout>
                    ) : null}
                    {blocked ? (
                        <p role="alert" className="text-caption text-error">
                            {blocked}
                        </p>
                    ) : null}
                    <AdminField
                        id="cancel-order-reason"
                        label="Alasan pembatalan"
                        error={errors.reason}
                    >
                        <Textarea
                            id="cancel-order-reason"
                            rows={2}
                            maxLength={255}
                            value={form.data.reason}
                            onChange={(event) =>
                                form.setData('reason', event.target.value)
                            }
                            aria-invalid={Boolean(errors.reason)}
                        />
                    </AdminField>
                    {refunds ? (
                        <>
                            <AdminField
                                id="cancel-order-date"
                                label="Tanggal pengembalian"
                                error={errors.refunded_on}
                            >
                                <DatePicker
                                    id="cancel-order-date"
                                    iconPosition="none"
                                    value={parseIsoDate(form.data.refunded_on)}
                                    onChange={(date) =>
                                        form.setData(
                                            'refunded_on',
                                            toIsoDate(date),
                                        )
                                    }
                                    formatDate={formatMediumDate}
                                    calendarProps={{
                                        disabled: {
                                            after: parseIsoDate(today),
                                        },
                                    }}
                                />
                            </AdminField>
                            <AdminField
                                id="cancel-order-amount"
                                label="Nominal dikembalikan"
                                helper="Seluruh pembayaran."
                            >
                                <MoneyInput
                                    id="cancel-order-amount"
                                    value={refundAmount}
                                    onValueChange={() => {}}
                                    readOnly
                                />
                            </AdminField>
                        </>
                    ) : null}
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Kembali</Button>
                        </DialogClose>
                        <Button
                            type="submit"
                            className="h-auto min-h-12 bg-clay whitespace-normal"
                            disabled={form.processing}
                        >
                            {refunds
                                ? 'Batalkan & catat pengembalian'
                                : 'Batalkan pesanan'}
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}
