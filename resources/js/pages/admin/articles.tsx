import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { KontenMobileHeader } from '@/components/admin/konten-tabs';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ArticleList } from '@/components/admin/articles/article-list';
import { buttonClassName } from '@/components/ui/button-styles';
import { AdminLayout } from '@/layouts/admin-layout';
import { articleCreate } from '@/routes/admin';

/** Artikel (route `admin.articles`, `/admin/artikel`, local development preview only), following Admin · Konten · Artikel.png. */
export default function Articles() {
    return (
        <>
            <Head title="Artikel" />
            <KontenMobileHeader active="articles" action={{ label: '+ Tulis', href: articleCreate().url }} />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Artikel"
                description="Tulisan seputar perawatan bibit yang tampil di halaman Artikel."
                actions={<Link href={articleCreate().url} className={buttonClassName('primary')}>Tulis artikel</Link>}
            />
            <ArticleList />
        </>
    );
}

Articles.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
