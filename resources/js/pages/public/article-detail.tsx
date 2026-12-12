import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { getArticleDetail } from '@/components/public/article/article-detail-content';
import { ArticleBody } from '@/components/public/article/article-body';
import { ArticleProductCta } from '@/components/public/article/article-product-cta';
import { findSampleArticle } from '@/components/public/sample-articles';
import { findSampleProduct } from '@/components/public/sample-products';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Baca Artikel (route `article`, `/artikel/{slug}`), desktop first, following
 * Baca Artikel · Desktop.png. The slug is validated server-side
 * (ArticleDetailController, provisional); content is temporary presentation
 * data and only one article has a body. "Artikel" stays active via the URL
 * prefix. The final shows no related-article list, so none is rendered.
 */
export default function ArticleDetail({ slug }: { slug: string }) {
    const site = useSite();
    const article = findSampleArticle(slug);

    if (!article) {
        return null;
    }

    const detail = getArticleDetail(article);
    const product = findSampleProduct(detail.productSlug);

    return (
        <>
            <Head title={article.title} />
            <ArticleBody article={article} detail={detail} />
            {product && detail.productHeading ? (
                <ArticleProductCta
                    product={product}
                    heading={detail.productHeading}
                    text={detail.productText}
                    whatsAppPhone={primaryWhatsAppPhone(site)}
                    whatsAppMessage={site.whatsAppMessage}
                />
            ) : null}
        </>
    );
}

ArticleDetail.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
