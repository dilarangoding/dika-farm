import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ProductInfoSections } from '@/components/public/product-detail/product-info-sections';
import { ProductSummary } from '@/components/public/product-detail/product-summary';
import { RelatedProducts } from '@/components/public/product-detail/related-products';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { article } from '@/routes';
import type {
    OrderQuantityRules,
    ProductCardData,
    ProductDetailData,
} from '@/types/domain';

export default function ProductDetail({
    product,
    related,
    stock,
    orderRules,
    shipsFromCheckout,
}: {
    product: ProductDetailData;
    related: ProductCardData[];
    stock: number;
    orderRules: OrderQuantityRules;
    shipsFromCheckout: boolean;
}) {
    const site = useSite();

    return (
        <>
            <Head title={product.name} />
            <ProductSummary
                product={product}
                stock={stock}
                orderRules={orderRules}
                shipsFromCheckout={shipsFromCheckout}
                careGuideHref={
                    product.careArticle
                        ? article({ slug: product.careArticle.slug }).url
                        : undefined
                }
                whatsAppPhone={primaryWhatsAppPhone(site)}
            />
            <ProductInfoSections product={product} />
            <RelatedProducts products={related} />
        </>
    );
}

ProductDetail.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
