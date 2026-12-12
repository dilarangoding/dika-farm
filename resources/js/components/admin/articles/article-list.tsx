import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    destroy,
    edit,
} from '@/actions/App/Http/Controllers/Admin/ArticleController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminEditAction } from '@/components/admin/admin-edit-action';
import { AdminListToolbar } from '@/components/admin/admin-list-toolbar';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { articleStatusLabels } from '@/components/admin/articles/article-types';
import type {
    AdminArticleCounts,
    AdminArticleRow,
} from '@/components/admin/articles/article-types';
import { DeleteConfirmModal } from '@/components/admin/delete-confirm-modal';
import { formatIsoMedium } from '@/components/admin/transactions/transaction-format';
import { samplePhoto } from '@/components/public/placeholder-photo';
import { StatusBadge } from '@/components/shared/status-badge';

type StatusFilter = 'semua' | 'published' | 'draft';

const statusChips: readonly { value: StatusFilter; label: string }[] = [
    { value: 'semua', label: 'Semua' },
    { value: 'published', label: 'Terbit' },
    { value: 'draft', label: 'Draf' },
];

/** "6 Desember 2026" for a published article, "Belum terbit" for a draft. */
function publishedText(row: AdminArticleRow): string {
    return row.status === 'published' && row.publishedOn
        ? formatIsoMedium(row.publishedOn)
        : 'Belum terbit';
}

const deleteButtonClasses =
    'grid size-10 cursor-pointer place-items-center rounded-full text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error';

/**
 * Toolbar and article table of the Artikel listing (search by title, status
 * chips with counts from the server). Each row has an edit pencil to the editor
 * and a delete button that opens a confirmation Modal. The view counter was
 * never approved, so the "Dibaca" column shows "–". Below `lg` the rows become
 * one card of article rows (Admin Mobile · Artikel.png: photo, title,
 * "category · date", status badge) with the same two actions.
 */
export function ArticleList({
    articles,
    counts,
}: {
    articles: readonly AdminArticleRow[];
    counts: AdminArticleCounts;
}) {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState<StatusFilter>('semua');
    const [deleting, setDeleting] = useState<AdminArticleRow | null>(null);
    const [processing, setProcessing] = useState(false);
    const needle = query.trim().toLowerCase();
    const rows = articles.filter(
        (row) =>
            row.title.toLowerCase().includes(needle) &&
            (status === 'semua' || row.status === status),
    );

    const confirmDelete = () => {
        if (deleting) {
            router.delete(destroy.url(deleting.id), {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => {
                    setProcessing(false);
                    setDeleting(null);
                },
            });
        }
    };

    const actions = (row: AdminArticleRow) => (
        <>
            <AdminEditAction
                label={`Ubah artikel ${row.title}`}
                href={edit.url(row.id)}
            />
            <button
                type="button"
                onClick={() => setDeleting(row)}
                aria-label={`Hapus artikel ${row.title}`}
                className={deleteButtonClasses}
            >
                <Trash2 aria-hidden="true" className="size-5" />
            </button>
        </>
    );

    return (
        <>
            <AdminListToolbar
                searchLabel="Cari judul artikel"
                query={query}
                onQueryChange={setQuery}
                chipsLabel="Status artikel"
                selected={status}
                onSelect={(value) => setStatus(value as StatusFilter)}
                chips={statusChips.map((chip) => ({
                    value: chip.value,
                    label: chip.label,
                    count: counts[chip.value],
                }))}
            />
            <AdminCard
                className="mt-4 px-4 py-0 lg:hidden"
                aria-label="Daftar artikel"
            >
                {rows.length > 0 ? (
                    <ul className="divide-y divide-line">
                        {rows.map((row) => (
                            <li
                                key={row.id}
                                className="flex items-start gap-3 py-4"
                            >
                                <img
                                    src={row.coverUrl ?? samplePhoto}
                                    alt=""
                                    className="size-16 shrink-0 rounded-control object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-label text-content">
                                        {row.title}
                                    </p>
                                    <p className="mt-1 text-body text-content-muted">
                                        {row.category} ·{' '}
                                        {row.status === 'published' &&
                                        row.publishedOn
                                            ? publishedText(row)
                                            : 'belum terbit'}
                                    </p>
                                    <StatusBadge
                                        domain="article"
                                        status={articleStatusLabels[row.status]}
                                        className="mt-2"
                                    />
                                </div>
                                <div className="flex shrink-0">
                                    {actions(row)}
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">
                        Tidak ada artikel yang cocok dengan pencarian atau
                        filter ini.
                    </p>
                )}
            </AdminCard>
            <AdminCard
                className="mt-5 max-lg:hidden"
                aria-label="Daftar artikel"
            >
                {rows.length > 0 ? (
                    <AdminTable aria-label="Daftar artikel">
                        <thead>
                            <tr>
                                <AdminTh>Judul</AdminTh>
                                <AdminTh>Status</AdminTh>
                                <AdminTh>Tanggal terbit</AdminTh>
                                <AdminTh align="right">Dibaca</AdminTh>
                                <AdminTh>
                                    <span className="sr-only">Aksi</span>
                                </AdminTh>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr key={row.id}>
                                    <AdminTd className="w-full">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={
                                                    row.coverUrl ?? samplePhoto
                                                }
                                                alt=""
                                                className="h-13 w-18 shrink-0 rounded-control object-cover"
                                            />
                                            <div>
                                                <p className="text-label text-content">
                                                    {row.title}
                                                </p>
                                                <p className="text-caption text-content-muted">
                                                    {row.category}
                                                </p>
                                            </div>
                                        </div>
                                    </AdminTd>
                                    <AdminTd>
                                        <StatusBadge
                                            domain="article"
                                            status={
                                                articleStatusLabels[row.status]
                                            }
                                        />
                                    </AdminTd>
                                    <AdminTd className="text-caption whitespace-nowrap text-content-muted">
                                        {publishedText(row)}
                                    </AdminTd>
                                    <AdminTd
                                        align="right"
                                        className="text-caption text-content-muted"
                                    >
                                        –
                                    </AdminTd>
                                    <AdminTd className="pr-0">
                                        <div className="flex">
                                            {actions(row)}
                                        </div>
                                    </AdminTd>
                                </tr>
                            ))}
                        </tbody>
                    </AdminTable>
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">
                        Tidak ada artikel yang cocok dengan pencarian atau
                        filter ini.
                    </p>
                )}
            </AdminCard>
            {deleting ? (
                <DeleteConfirmModal
                    title={`Hapus artikel “${deleting.title}”?`}
                    description="Artikel ini akan hilang dari website dan tidak bisa dikembalikan."
                    confirmLabel="Hapus artikel"
                    open
                    processing={processing}
                    onOpenChange={(open) => {
                        if (!open) {
                            setDeleting(null);
                        }
                    }}
                    onConfirm={confirmDelete}
                />
            ) : null}
        </>
    );
}
