import { ProductCard } from '@/components/public/product-card';
import { productHref, samplePhoto } from '@/components/public/sample-products';
import type { SampleProduct } from '@/components/public/sample-products';

/** "Bibit lain yang mungkin cocok": 300 px ProductCards with 12 px gaps. Selection rule (first two other products) is provisional. */
export function RelatedProducts({ products }: { products: readonly SampleProduct[] }) {
    return (
        <section aria-labelledby="related-products-title" className="layout-container pt-8 pb-10">
            <h2 id="related-products-title" className="text-section-mobile text-content lg:text-h2">Bibit lain yang mungkin cocok</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 lg:flex">
                {products.map((item) => (
                    <li key={item.slug} className="flex lg:w-75">
                        <ProductCard className="flex-1" imageSrc={samplePhoto} imageAlt="" href={productHref(item)} {...item} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
