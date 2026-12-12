import { Sprout } from 'lucide-react';
import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminEditAction } from '@/components/admin/admin-edit-action';
import { AdminListToolbar } from '@/components/admin/admin-list-toolbar';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { catalogMeta, catalogNote, catalogProducts, filterCatalog } from '@/components/admin/catalog/catalog-content';
import { formatShortDate } from '@/components/admin/sample-transactions';
import { Callout } from '@/components/ui/callout';
import { Select } from '@/components/ui/select';
import { StatusBadge } from '@/components/shared/status-badge';
import { Switch } from '@/components/ui/switch';
import { sampleProductUnit } from '@/components/public/sample-products';
import { formatRupiah } from '@/lib/currency';

const statusOptions = ['Semua status', 'Tersedia', 'Terbatas', 'Masa Semai', 'Habis'].map((label) => ({ value: label === 'Semua status' ? 'Semua' : label, label }));

/**
 * Toolbar, product table and note of Katalog bibit. Search (name), category and
 * availability filter the shared sample products locally; the visibility
 * switches change local state only. The pencil opens the edit page through
 * `editHref`. The final shows no pagination, so none exists.
 */
export function CatalogList({ editHref }: { editHref: (slug: string) => string }) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('Semua');
    const [status, setStatus] = useState('Semua');
    const [visible, setVisible] = useState<Record<string, boolean>>(() => Object.fromEntries(Object.entries(catalogMeta).map(([slug, meta]) => [slug, meta.visible])));

    const categories = ['Semua', ...Array.from(new Set(catalogProducts.map((item) => item.category)))];
    const rows = filterCatalog(catalogProducts, query, category, status);

    return (
        <>
            <AdminListToolbar
                searchLabel="Cari nama bibit"
                query={query}
                onQueryChange={setQuery}
                chipsLabel="Kategori"
                selected={category}
                onSelect={setCategory}
                chips={categories.map((name) => ({ value: name, label: name, count: filterCatalog(catalogProducts, '', name, 'Semua').length }))}
                trailing={<Select aria-label="Status ketersediaan" className="h-11 w-auto" options={statusOptions} value={status} onValueChange={setStatus} />}
            />
            <AdminCard className="mt-5" aria-label="Daftar bibit">
                {rows.length > 0 ? (
                    <AdminTable aria-label="Daftar bibit">
                        <thead>
                            <tr>
                                <AdminTh>Bibit</AdminTh>
                                <AdminTh>Harga dasar</AdminTh>
                                <AdminTh>Ketersediaan</AdminTh>
                                <AdminTh>Tampil di beranda</AdminTh>
                                <AdminTh>Diperbarui</AdminTh>
                                <AdminTh><span className="sr-only">Aksi</span></AdminTh>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((item) => (
                                <tr key={item.slug}>
                                    <AdminTd className="w-full">
                                        <div className="flex items-center gap-3">
                                            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-control bg-surface-soft text-content"><Sprout className="size-5" /></span>
                                            <div>
                                                <p className="text-label text-content">{item.name.replace(/^Bibit /, '')}</p>
                                                <p className="text-caption text-content-muted">{item.category}</p>
                                            </div>
                                        </div>
                                    </AdminTd>
                                    <AdminTd className="whitespace-nowrap"><span className="text-label">{formatRupiah(item.unitPrice)}</span> <span className="text-caption text-content-muted">/ {sampleProductUnit}</span></AdminTd>
                                    <AdminTd><StatusBadge domain="availability" status={item.availability} /></AdminTd>
                                    <AdminTd className="whitespace-nowrap">
                                        <label className="flex items-center gap-2 text-caption text-content-muted">
                                            <Switch aria-label={`Tampil di beranda: ${item.name}`} checked={visible[item.slug]} onChange={(event) => setVisible((current) => ({ ...current, [item.slug]: event.target.checked }))} />
                                            {visible[item.slug] ? 'Tampil' : 'Tidak'}
                                        </label>
                                    </AdminTd>
                                    <AdminTd className="text-caption whitespace-nowrap text-content-muted">{formatShortDate(catalogMeta[item.slug].updated)} {catalogMeta[item.slug].updated.slice(0, 4)}</AdminTd>
                                    <AdminTd className="pr-0"><AdminEditAction label={`Ubah ${item.name}`} href={editHref(item.slug)} /></AdminTd>
                                </tr>
                            ))}
                        </tbody>
                    </AdminTable>
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">Tidak ada bibit yang cocok dengan pencarian atau filter ini.</p>
                )}
            </AdminCard>
            <Callout className="mt-5"><span className="text-body">{catalogNote}</span></Callout>
        </>
    );
}
