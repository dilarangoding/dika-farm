import { useState } from 'react';
import { AdminField } from '@/components/admin/admin-field';
import { MoneyInput } from '@/components/admin/sales/money-input';
import {
    businessToday,
    parseIsoDate,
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
import type { Rupiah } from '@/types/domain';

/** Fields work locally; saving stays disabled until the order backend exists. */
export function ShipOrderDialog({
    code,
    onClose,
}: {
    code: string;
    onClose: () => void;
}) {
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
                <AdminField
                    id="ship-tracking"
                    label="Nomor resi"
                    helper="Wajib sebelum status jadi Dikirim."
                >
                    <Input id="ship-tracking" maxLength={60} />
                </AdminField>
                <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                    <DialogClose asChild>
                        <Button variant="outline">Batal</Button>
                    </DialogClose>
                    <Button disabled>Simpan &amp; tandai dikirim</Button>
                </DialogFooter>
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
    /** `null` when nothing has been paid yet. */
    refundAmount: Rupiah | null;
    onClose: () => void;
}) {
    const [today] = useState(() => parseIsoDate(businessToday()));
    const [refundedOn, setRefundedOn] = useState(today);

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
                {refundAmount === null ? null : (
                    <Callout tone="warning" showIcon>
                        Uang tidak dikembalikan otomatis. Transfer manual ke
                        pembeli, lalu catat di sini.
                    </Callout>
                )}
                <AdminField id="cancel-order-reason" label="Alasan pembatalan">
                    <Textarea
                        id="cancel-order-reason"
                        rows={2}
                        maxLength={255}
                    />
                </AdminField>
                {refundAmount === null ? null : (
                    <>
                        <AdminField
                            id="cancel-order-date"
                            label="Tanggal pengembalian"
                        >
                            <DatePicker
                                id="cancel-order-date"
                                iconPosition="none"
                                value={refundedOn}
                                onChange={setRefundedOn}
                                formatDate={formatMediumDate}
                                calendarProps={{ disabled: { after: today } }}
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
                )}
                <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                    <DialogClose asChild>
                        <Button variant="outline">Kembali</Button>
                    </DialogClose>
                    <Button
                        className="h-auto min-h-12 bg-clay whitespace-normal"
                        disabled
                    >
                        {refundAmount === null
                            ? 'Batalkan pesanan'
                            : 'Batalkan & catat pengembalian'}
                    </Button>
                </DialogFooter>
            </ModalContent>
        </Modal>
    );
}
