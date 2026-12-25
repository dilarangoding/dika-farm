import { useState } from 'react';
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

/** The preview of the new stock works locally; saving waits for the backend. */
export function AdjustStockDialog({
    item,
    onClose,
}: {
    item: StockItem;
    onClose: () => void;
}) {
    const [direction, setDirection] = useState('add');
    const [quantity, setQuantity] = useState(Number.NaN);
    const delta = (quantity || 0) * (direction === 'add' ? 1 : -1);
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
                    Stok sekarang {item.stock.toLocaleString('id-ID')} polybag
                </DialogDescription>
                <SegmentedControl
                    aria-label="Jenis penyesuaian"
                    className="flex w-full [&>label]:flex-1"
                    options={directions}
                    value={direction}
                    onChange={setDirection}
                />
                <AdminField id="adjust-quantity" label="Jumlah">
                    <QuantityStepper
                        id="adjust-quantity"
                        variant="square"
                        min={1}
                        value={quantity}
                        onChange={setQuantity}
                    />
                </AdminField>
                <AdminField id="adjust-note" label="Catatan (opsional)">
                    <Input
                        id="adjust-note"
                        maxLength={255}
                        placeholder="Mis. semaian baru siap jual"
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
                    <Button disabled>Simpan</Button>
                </DialogFooter>
            </ModalContent>
        </Modal>
    );
}

export function StockHistoryDialog({
    item,
    onClose,
}: {
    item: StockItem;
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
                    Stok sekarang {item.stock.toLocaleString('id-ID')} polybag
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
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Tutup</Button>
                    </DialogClose>
                </DialogFooter>
            </ModalContent>
        </Modal>
    );
}
