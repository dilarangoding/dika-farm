import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ArticleBody } from '@/components/public/article/article-body';
import { ArticleProductCta } from '@/components/public/article/article-product-cta';
import type { ArticleDetailData } from '@/components/public/content-types';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';

/** Product block copy of the final ("Siap menanam Kopi Arabika?"); the name comes from the promoted product. */
const productText = 'Bibit hasil semai sendiri, dirawat sampai siap tanam.';

/**
 * Baca Artikel (route `article`, `/artikel/{slug}`), desktop first, following
 * Baca Artikel · Desktop.png. The published article (body document, cover,
 * reading time, author) and its optional promoted product come from the
 * `article` prop; the product block is omitted when no product is promoted.
 * "Artikel" stays active via the URL prefix. The final shows no related-article
 * list, so none is rendered.
 */
export default function ArticleDetail({
    article,
}: {
    article: ArticleDetailData;
}) {
    const site = useSite();
    const { product } = article;

    return (
        <>
            <Head title={article.title} />
            <ArticleBody article={article} />
            {product ? (
                <ArticleProductCta
                    product={product}
                    heading={`Siap menanam ${product.name.replace(/^Bibit /, '')}?`}
                    text={productText}
                    whatsAppPhone={primaryWhatsAppPhone(site)}
                    whatsAppMessage={site.whatsAppMessage}
                />
            ) : null}
        </>
    );
}

ArticleDetail.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
