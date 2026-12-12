import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { getProductDetail } from '@/components/public/product-detail/product-detail-content';
import { ProductInfoSections } from '@/components/public/product-detail/product-info-sections';
import { ProductSummary } from '@/components/public/product-detail/product-summary';
import { RelatedProducts } from '@/components/public/product-detail/related-products';
import { articleHref, findSampleArticle } from '@/components/public/sample-articles';
import { findSampleProduct, sampleProducts } from '@/components/public/sample-products';
import { primaryWhatsAppPhone, publicSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { order } from '@/routes';

/**
 * Detail Produk (route `product`, `/katalog-bibit/{slug}`), desktop first,
 * following Detail Produk · Desktop.png. The slug comes from the server
 * (provisional, validated by ProductDetailController); the product and its
 * content are temporary presentation data. The Katalog Bibit navigation item
 * stays active because the URL lies below `/katalog-bibit`.
 */
export default function ProductDetail({ slug }: { slug: string }) {
    const product = findSampleProduct(slug);

    if (!product) {
        return null;
    }

    const detail = getProductDetail(product);
    const careArticle = findSampleArticle(detail.careGuide?.articleSlug);
    const related = sampleProducts.filter((item) => item.slug !== slug).slice(0, 2);

    return (
        <>
            <Head title={product.name} />
            <ProductSummary
                product={product}
                detail={detail}
                careGuideHref={careArticle ? articleHref(careArticle) : undefined}
                orderHref={order({ query: { produk: product.slug } }).url}
                whatsAppPhone={primaryWhatsAppPhone(publicSite)}
                whatsAppMessage={publicSite.whatsAppMessage}
            />
            <ProductInfoSections detail={detail} />
            <RelatedProducts products={related} />
        </>
    );
}

ProductDetail.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
