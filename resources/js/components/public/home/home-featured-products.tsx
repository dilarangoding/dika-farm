import { LinkAction } from '@/components/public/link-action';
import { SectionHeading } from '@/components/public/section-heading';
import { ProductCard } from '@/components/public/product-card';
import { toProductCardProps } from '@/components/public/product-presentation';
import type { ProductCardData } from '@/types/domain';

export function HomeFeaturedProducts({
    products,
    catalogHref,
}: {
    products: readonly ProductCardData[];
    catalogHref?: string;
}) {
    return (
        <section
            aria-labelledby="home-products-title"
            className="layout-container pt-12 pb-10"
        >
            <SectionHeading
                id="home-products-title"
                number="02"
                overline="Produk unggulan"
                title="Bibit andalan DikaFarm"
                action={
                    <LinkAction href={catalogHref} variant="outline">
                        Lihat semua
                    </LinkAction>
                }
            />
            {products.length > 0 ? (
                <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {products.map((product) => (
                        <li key={product.id} className="flex">
                            <ProductCard
                                className="flex-1"
                                {...toProductCardProps(product)}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-5 text-body text-content-muted">
                    Belum ada bibit unggulan.
                </p>
            )}
        </section>
    );
}
