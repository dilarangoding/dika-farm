import { LinkAction } from '@/components/public/link-action';
import { ProductCard } from '@/components/public/product-card';
import { productHref, samplePhoto } from '@/components/public/sample-products';
import type { SampleProduct } from '@/components/public/sample-products';
import { SectionMarker } from '@/components/public/section-marker';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';

/**
 * Cream band "Bibit di artikel ini": a 164 px ProductCard next to a short text and two 544 px actions
 * ("Lihat Detail Bibit", "Pesan via WA"), vertically centered, inside the 720 px column. The WhatsApp button is disabled without a valid contact.
 */
export function ArticleProductCta({
    product,
    heading,
    text,
    whatsAppPhone,
    whatsAppMessage,
}: {
    product: SampleProduct;
    heading: string;
    text?: string;
    whatsAppPhone?: string;
    whatsAppMessage?: string;
}) {
    return (
        <div className="bg-surface-alt">
            <section aria-labelledby="article-product-title" className="layout-container">
                <div className="mx-auto max-w-180 pt-8 pb-10">
                    <SectionMarker number="01">Bibit di artikel ini</SectionMarker>
                    <h2 id="article-product-title" className="mt-2 text-section-mobile text-content lg:text-h2">{heading}</h2>
                    <div className="mt-5 flex items-center gap-3">
                        <ProductCard className="w-41 shrink-0" imageSrc={samplePhoto} imageAlt="" href={productHref(product)} {...product} />
                        <div className="flex min-w-0 flex-1 flex-col gap-3">
                            {text ? <p className="text-body text-content-muted">{text}</p> : null}
                            <LinkAction href={productHref(product)} variant="primary" className="h-auto min-h-12 w-full px-3 py-2 whitespace-normal">Lihat Detail Bibit</LinkAction>
                            <WhatsAppButton phone={whatsAppPhone} message={whatsAppMessage} className="h-auto min-h-12 w-full px-3 py-2 whitespace-normal">Pesan via WA</WhatsAppButton>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
