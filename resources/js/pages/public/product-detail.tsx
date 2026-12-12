import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ProductInfoSections } from '@/components/public/product-detail/product-info-sections';
import { ProductSummary } from '@/components/public/product-detail/product-summary';
import { RelatedProducts } from '@/components/public/product-detail/related-products';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { article, order } from '@/routes';
import type { ProductCardData, ProductDetailData } from '@/types/domain';

/**
 * Detail Produk (route `product`, `/katalog-bibit/{slug}`), desktop first,
 * following Detail Produk · Desktop.png. `product` and `related` come from
 * ProductController. The Katalog Bibit navigation item stays active because
 * the URL lies below `/katalog-bibit`. The care article page still shows
 * sample content until the article backend exists.
 */
export default function ProductDetail({
    product,
    related,
}: {
    product: ProductDetailData;
    related: ProductCardData[];
}) {
    const site = useSite();

    return (
        <>
            <Head title={product.name} />
            <ProductSummary
                product={product}
                careGuideHref={
                    product.careArticle
                        ? article({ slug: product.careArticle.slug }).url
                        : undefined
                }
                orderHref={order({ query: { produk: product.slug } }).url}
                whatsAppPhone={primaryWhatsAppPhone(site)}
            />
            <ProductInfoSections product={product} />
            <RelatedProducts products={related} />
        </>
    );
}

ProductDetail.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
