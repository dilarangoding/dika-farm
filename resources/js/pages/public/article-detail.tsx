import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ArticleBody } from '@/components/public/article/article-body';
import { ArticleProductCta } from '@/components/public/article/article-product-cta';
import type { ArticleDetailData } from '@/components/public/content-types';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';

const productText = 'Bibit hasil semai sendiri, dirawat sampai siap tanam.';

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
