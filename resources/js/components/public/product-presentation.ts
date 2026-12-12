import type { ProductCardProps } from '@/components/public/product-card';
import { samplePhoto } from '@/components/public/placeholder-photo';
import { formatRupiah } from '@/lib/currency';
import { product as productRoute } from '@/routes';
import type { Availability, ProductCardData } from '@/types/domain';

/** Badge label of each availability value (the label drives the StatusBadge tone). */
export const availabilityLabels: Record<
    Availability,
    ProductCardProps['availability']
> = {
    tersedia: 'Tersedia',
    terbatas: 'Terbatas',
    masa_semai: 'Masa Semai',
    habis: 'Habis',
};

/** "Rp5.000 / polybag". */
export function formatUnitPrice(price: number, unit: string): string {
    return `${formatRupiah(price)} / ${unit}`;
}

/** Detail page URL of a product (Wayfinder). */
export function productDetailHref(slug: string): string {
    return productRoute.url({ slug });
}

/** ProductCard props of a server product card; the placeholder photo fills a missing image. */
export function toProductCardProps(item: ProductCardData): ProductCardProps {
    return {
        href: productDetailHref(item.slug),
        imageSrc: item.imageUrl ?? samplePhoto,
        imageAlt: '',
        category: item.category,
        name: item.name,
        price: formatUnitPrice(item.price, item.unit),
        availability: availabilityLabels[item.availability],
    };
}
