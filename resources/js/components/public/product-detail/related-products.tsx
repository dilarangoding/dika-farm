import { ProductCard } from '@/components/public/product-card';
import { toProductCardProps } from '@/components/public/product-presentation';
import type { ProductCardData } from '@/types/domain';

/** "Bibit lain yang mungkin cocok": 300 px ProductCards with 12 px gaps; the server picks the related products. Nothing is rendered without any. */
export function RelatedProducts({
    products,
}: {
    products: readonly ProductCardData[];
}) {
    if (products.length === 0) {
        return null;
    }

    return (
        <section
            aria-labelledby="related-products-title"
            className="layout-container pt-8 pb-10"
        >
            <h2
                id="related-products-title"
                className="text-section-mobile text-content lg:text-h2"
            >
                Bibit lain yang mungkin cocok
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 lg:flex">
                {products.map((item) => (
                    <li key={item.id} className="flex lg:w-75">
                        <ProductCard
                            className="flex-1"
                            {...toProductCardProps(item)}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}
