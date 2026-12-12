import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminEditAction } from '@/components/admin/admin-edit-action';
import { AdminListToolbar } from '@/components/admin/admin-list-toolbar';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { adminArticles, filterAdminArticles } from '@/components/admin/articles/article-content';
import { formatShortDate } from '@/components/admin/sample-transactions';
import { samplePhoto } from '@/components/public/sample-products';
import { StatusBadge } from '@/components/shared/status-badge';

/**
 * Toolbar and article table of the Artikel listing (search by title, status
 * chips with counts). Pencils are unavailable: the finals draw no edit screen
 * other than the "Tulis artikel" editor. Below `lg` the rows become one card of
 * article rows (Admin Mobile · Artikel.png: photo, title, "category · date",
 * status badge; no pencil and no read count are drawn there).
 */
export function ArticleList() {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('Semua');
    const rows = filterAdminArticles(adminArticles, query, status);

    return (
        <>
            <AdminListToolbar
                searchLabel="Cari judul artikel"
                query={query}
                onQueryChange={setQuery}
                chipsLabel="Status artikel"
                selected={status}
                onSelect={setStatus}
                chips={['Semua', 'Terbit', 'Draf'].map((name) => ({ value: name, label: name, count: filterAdminArticles(adminArticles, '', name).length }))}
            />
            <AdminCard className="mt-4 px-4 py-0 lg:hidden" aria-label="Daftar artikel">
                {rows.length > 0 ? (
                    <ul className="divide-y divide-line">
                        {rows.map((row) => (
                            <li key={row.id} className="flex items-start gap-3 py-4">
                                <img src={samplePhoto} alt="" className="size-16 shrink-0 rounded-control object-cover" />
                                <div className="min-w-0">
                                    <p className="text-label text-content">{row.title}</p>
                                    <p className="mt-1 text-body text-content-muted">{row.category} · {row.published ? formatShortDate(row.published) : 'belum terbit'}</p>
                                    <StatusBadge domain="article" status={row.status} className="mt-2" />
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">Tidak ada artikel yang cocok dengan pencarian atau filter ini.</p>
                )}
            </AdminCard>
            <AdminCard className="mt-5 max-lg:hidden" aria-label="Daftar artikel">
                {rows.length > 0 ? (
                    <AdminTable aria-label="Daftar artikel">
                        <thead>
                            <tr>
                                <AdminTh>Judul</AdminTh>
                                <AdminTh>Status</AdminTh>
                                <AdminTh>Tanggal terbit</AdminTh>
                                <AdminTh align="right">Dibaca</AdminTh>
                                <AdminTh><span className="sr-only">Aksi</span></AdminTh>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr key={row.id}>
                                    <AdminTd className="w-full">
                                        <div className="flex items-center gap-3">
                                            <img src={samplePhoto} alt="" className="h-13 w-18 shrink-0 rounded-control object-cover" />
                                            <div>
                                                <p className="text-label text-content">{row.title}</p>
                                                <p className="text-caption text-content-muted">{row.category}</p>
                                            </div>
                                        </div>
                                    </AdminTd>
                                    <AdminTd><StatusBadge domain="article" status={row.status} /></AdminTd>
                                    <AdminTd className="text-caption whitespace-nowrap text-content-muted">{row.published ? `${formatShortDate(row.published)} ${row.published.slice(0, 4)}` : 'Belum terbit'}</AdminTd>
                                    <AdminTd align="right" className="text-caption text-content-muted">{row.views === undefined ? '–' : row.views.toLocaleString('id-ID')}</AdminTd>
                                    <AdminTd className="pr-0"><AdminEditAction label={`Ubah artikel ${row.title}`} /></AdminTd>
                                </tr>
                            ))}
                        </tbody>
                    </AdminTable>
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">Tidak ada artikel yang cocok dengan pencarian atau filter ini.</p>
                )}
            </AdminCard>
        </>
    );
}
