import { HomeAction } from '@/components/public/home/home-action';
import { featuredProducts, homePhotoPlaceholder } from '@/components/public/home/home-content';
import { SectionHeading } from '@/components/public/home/section-heading';
import { ProductCard } from '@/components/public/product-card';

/**
 * Featured products: four ProductCards in a 4-column grid. Cards have no
 * destination yet (product detail is not implemented), so they render as plain
 * blocks. Availability is "Tersedia" for all: the final shows that label in
 * three different tones, which the documented StatusBadge mapping does not
 * allow (see docs/COMPONENTS.md, C-04).
 */
export function HomeFeaturedProducts({ catalogHref }: { catalogHref?: string }) {
    return (
        <section aria-labelledby="home-products-title" className="layout-container pt-12 pb-10">
            <SectionHeading
                id="home-products-title"
                number="02"
                overline="Produk unggulan"
                title="Bibit andalan DikaFarm"
                action={<HomeAction href={catalogHref} variant="outline">Lihat semua</HomeAction>}
            />
            <ul className="mt-5 grid grid-cols-4 gap-3">
                {featuredProducts.map((product) => (
                    <li key={product.name} className="flex">
                        <ProductCard
                            className="flex-1"
                            imageSrc={homePhotoPlaceholder}
                            imageAlt=""
                            availability="Tersedia"
                            {...product}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}
