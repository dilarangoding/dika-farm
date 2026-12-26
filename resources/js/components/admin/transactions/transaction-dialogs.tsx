import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { refund } from '@/actions/App/Http/Controllers/Admin/PaymentController';
import { cancel } from '@/actions/App/Http/Controllers/Admin/TransactionController';
import { AdminField } from '@/components/admin/admin-field';
import { MoneyInput } from '@/components/admin/sales/money-input';
import {
    formatIsoMedium,
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/transactions/transaction-format';
import type { PaymentRecord } from '@/components/admin/transactions/transaction-types';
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
import { RadioCard } from '@/components/ui/radio-card';
import { formatRupiah } from '@/lib/currency';
import { formatMediumDate } from '@/lib/date';

export function ReasonDialog({
    title,
    description,
    confirmLabel,
    url,
    onClose,
}: {
    title: string;
    description: string;
    confirmLabel: string;
    url: string;
    onClose: () => void;
}) {
    const form = useForm({ reason: '' });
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
                aria-describedby="reason-dialog-description"
            >
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription id="reason-dialog-description">
                    {description}
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        form.post(url, {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                >
                    <AdminField
                        id="reason-dialog-reason"
                        label="Alasan"
                        error={errors.reason}
                    >
                        <Input
                            id="reason-dialog-reason"
                            maxLength={255}
                            value={form.data.reason}
                            onChange={(event) =>
                                form.setData('reason', event.target.value)
                            }
                            aria-invalid={Boolean(errors.reason)}
                        />
                    </AdminField>
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Kembali</Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            {confirmLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}

export function RefundDialog({
    payment,
    today,
    onClose,
}: {
    payment: PaymentRecord;
    today: string;
    onClose: () => void;
}) {
    const refundable =
        payment.amount -
        payment.refunds
            .filter((item) => !item.voided)
            .reduce((sum, item) => sum + item.amount, 0);
    const form = useForm({
        amount: Math.max(0, refundable),
        refunded_on: today,
        reason: '',
    });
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
                aria-describedby="refund-dialog-description"
            >
                <DialogTitle>Kembalikan dana</DialogTitle>
                <DialogDescription id="refund-dialog-description">
                    Uang pembayaran {formatIsoMedium(payment.paidOn)} sebesar{' '}
                    {formatRupiah(payment.amount)} benar-benar dikembalikan ke
                    pembeli. Pembayaran asli tetap tercatat.
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        form.post(refund.url(payment.id), {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                >
                    <AdminField
                        id="refund-amount"
                        label="Nominal dikembalikan"
                        error={errors.amount}
                    >
                        <MoneyInput
                            id="refund-amount"
                            value={data.amount}
                            onValueChange={(value) => setData('amount', value)}
                            aria-invalid={Boolean(errors.amount)}
                        />
                    </AdminField>
                    <AdminField
                        id="refund-date"
                        label="Tanggal dikembalikan"
                        error={errors.refunded_on}
                    >
                        <DatePicker
                            id="refund-date"
                            iconPosition="none"
                            value={parseIsoDate(data.refunded_on)}
                            onChange={(date) =>
                                setData('refunded_on', toIsoDate(date))
                            }
                            formatDate={formatMediumDate}
                            calendarProps={{
                                disabled: { after: parseIsoDate(today) },
                            }}
                        />
                    </AdminField>
                    <AdminField
                        id="refund-reason"
                        label="Alasan"
                        error={errors.reason}
                    >
                        <Input
                            id="refund-reason"
                            maxLength={255}
                            value={data.reason}
                            onChange={(event) =>
                                setData('reason', event.target.value)
                            }
                            aria-invalid={Boolean(errors.reason)}
                        />
                    </AdminField>
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Batal</Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            Simpan pengembalian
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}

type ResolutionChoice = 'void' | 'refund';
type ResolutionState = {
    payment_id: number;
    action: ResolutionChoice;
    refunded_on: string;
    reason: string;
};
type CancelFormData = { reason: string; resolutions: ResolutionState[] };

export function CancelTransactionDialog({
    transactionId,
    activePayments,
    today,
    onClose,
}: {
    transactionId: number;
    activePayments: readonly PaymentRecord[];
    today: string;
    onClose: () => void;
}) {
    const [initial] = useState<CancelFormData>(() => ({
        reason: '',
        resolutions: activePayments.map((payment) => ({
            payment_id: payment.id,
            // Money from the gateway did arrive, so it can only be returned.
            action: payment.fromGateway ? 'refund' : 'void',
            refunded_on: today,
            reason: '',
        })),
    }));
    const form = useForm<CancelFormData>(initial);
    const { data, setData } = form;
    const errors: Record<string, string | undefined> = form.errors;

    const changeResolution = (
        index: number,
        patch: Partial<ResolutionState>,
    ) => {
        setData(
            'resolutions',
            data.resolutions.map((item, position) =>
                position === index ? { ...item, ...patch } : item,
            ),
        );
    };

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
                aria-describedby="cancel-dialog-description"
                className="max-w-160"
            >
                <DialogTitle>Batalkan transaksi</DialogTitle>
                <DialogDescription id="cancel-dialog-description">
                    Transaksi dibatalkan, bukan dihapus: riwayatnya tetap
                    tersimpan dan tidak dihitung di laporan.
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        form.transform((current) => ({
                            reason: current.reason,
                            resolutions: current.resolutions.map((item) => ({
                                payment_id: item.payment_id,
                                action: item.action,
                                reason: item.reason,
                                ...(item.action === 'refund'
                                    ? { refunded_on: item.refunded_on }
                                    : {}),
                            })),
                        }));
                        form.post(cancel.url(transactionId), {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                >
                    <AdminField
                        id="cancel-reason"
                        label="Alasan pembatalan"
                        error={errors.reason}
                    >
                        <Input
                            id="cancel-reason"
                            maxLength={255}
                            value={data.reason}
                            onChange={(event) =>
                                setData('reason', event.target.value)
                            }
                            aria-invalid={Boolean(errors.reason)}
                        />
                    </AdminField>
                    {activePayments.some((payment) => payment.fromGateway) ? (
                        <Callout tone="warning" showIcon>
                            Uang tidak dikembalikan otomatis. Transfer manual ke
                            pembeli, lalu catat di sini.
                        </Callout>
                    ) : null}
                    {activePayments.length > 0 ? (
                        <>
                            <Callout
                                showIcon
                                title="Bagaimana dengan pembayaran yang sudah masuk?"
                            >
                                Pilih satu per pembayaran. Batalkan catatan
                                (void) bila pembayaran itu salah dicatat atau
                                tidak pernah diterima. Pilih dikembalikan
                                (refund) bila uangnya benar-benar sudah
                                dikembalikan ke pembeli.
                            </Callout>
                            {errors.resolutions ? (
                                <p
                                    role="alert"
                                    className="text-caption text-error"
                                >
                                    {errors.resolutions}
                                </p>
                            ) : null}
                            <ul className="flex flex-col gap-3">
                                {data.resolutions.map((resolution, index) => {
                                    const payment = activePayments[index];
                                    const name = `cancel-resolution-${resolution.payment_id}`;
                                    const reasonError =
                                        errors[`resolutions.${index}.reason`];
                                    const dateError =
                                        errors[
                                            `resolutions.${index}.refunded_on`
                                        ];

                                    return (
                                        <li key={resolution.payment_id}>
                                            <fieldset className="flex flex-col gap-3 rounded-control border border-line p-3">
                                                <legend className="px-1 text-label text-content">
                                                    Pembayaran{' '}
                                                    {formatIsoMedium(
                                                        payment.paidOn,
                                                    )}{' '}
                                                    ·{' '}
                                                    {formatRupiah(
                                                        payment.amount,
                                                    )}
                                                </legend>
                                                <div className="grid gap-3 md:grid-cols-2">
                                                    <RadioCard
                                                        name={name}
                                                        value="void"
                                                        title="Batalkan catatan (void)"
                                                        description="Salah dicatat, uang tidak pernah diterima"
                                                        disabled={
                                                            payment.fromGateway
                                                        }
                                                        checked={
                                                            resolution.action ===
                                                            'void'
                                                        }
                                                        onChange={() =>
                                                            changeResolution(
                                                                index,
                                                                {
                                                                    action: 'void',
                                                                },
                                                            )
                                                        }
                                                    />
                                                    <RadioCard
                                                        name={name}
                                                        value="refund"
                                                        title="Dikembalikan ke pembeli (refund)"
                                                        description="Uang benar-benar sudah dikembalikan"
                                                        checked={
                                                            resolution.action ===
                                                            'refund'
                                                        }
                                                        onChange={() =>
                                                            changeResolution(
                                                                index,
                                                                {
                                                                    action: 'refund',
                                                                },
                                                            )
                                                        }
                                                    />
                                                </div>
                                                {resolution.action ===
                                                'refund' ? (
                                                    <AdminField
                                                        id={`${name}-date`}
                                                        label="Tanggal dikembalikan"
                                                        error={dateError}
                                                    >
                                                        <DatePicker
                                                            id={`${name}-date`}
                                                            iconPosition="none"
                                                            value={parseIsoDate(
                                                                resolution.refunded_on,
                                                            )}
                                                            onChange={(date) =>
                                                                changeResolution(
                                                                    index,
                                                                    {
                                                                        refunded_on:
                                                                            toIsoDate(
                                                                                date,
                                                                            ),
                                                                    },
                                                                )
                                                            }
                                                            formatDate={
                                                                formatMediumDate
                                                            }
                                                            calendarProps={{
                                                                disabled: {
                                                                    after: parseIsoDate(
                                                                        today,
                                                                    ),
                                                                },
                                                            }}
                                                        />
                                                    </AdminField>
                                                ) : null}
                                                <AdminField
                                                    id={`${name}-reason`}
                                                    label="Alasan"
                                                    error={reasonError}
                                                >
                                                    <Input
                                                        id={`${name}-reason`}
                                                        maxLength={255}
                                                        value={
                                                            resolution.reason
                                                        }
                                                        onChange={(event) =>
                                                            changeResolution(
                                                                index,
                                                                {
                                                                    reason: event
                                                                        .target
                                                                        .value,
                                                                },
                                                            )
                                                        }
                                                        aria-invalid={Boolean(
                                                            reasonError,
                                                        )}
                                                    />
                                                </AdminField>
                                            </fieldset>
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    ) : null}
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Kembali</Button>
                        </DialogClose>
                        <Button
                            type="submit"
                            className="bg-clay"
                            disabled={form.processing}
                        >
                            Batalkan transaksi
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}
