import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { adjust } from '@/actions/App/Http/Controllers/Admin/StockController';
import { AdminField } from '@/components/admin/admin-field';
import { Button } from '@/components/ui/button';
import {
    DialogClose,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Modal, ModalContent } from '@/components/ui/modal';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { formatInstantDate } from '@/lib/date';
import { cn } from '@/lib/utils';
import type { StockItem } from '@/types/store';

const directions = [
    { value: 'add', label: 'Tambah' },
    { value: 'subtract', label: 'Kurangi' },
];

export function AdjustStockDialog({
    item,
    onClose,
}: {
    item: StockItem;
    onClose: () => void;
}) {
    // One token per opened dialog, so a repeated request changes stock once.
    const [token] = useState(() => crypto.randomUUID());
    const form = useForm({
        submission_token: token,
        direction: 'add',
        quantity: Number.NaN,
        note: '',
    });
    const { data, setData, errors } = form;
    const delta = (data.quantity || 0) * (data.direction === 'add' ? 1 : -1);
    const next = item.stock + delta;

    return (
        <Modal
            open
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <ModalContent sheetOnMobile aria-describedby="adjust-description">
                <DialogTitle>Atur stok · {item.name}</DialogTitle>
                <DialogDescription id="adjust-description">
                    Stok sekarang {item.stock.toLocaleString('id-ID')}{' '}
                    {item.unit}
                </DialogDescription>
                <form
                    noValidate
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.transform((current) => ({
                            ...current,
                            quantity: Number.isFinite(current.quantity)
                                ? current.quantity
                                : null,
                        }));
                        form.post(adjust.url(item.id), {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                >
                    <SegmentedControl
                        aria-label="Jenis penyesuaian"
                        className="flex w-full [&>label]:flex-1"
                        options={directions}
                        value={data.direction}
                        onChange={(value) => setData('direction', value)}
                    />
                    <AdminField
                        id="adjust-quantity"
                        label="Jumlah"
                        error={errors.quantity}
                    >
                        <QuantityStepper
                            id="adjust-quantity"
                            variant="square"
                            min={1}
                            value={data.quantity}
                            onChange={(value) => setData('quantity', value)}
                            aria-invalid={Boolean(errors.quantity)}
                        />
                    </AdminField>
                    <AdminField
                        id="adjust-note"
                        label="Catatan (opsional)"
                        error={errors.note}
                    >
                        <Input
                            id="adjust-note"
                            maxLength={255}
                            placeholder="Mis. semaian baru siap jual"
                            value={data.note}
                            onChange={(event) =>
                                setData('note', event.target.value)
                            }
                            aria-invalid={Boolean(errors.note)}
                        />
                    </AdminField>
                    <p
                        aria-live="polite"
                        className={cn(
                            'text-label',
                            next < 0 ? 'text-error' : 'text-content',
                        )}
                    >
                        Stok menjadi {next.toLocaleString('id-ID')}
                    </p>
                    <DialogFooter className="max-lg:grid max-lg:grid-cols-2">
                        <DialogClose asChild>
                            <Button variant="outline">Batal</Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}

export function StockHistoryDialog({
    item,
    limit,
    onClose,
}: {
    item: StockItem;
    /** The server sends at most this many movements. */
    limit: number;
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
            <ModalContent sheetOnMobile aria-describedby="history-description">
                <DialogTitle>Riwayat stok · {item.name}</DialogTitle>
                <DialogDescription id="history-description">
                    Stok sekarang {item.stock.toLocaleString('id-ID')}{' '}
                    {item.unit}
                </DialogDescription>
                {item.movements.length === 0 ? (
                    <p className="text-body text-content-muted">
                        Belum ada riwayat stok.
                    </p>
                ) : (
                    <ul className="flex flex-col divide-y divide-line">
                        {item.movements.map((movement) => (
                            <li
                                key={movement.id}
                                className="flex justify-between gap-4 py-3"
                            >
                                <div className="min-w-0">
                                    <p className="text-body text-content">
                                        {movement.label}
                                    </p>
                                    <p className="text-caption text-content-muted">
                                        {[
                                            formatInstantDate(movement.at),
                                            movement.actor,
                                            movement.note,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                </div>
                                <div className="text-right whitespace-nowrap">
                                    <p className="text-label text-content">
                                        {movement.delta > 0 ? '+' : '−'}
                                        {Math.abs(
                                            movement.delta,
                                        ).toLocaleString('id-ID')}
                                    </p>
                                    <p className="text-caption text-content-muted">
                                        sisa{' '}
                                        {movement.balance.toLocaleString(
                                            'id-ID',
                                        )}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                {item.movements.length === limit ? (
                    <p className="text-caption text-content-muted">
                        Menampilkan {limit} perubahan terakhir.
                    </p>
                ) : null}
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Tutup</Button>
                    </DialogClose>
                </DialogFooter>
            </ModalContent>
        </Modal>
    );
}
