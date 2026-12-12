import { LinkAction } from '@/components/public/link-action';
import { SectionHeading } from '@/components/public/section-heading';
import { ProductCard } from '@/components/public/product-card';
import { productHref, samplePhoto, sampleProducts } from '@/components/public/sample-products';

/** The Homepage shows the first four shared sample products (the final lists Kopi Arabika, Aren, Mahoni, Dukuh). */
const featuredProducts = sampleProducts.slice(0, 4);

/**
 * Featured products: four ProductCards in a 4-column grid. Each card
 * links to its product detail. Data: components/public/sample-products.ts (shared with the
 * catalog). The final shows "Tersedia" in several tones; the documented
 * StatusBadge mapping (label drives tone) is kept (docs/COMPONENTS.md, C-04).
 */
export function HomeFeaturedProducts({ catalogHref }: { catalogHref?: string }) {
    return (
        <section aria-labelledby="home-products-title" className="layout-container pt-12 pb-10">
            <SectionHeading
                id="home-products-title"
                number="02"
                overline="Produk unggulan"
                title="Bibit andalan DikaFarm"
                action={<LinkAction href={catalogHref} variant="outline">Lihat semua</LinkAction>}
            />
            <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {featuredProducts.map((product) => (
                    <li key={product.slug} className="flex">
                        <ProductCard
                            className="flex-1"
                            imageSrc={samplePhoto}
                            imageAlt=""
                            href={productHref(product)}
                            {...product}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}
