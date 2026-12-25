import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    AdjustStockDialog,
    StockHistoryDialog,
} from '@/components/admin/stock/stock-dialogs';
import { StockCards, StockTable } from '@/components/admin/stock/stock-list';
import { TokoMobileHeader } from '@/components/admin/toko-tabs';
import { Callout } from '@/components/ui/callout';
import { Input } from '@/components/ui/input';
import { AdminLayout } from '@/layouts/admin-layout';
import { sampleStock } from '@/mocks/admin-store';
import type { StockItem } from '@/types/store';

export default function Stock() {
    const [query, setQuery] = useState('');
    const [dialog, setDialog] = useState<{
        type: 'adjust' | 'history';
        item: StockItem;
    }>();
    const needle = query.trim().toLocaleLowerCase('id-ID');
    const items = sampleStock.filter((item) =>
        item.name.toLocaleLowerCase('id-ID').includes(needle),
    );
    const negative = sampleStock.filter((item) => item.stock < 0).length;
    const actions = {
        onAdjust: (item: StockItem) => setDialog({ type: 'adjust', item }),
        onHistory: (item: StockItem) => setDialog({ type: 'history', item }),
    };
    const close = () => setDialog(undefined);

    return (
        <>
            <Head title="Stok bibit" />
            <TokoMobileHeader active="stock" />
            <AdminPageHeader eyebrow="Toko online" title="Stok bibit" />
            {negative > 0 ? (
                <Callout tone="warning" showIcon className="mt-4 lg:mt-5">
                    {negative} bibit stoknya minus. Cek stok fisik lalu
                    sesuaikan.
                </Callout>
            ) : null}
            <div className="relative mt-4 lg:mt-5 lg:w-75">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-content"
                />
                <Input
                    type="search"
                    aria-label="Cari nama bibit"
                    placeholder="Cari nama bibit"
                    className="h-11 pl-12"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
            </div>
            {items.length === 0 ? (
                <p className="py-8 text-center text-body text-content-muted">
                    Tidak ada bibit yang cocok dengan pencarian ini.
                </p>
            ) : (
                <>
                    <div className="mt-4 lg:hidden">
                        <StockCards items={items} {...actions} />
                    </div>
                    <AdminCard
                        className="mt-5 max-lg:hidden"
                        aria-label="Daftar stok"
                    >
                        <StockTable items={items} {...actions} />
                    </AdminCard>
                </>
            )}
            {dialog?.type === 'adjust' ? (
                <AdjustStockDialog item={dialog.item} onClose={close} />
            ) : null}
            {dialog?.type === 'history' ? (
                <StockHistoryDialog item={dialog.item} onClose={close} />
            ) : null}
        </>
    );
}

Stock.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
