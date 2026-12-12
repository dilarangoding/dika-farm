import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    ArticleEditor,
    useArticleEditor,
} from '@/components/admin/articles/article-editor';
import type {
    AdminArticle,
    ArticleProductOption,
} from '@/components/admin/articles/article-types';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';
import { articles } from '@/routes/admin';

type ArticleCreateProps = {
    article: AdminArticle | null;
    categories: string[];
    products: ArticleProductOption[];
    today: string;
};

/**
 * Tulis artikel (route `admin.articleCreate`, `article` is `null`) and Ubah
 * artikel (route `admin.articles.edit`), following Admin · Konten · Tulis
 * Artikel.png; both are this page. "Simpan draf" and "Terbitkan" save through
 * the editor state. Below `lg` it is the mobile task screen (Admin Mobile ·
 * Tulis Artikel.png); its "Pratinjau" is shown unavailable (no preview design).
 */
function ArticleWorkspace({
    article,
    categories,
    products,
    today,
}: ArticleCreateProps) {
    const state = useArticleEditor(article, categories, today);
    const title = article ? 'Ubah artikel' : 'Tulis artikel';
    const busy = state.form.processing || !state.editor;

    return (
        <>
            <Head title={title} />
            <AdminMobileTaskHeader
                title={title}
                backHref={articles().url}
                backLabel="Kembali ke Artikel"
                action={{ label: 'Pratinjau' }}
            />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Konten website /{' '}
                        <Link
                            href={articles().url}
                            className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Artikel
                        </Link>
                    </nav>
                }
                title={title}
                description="Simpan sebagai draf atau terbitkan ke halaman Artikel."
                actions={
                    <>
                        <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() => state.save('draft')}
                        >
                            Simpan draf
                        </Button>
                        <Button
                            disabled={busy}
                            onClick={() => state.save('published')}
                        >
                            Terbitkan
                        </Button>
                    </>
                }
            />
            <ArticleEditor state={state} products={products} />
        </>
    );
}

/** The `key` remounts the editor after a first save redirects from the create page to the edit page. */
export default function ArticleCreate(props: ArticleCreateProps) {
    return <ArticleWorkspace key={props.article?.id ?? 'new'} {...props} />;
}

ArticleCreate.layout = (page: ReactNode) => (
    <AdminLayout mobileNavigation={false}>{page}</AdminLayout>
);
