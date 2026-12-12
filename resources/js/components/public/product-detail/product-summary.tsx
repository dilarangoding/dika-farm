import { Link } from '@inertiajs/react';
import { ArrowRight, BookOpen, Store, Truck } from 'lucide-react';
import { Breadcrumb } from '@/components/public/breadcrumb';
import { LinkAction } from '@/components/public/link-action';
import { fulfilmentNotes } from '@/components/public/product-detail/product-detail-content';
import type { ProductDetailContent } from '@/components/public/product-detail/product-detail-content';
import { samplePhoto, sampleProductUnit, shortProductName } from '@/components/public/sample-products';
import type { SampleProduct } from '@/components/public/sample-products';
import { StatusBadge } from '@/components/shared/status-badge';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { formatRupiah } from '@/lib/currency';
import { catalog } from '@/routes';

const noteIcons = { pickup: Store, delivery: Truck } as const;

function CareGuideCard({ title, subtitle, href }: { title: string; subtitle: string; href?: string }) {
    const classes = 'mt-4 flex items-center gap-4 rounded-control bg-surface-soft p-4';
    const content = (
        <>
            <BookOpen aria-hidden="true" className="size-5 shrink-0 text-content" />
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-label text-forest">{title}</span>
                <span className="text-caption text-content-muted">{subtitle}</span>
            </span>
            <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-content" />
        </>
    );

    return href ? (
        <Link href={href} className={`${classes} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest`}>
            {content}
        </Link>
    ) : (
        <div className={classes}>{content}</div>
    );
}

/**
 * First band of Detail Produk: two 588 px columns, 24 px apart. Left: breadcrumb,
 * 588 × 300 image and four 64 px thumbnails (only one photo exists, so the
 * others are empty Light Leaf blocks and the thumbnails are not interactive).
 * Right: category, name, availability, price, the two actions, the care-guide
 * card (not a link: the article page does not exist) and fulfilment notes.
 */
export function ProductSummary({
    product,
    detail,
    orderHref,
    careGuideHref,
    whatsAppPhone,
    whatsAppMessage,
}: {
    product: SampleProduct;
    detail: ProductDetailContent;
    /** Order form destination (`?produk=<slug>` preselects this product); the button is disabled without it. */
    orderHref?: string;
    whatsAppPhone?: string;
    whatsAppMessage?: string;
    /** Article the care-guide card opens; the card is a plain block without it. */
    careGuideHref?: string;
}) {
    return (
        <section aria-labelledby="product-title" className="layout-container grid grid-cols-1 gap-6 pt-4 pb-8 lg:grid-cols-2">
            <div>
                <Breadcrumb
                    items={[
                        { label: 'Katalog', href: catalog().url },
                        { label: product.category },
                        { label: shortProductName(product) },
                    ]}
                />
                <img src={samplePhoto} alt="" className="mt-2 h-75 w-full rounded-hero object-cover" />
                <ul className="mt-2 grid grid-cols-4 gap-2">
                    <li className="h-16 overflow-hidden rounded-control border-2 border-forest">
                        <img src={samplePhoto} alt="" className="size-full object-cover" />
                    </li>
                    {[1, 2, 3].map((slot) => (
                        <li key={slot} aria-hidden="true" className="h-16 rounded-control bg-surface-soft" />
                    ))}
                </ul>
            </div>
            <div>
                <p className="text-overline text-leaf uppercase">{product.category}</p>
                <h1 id="product-title" className="mt-2 text-title-mobile text-content lg:text-h1">{product.name}</h1>
                <StatusBadge domain="availability" status={product.availability} className="mt-2" />
                <p className="mt-4 flex items-baseline gap-2">
                    <span className="text-title-mobile text-forest lg:text-h1">{formatRupiah(product.unitPrice)}</span>
                    <span className="text-caption text-content-muted">/ {sampleProductUnit} · harga satuan dasar</span>
                </p>
                <div className="mt-3.5 flex flex-col gap-3">
                    <LinkAction href={orderHref} variant="primary" className="w-full">Pesan Sekarang</LinkAction>
                    <WhatsAppButton
                        phone={whatsAppPhone}
                        message={whatsAppMessage}
                        className="relative h-auto min-h-12 w-full px-12 py-3 text-center whitespace-normal [&>svg]:absolute [&>svg]:left-5"
                    >
                        Hubungi via WhatsApp untuk Harga Partai Besar
                    </WhatsAppButton>
                </div>
                {detail.careGuide ? (
                    <CareGuideCard
                        title={detail.careGuide.title}
                        subtitle={detail.careGuide.subtitle}
                        href={careGuideHref}
                    />
                ) : null}
                <ul className="mt-5 flex flex-col gap-4">
                    {fulfilmentNotes.map((note) => {
                        const Icon = noteIcons[note.icon];

                        return (
                            <li key={note.text} className="flex items-center gap-3.5 text-body text-content">
                                <Icon aria-hidden="true" className="size-5 shrink-0" />
                                {note.text}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
