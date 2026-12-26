import { Callout } from '@/components/ui/callout';

/** Shown when a manual sale takes more than the recorded stock. It never blocks saving. */
export function StockWarning({
    name,
    stock,
    quantity,
}: {
    name: string;
    stock: number;
    /** Total of this product across all rows. */
    quantity: number;
}) {
    if (!(quantity > stock)) {
        return null;
    }

    return (
        <Callout tone="warning" showIcon role="status" className="mt-3">
            Stok {name.replace(/^Bibit /, '')}{' '}
            {stock > 0 ? 'tinggal' : 'sekarang'} {stock.toLocaleString('id-ID')}
            . Penjualan tetap bisa disimpan, stok akan jadi −
            {(quantity - stock).toLocaleString('id-ID')}.
        </Callout>
    );
}
