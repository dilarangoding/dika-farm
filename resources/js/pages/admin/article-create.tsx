import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ArticleEditor } from '@/components/admin/articles/article-editor';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';
import { articles } from '@/routes/admin';

/**
 * Tulis artikel (route `admin.articleCreate`, `/admin/artikel/baru`, local
 * development preview only), following Admin · Konten · Tulis Artikel.png. The
 * page shows the draft drawn in the final. "Simpan draf" and "Terbitkan" are
 * disabled: nothing is saved or published. Below `lg` it is the mobile task
 * screen (Admin Mobile · Tulis Artikel.png); its "Pratinjau" is shown
 * unavailable (no preview exists).
 */
export default function ArticleCreate() {
    return (
        <>
            <Head title="Tulis artikel" />
            <AdminMobileTaskHeader title="Tulis artikel" backHref={articles().url} backLabel="Kembali ke Artikel" action={{ label: 'Pratinjau' }} />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Konten website /{' '}
                        <Link href={articles().url} className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">Artikel</Link>
                    </nav>
                }
                title="Tulis artikel"
                description="Draf tersimpan otomatis 2 menit lalu."
                actions={
                    <>
                        <Button variant="outline" disabled className="disabled:opacity-80">Simpan draf</Button>
                        <Button disabled className="disabled:opacity-80">Terbitkan</Button>
                    </>
                }
            />
            <ArticleEditor />
        </>
    );
}

ArticleCreate.layout = (page: ReactNode) => <AdminLayout mobileNavigation={false}>{page}</AdminLayout>;
