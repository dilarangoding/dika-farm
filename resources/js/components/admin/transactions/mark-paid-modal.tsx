import { useState } from 'react';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { formatIsoLongDate, formatRupiah, outstandingAmount, sampleToday } from '@/components/admin/sample-transactions';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { DialogClose, DialogCloseButton, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Modal, ModalContent } from '@/components/ui/modal';
import { formatMediumDate } from '@/lib/date';

/**
 * "Tandai lunas" overlay (Admin · Tandai Lunas (modal).png; mobile: Admin
 * Mobile · Tandai Lunas (sheet).png, the same dialog presented as a bottom
 * sheet below `lg`, with equal-width Batal / Simpan lunas): 480 px panel with
 * the amounts of the transaction, a settlement date, an optional note and
 * Batal / Simpan sebagai lunas. **Nothing is saved**: no request is made and
 * success is not simulated, so the save button is disabled until the backend
 * phase defines settlement. Amount arithmetic is provisional display math.
 */
export function MarkPaidModal({
    transaction,
    onClose,
}: {
    transaction?: SampleTransaction;
    onClose: () => void;
}) {
    const [date, setDate] = useState<Date>(sampleToday);
    const [note, setNote] = useState('');

    return (
        <Modal open={transaction !== undefined} onOpenChange={(open) => (open ? undefined : onClose())}>
            {transaction ? (
                <ModalContent sheetOnMobile aria-describedby="mark-paid-description">
                    <DialogHeader className="flex-row items-start justify-between gap-4">
                        <div className="flex flex-col gap-1">
                            <DialogTitle>Tandai lunas</DialogTitle>
                            <DialogDescription id="mark-paid-description">
                                {transaction.buyer} · transaksi {formatIsoLongDate(transaction.date)}
                            </DialogDescription>
                        </div>
                        <DialogCloseButton aria-label="Tutup" />
                    </DialogHeader>
                    <dl className="flex flex-col gap-1.5 rounded-control bg-surface-alt p-4 text-body text-content-muted">
                        <div className="flex justify-between"><dt>Total transaksi</dt><dd>{formatRupiah(transaction.total)}</dd></div>
                        <div className="flex justify-between border-b border-line pb-2"><dt>Sudah dibayar (DP)</dt><dd>{formatRupiah(transaction.paid ?? 0)}</dd></div>
                        <div className="flex items-center justify-between pt-1">
                            <dt className="text-label text-content">Pelunasan diterima</dt>
                            <dd className="text-h2 text-forest">{formatRupiah(outstandingAmount(transaction))}</dd>
                        </div>
                    </dl>
                    <div>
                        <p id="settlement-date-label" className="text-label text-content">Tanggal pelunasan</p>
                        <DatePicker
                            aria-labelledby="settlement-date-label"
                            iconPosition="none"
                            className="mt-2"
                            value={date}
                            onChange={setDate}
                            formatDate={formatMediumDate}
                        />
                        <p className="mt-2 text-caption text-content-muted">Hari uang diterima</p>
                    </div>
                    <div>
                        <label htmlFor="settlement-note" className="text-label text-content">Catatan pelunasan (opsional)</label>
                        <Input id="settlement-note" className="mt-2" placeholder="Contoh: Transfer BRI, bukti ada di chat WA" value={note} onChange={(event) => setNote(event.target.value)} />
                        <p className="mt-2 text-caption text-content-muted">Status pesanan tidak ikut berubah</p>
                    </div>
                    <DialogFooter className="pt-2 max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild><Button variant="outline">Batal</Button></DialogClose>
                        <Button disabled className="disabled:opacity-80"><ResponsiveText mobile="Simpan lunas" desktop="Simpan sebagai lunas" /></Button>
                    </DialogFooter>
                </ModalContent>
            ) : null}
        </Modal>
    );
}
