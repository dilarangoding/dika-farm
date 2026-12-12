import { router } from '@inertiajs/react';
import { Sprout } from 'lucide-react';
import { useState } from 'react';
import {
    edit,
    visibility,
} from '@/actions/App/Http/Controllers/Admin/CatalogController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminEditAction } from '@/components/admin/admin-edit-action';
import { AdminListToolbar } from '@/components/admin/admin-list-toolbar';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import {
    availabilityFilterOptions,
    availabilityLabels,
    catalogNote,
    catalogNoteMobile,
    filterCatalog,
} from '@/components/admin/catalog/catalog-content';
import { formatIsoShortDate as formatShortDate } from '@/components/admin/transactions/transaction-format';
import { Callout } from '@/components/ui/callout';
import { Select } from '@/components/ui/select';
import { StatusBadge } from '@/components/shared/status-badge';
import { Switch } from '@/components/ui/switch';
import { formatRupiah } from '@/lib/currency';
import type { CatalogListItem } from '@/types/domain';

/** "2 Des 2026" style date of an ISO instant (the server serialises in the application time zone). */
function formatUpdated(updatedAt: string): string {
    const date = updatedAt.slice(0, 10);

    return `${formatShortDate(date)} ${date.slice(0, 4)}`;
}

/**
 * Toolbar, product table and note of Katalog bibit. Search (name), category and
 * availability filter the server-provided products locally; the "Tampil di
 * beranda" switch persists through the visibility route (shown immediately,
 * reverted when the request fails). The pencil opens the edit page. The final
 * shows no pagination, so none exists. Below `lg` the table becomes product
 * cards (Admin Mobile · Katalog Bibit.png) over the same rows; the availability
 * filter is not drawn there.
 */
export function CatalogList({
    products,
    counts,
}: {
    products: readonly CatalogListItem[];
    counts: Record<string, number>;
}) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('Semua');
    const [status, setStatus] = useState('Semua');
    const [pendingFeatured, setPendingFeatured] = useState<
        Record<number, boolean>
    >({});

    const categories = [
        'Semua',
        ...Object.keys(counts).filter((name) => name !== 'Semua'),
    ];
    const rows = filterCatalog(products, query, category, status);
    const isFeatured = (item: CatalogListItem): boolean =>
        pendingFeatured[item.id] ?? item.isFeatured;

    const setFeatured = (item: CatalogListItem, value: boolean) => {
        setPendingFeatured((current) => ({ ...current, [item.id]: value }));
        router.patch(
            visibility.url(item.id),
            { is_featured: value },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () =>
                    setPendingFeatured((current) => {
                        const next = { ...current };

                        delete next[item.id];

                        return next;
                    }),
            },
        );
    };

    return (
        <>
            <AdminListToolbar
                searchLabel="Cari nama bibit"
                query={query}
                onQueryChange={setQuery}
                chipsLabel="Kategori"
                selected={category}
                onSelect={setCategory}
                chips={categories.map((name) => ({
                    value: name,
                    label: name,
                    count: counts[name] ?? 0,
                }))}
                trailing={
                    <Select
                        aria-label="Status ketersediaan"
                        className="h-11 w-auto"
                        options={availabilityFilterOptions}
                        value={status}
                        onValueChange={setStatus}
                    />
                }
            />
            <ul
                aria-label="Daftar bibit"
                className="mt-3 flex flex-col gap-3 lg:hidden"
            >
                {rows.map((item) => (
                    <li
                        key={item.id}
                        className="rounded-card border border-line bg-surface p-4"
                    >
                        <div className="flex items-start gap-3">
                            <span
                                aria-hidden="true"
                                className="grid size-14 shrink-0 place-items-center rounded-control bg-surface-soft text-content"
                            >
                                <Sprout className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-label text-content">
                                    {item.name}
                                </p>
                                <p className="text-body text-content-muted">
                                    <span className="text-label text-content">
                                        {formatRupiah(item.price)}
                                    </span>{' '}
                                    · {item.category}
                                </p>
                            </div>
                            <AdminEditAction
                                label={`Ubah ${item.name}`}
                                href={edit.url(item.id)}
                            />
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                            <StatusBadge
                                domain="availability"
                                status={availabilityLabels[item.availability]}
                            />
                            <label className="flex items-center gap-2 text-body text-content-muted">
                                <Switch
                                    aria-label={`Tampil di beranda: ${item.name}`}
                                    checked={isFeatured(item)}
                                    onChange={(event) =>
                                        setFeatured(item, event.target.checked)
                                    }
                                />
                                Beranda
                            </label>
                        </div>
                    </li>
                ))}
                {rows.length === 0 ? (
                    <li className="py-6 text-center text-body text-content-muted">
                        Tidak ada bibit yang cocok dengan pencarian atau filter
                        ini.
                    </li>
                ) : null}
            </ul>
            <AdminCard className="mt-5 max-lg:hidden" aria-label="Daftar bibit">
                {rows.length > 0 ? (
                    <AdminTable aria-label="Daftar bibit">
                        <thead>
                            <tr>
                                <AdminTh>Bibit</AdminTh>
                                <AdminTh>Harga dasar</AdminTh>
                                <AdminTh>Ketersediaan</AdminTh>
                                <AdminTh>Tampil di beranda</AdminTh>
                                <AdminTh>Diperbarui</AdminTh>
                                <AdminTh>
                                    <span className="sr-only">Aksi</span>
                                </AdminTh>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((item) => (
                                <tr key={item.id}>
                                    <AdminTd className="w-full">
                                        <div className="flex items-center gap-3">
                                            <span
                                                aria-hidden="true"
                                                className="grid size-11 shrink-0 place-items-center rounded-control bg-surface-soft text-content"
                                            >
                                                <Sprout className="size-5" />
                                            </span>
                                            <div>
                                                <p className="text-label text-content">
                                                    {item.name}
                                                </p>
                                                <p className="text-caption text-content-muted">
                                                    {item.category}
                                                </p>
                                            </div>
                                        </div>
                                    </AdminTd>
                                    <AdminTd className="whitespace-nowrap">
                                        <span className="text-label">
                                            {formatRupiah(item.price)}
                                        </span>
                                    </AdminTd>
                                    <AdminTd>
                                        <StatusBadge
                                            domain="availability"
                                            status={
                                                availabilityLabels[
                                                    item.availability
                                                ]
                                            }
                                        />
                                    </AdminTd>
                                    <AdminTd className="whitespace-nowrap">
                                        <label className="flex items-center gap-2 text-caption text-content-muted">
                                            <Switch
                                                aria-label={`Tampil di beranda: ${item.name}`}
                                                checked={isFeatured(item)}
                                                onChange={(event) =>
                                                    setFeatured(
                                                        item,
                                                        event.target.checked,
                                                    )
                                                }
                                            />
                                            {isFeatured(item)
                                                ? 'Tampil'
                                                : 'Tidak'}
                                        </label>
                                    </AdminTd>
                                    <AdminTd className="text-caption whitespace-nowrap text-content-muted">
                                        {formatUpdated(item.updatedAt)}
                                    </AdminTd>
                                    <AdminTd className="pr-0">
                                        <AdminEditAction
                                            label={`Ubah ${item.name}`}
                                            href={edit.url(item.id)}
                                        />
                                    </AdminTd>
                                </tr>
                            ))}
                        </tbody>
                    </AdminTable>
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">
                        Tidak ada bibit yang cocok dengan pencarian atau filter
                        ini.
                    </p>
                )}
            </AdminCard>
            <Callout className="mt-4 lg:mt-5">
                <span className="text-body">
                    <ResponsiveText
                        mobile={catalogNoteMobile}
                        desktop={catalogNote}
                    />
                </span>
            </Callout>
        </>
    );
}
