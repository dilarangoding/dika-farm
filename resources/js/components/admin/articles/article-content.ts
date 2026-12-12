/**
 * TEMPORARY PRESENTATION DATA for the administrative articles (Admin · Konten ·
 * Artikel.png, Tulis Artikel.png). The six rows (titles, categories, statuses,
 * dates, view counts) are the final's samples. They do NOT match the public
 * article samples (`sample-articles.ts`: other titles and categories), because
 * the admin and public finals disagree; the two datasets are kept separate and
 * were not reconciled. No article bodies, authors or dates were invented: the
 * editor shows the single draft drawn in the final. Replace with page props in
 * the backend phase.
 */
export type AdminArticleStatus = 'Terbit' | 'Draf';

export type AdminArticleRow = {
    id: string;
    title: string;
    category: string;
    status: AdminArticleStatus;
    /** ISO date, or undefined for a draft ("Belum terbit"). */
    published?: string;
    views?: number;
};

export const adminArticles: readonly AdminArticleRow[] = [
    { id: 'art-1', title: 'Cara menanam bibit aren di lahan miring', category: 'Panduan tanam', status: 'Terbit', published: '2026-11-28', views: 1240 },
    { id: 'art-2', title: 'Merawat bibit kopi saat musim kemarau', category: 'Perawatan', status: 'Terbit', published: '2026-11-20', views: 860 },
    { id: 'art-3', title: 'Memilih ukuran polybag yang pas untuk bibit kayu', category: 'Panduan tanam', status: 'Terbit', published: '2026-11-12', views: 515 },
    { id: 'art-4', title: 'Kapan waktu terbaik menanam mahoni?', category: 'Panduan tanam', status: 'Terbit', published: '2026-11-03', views: 702 },
    { id: 'art-5', title: 'Pupuk organik untuk bibit umur satu bulan', category: 'Perawatan', status: 'Draf' },
    { id: 'art-6', title: 'Mengenal masa semai bibit dukuh', category: 'Info kebun', status: 'Draf' },
];

export const articleCategories = ['Panduan tanam', 'Perawatan', 'Info kebun'] as const;

export function filterAdminArticles(rows: readonly AdminArticleRow[], query: string, status: string): AdminArticleRow[] {
    const needle = query.trim().toLowerCase();

    return rows.filter((row) => row.title.toLowerCase().includes(needle) && (status === 'Semua' || row.status === status));
}

/** The draft shown in the editor final. */
export const sampleDraft = {
    title: 'Cara menanam bibit aren di lahan miring',
    summary: 'Lubang tanam dan bibit yang tepat untuk lereng.',
    category: 'Panduan tanam',
};
