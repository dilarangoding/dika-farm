import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowRight, BookOpen, Store, Truck } from 'lucide-react';
import { Breadcrumb } from '@/components/public/breadcrumb';
import {
    AddToCart,
    isOrderableOnline,
} from '@/components/public/product-detail/add-to-cart';
import { fulfilmentNotes } from '@/components/public/product-detail/product-detail-content';
import { samplePhoto } from '@/components/public/placeholder-photo';
import { availabilityLabels } from '@/components/public/product-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Callout } from '@/components/ui/callout';
import { formatRupiah } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { catalog } from '@/routes';
import type { OrderQuantityRules, ProductDetailData } from '@/types/domain';

const noteIcons = { pickup: Store, delivery: Truck } as const;

function CareGuideCard({
    title,
    subtitle,
    href,
}: {
    title: string;
    subtitle: string;
    href?: string;
}) {
    const classes =
        'mt-4 flex items-center gap-4 rounded-control bg-surface-soft p-4';
    const content = (
        <>
            <BookOpen
                aria-hidden="true"
                className="size-5 shrink-0 text-content"
            />
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-label text-forest">{title}</span>
                <span className="text-caption text-content-muted">
                    {subtitle}
                </span>
            </span>
            <ArrowRight
                aria-hidden="true"
                className="size-5 shrink-0 text-content"
            />
        </>
    );

    return href ? (
        <Link
            href={href}
            className={`${classes} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest`}
        >
            {content}
        </Link>
    ) : (
        <div className={classes}>{content}</div>
    );
}

const thumbnailSlots = 4;

/** Cover image plus thumbnails. The first image is the cover; without images the placeholder photo fills the cover. */
function ProductGallery({ images }: { images: ProductDetailData['images'] }) {
    const [selected, setSelected] = useState(0);
    const current = images[selected] ?? images[0];
    const emptySlots = Math.max(0, thumbnailSlots - Math.max(images.length, 1));

    return (
        <>
            <img
                src={current?.url ?? samplePhoto}
                alt={current?.alt ?? ''}
                className="mt-2 h-75 w-full rounded-hero object-cover"
            />
            <ul className="mt-2 grid grid-cols-4 gap-2">
                {images.length > 0 ? (
                    images.map((image, index) => (
                        <li key={image.url}>
                            <button
                                type="button"
                                aria-label={`Tampilkan foto ${index + 1}`}
                                aria-pressed={index === selected}
                                onClick={() => setSelected(index)}
                                className={cn(
                                    'block h-16 w-full cursor-pointer overflow-hidden rounded-control border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
                                    index === selected
                                        ? 'border-forest'
                                        : 'border-transparent',
                                )}
                            >
                                <img
                                    src={image.url}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            </button>
                        </li>
                    ))
                ) : (
                    <li className="h-16 overflow-hidden rounded-control border-2 border-forest">
                        <img
                            src={samplePhoto}
                            alt=""
                            className="size-full object-cover"
                        />
                    </li>
                )}
                {Array.from({ length: emptySlots }, (_, slot) => (
                    <li
                        key={`empty-${slot}`}
                        aria-hidden="true"
                        className="h-16 rounded-control bg-surface-soft"
                    />
                ))}
            </ul>
        </>
    );
}

/**
 * First band of Detail Produk: two 588 px columns, 24 px apart. Left: breadcrumb,
 * 588 × 300 image and four 64 px thumbnails (missing photos are empty Light
 * Leaf blocks). Right: category, name, availability, price, the actions, the
 * care-guide card (only when the product has a published care article) and
 * fulfilment notes. `masa_semai`, `habis` and a stock below the minimum order
 * disable the cart button and add a WhatsApp availability inquiry; `terbatas` adds a
 * confirmation notice; the bulk-price WhatsApp button follows
 * `showBulkWhatsApp`.
 */
export function ProductSummary({
    product,
    stock,
    orderRules,
    shipsFromCheckout,
    careGuideHref,
    whatsAppPhone,
}: {
    product: ProductDetailData;
    /** Stock on hand, never negative. */
    stock: number;
    orderRules: OrderQuantityRules;
    shipsFromCheckout: boolean;
    /** First active contact, for the WhatsApp buttons; they are disabled without it. */
    whatsAppPhone?: string;
    /** Article the care-guide card opens (the product's published care article). */
    careGuideHref?: string;
}) {
    const canOrder = isOrderableOnline(product, stock, orderRules);
    const shortName = product.name.replace(/^Bibit /, '');

    return (
        <section
            aria-labelledby="product-title"
            className="layout-container grid grid-cols-1 gap-6 pt-4 pb-8 lg:grid-cols-2"
        >
            <div>
                <Breadcrumb
                    items={[
                        { label: 'Katalog', href: catalog().url },
                        { label: product.category },
                        { label: shortName },
                    ]}
                />
                <ProductGallery key={product.slug} images={product.images} />
            </div>
            <div>
                <p className="text-overline text-leaf uppercase">
                    {product.category}
                </p>
                <h1
                    id="product-title"
                    className="mt-2 text-title-mobile text-content lg:text-h1"
                >
                    {product.name}
                </h1>
                <StatusBadge
                    domain="availability"
                    status={availabilityLabels[product.availability]}
                    className="mt-2"
                />
                {product.shortDescription ? (
                    <p className="mt-2 text-body text-content-muted">
                        {product.shortDescription}
                    </p>
                ) : null}
                <p className="mt-4 flex items-baseline gap-2">
                    <span className="text-title-mobile text-forest lg:text-h1">
                        {formatRupiah(product.price)}
                    </span>
                    <span className="text-caption text-content-muted">
                        / {product.unit} · harga satuan dasar
                    </span>
                </p>
                {product.availability === 'terbatas' ? (
                    <Callout showIcon className="mt-3.5 p-3">
                        Stok terbatas, kami konfirmasi ketersediaan sebelum
                        pesanan diproses.
                    </Callout>
                ) : null}
                <div className="mt-3.5 flex flex-col gap-3">
                    <AddToCart
                        key={product.slug}
                        product={product}
                        stock={stock}
                        rules={orderRules}
                    />
                    {canOrder ? null : (
                        <WhatsAppButton
                            phone={whatsAppPhone}
                            message={`Halo DikaFarm, saya ingin menanyakan ketersediaan ${product.name}.`}
                            className="w-full"
                        >
                            Tanya ketersediaan via WhatsApp
                        </WhatsAppButton>
                    )}
                    {product.showBulkWhatsApp ? (
                        <WhatsAppButton
                            phone={whatsAppPhone}
                            message={`Halo DikaFarm, saya ingin menanyakan harga partai besar untuk ${product.name}.`}
                            className="relative h-auto min-h-12 w-full px-12 py-3 text-center whitespace-normal [&>svg]:absolute [&>svg]:left-5"
                        >
                            Hubungi via WhatsApp untuk Harga Partai Besar
                        </WhatsAppButton>
                    ) : null}
                </div>
                {product.careArticle ? (
                    <CareGuideCard
                        title="Lihat Cara Perawatan Bibit"
                        subtitle={product.careArticle.title}
                        href={careGuideHref}
                    />
                ) : null}
                <ul className="mt-5 flex flex-col gap-4">
                    {fulfilmentNotes(shipsFromCheckout).map((note) => {
                        const Icon = noteIcons[note.icon];

                        return (
                            <li
                                key={note.text}
                                className="flex items-center gap-3.5 text-body text-content"
                            >
                                <Icon
                                    aria-hidden="true"
                                    className="size-5 shrink-0"
                                />
                                {note.text}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
