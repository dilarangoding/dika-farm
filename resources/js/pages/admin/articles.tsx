import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { KontenMobileHeader } from '@/components/admin/konten-tabs';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ArticleList } from '@/components/admin/articles/article-list';
import type {
    AdminArticleCounts,
    AdminArticleRow,
} from '@/components/admin/articles/article-types';
import { buttonClassName } from '@/components/ui/button-styles';
import { AdminLayout } from '@/layouts/admin-layout';
import { articleCreate } from '@/routes/admin';

/** Artikel (route `admin.articles`, `/admin/artikel`), following Admin · Konten · Artikel.png; `articles` and `counts` come from the server. */
export default function Articles({
    articles,
    counts,
}: {
    articles: AdminArticleRow[];
    counts: AdminArticleCounts;
}) {
    return (
        <>
            <Head title="Artikel" />
            <KontenMobileHeader
                active="articles"
                action={{ label: '+ Tulis', href: articleCreate().url }}
            />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Artikel"
                description="Tulisan seputar perawatan bibit yang tampil di halaman Artikel."
                actions={
                    <Link
                        href={articleCreate().url}
                        className={buttonClassName('primary')}
                    >
                        Tulis artikel
                    </Link>
                }
            />
            <ArticleList articles={articles} counts={counts} />
        </>
    );
}

Articles.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
