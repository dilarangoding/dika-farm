import { WhatsAppButton } from '@/components/shared/whatsapp-button';

/**
 * "Butuh ratusan bibit?" panel. Not the generic `Callout`: the final draws a
 * larger panel (20 px padding, 16 px radius, 18 px Sky title, Ink body) with an
 * action button, which Callout's compact contract (16 px padding, 14/12 px text,
 * no action) cannot express. It uses the same Sky Light token. The button is
 * shown disabled when no valid WhatsApp contact is configured.
 */
export function CatalogCallout({
    whatsAppPhone,
    whatsAppMessage,
}: {
    whatsAppPhone?: string;
    whatsAppMessage?: string;
}) {
    return (
        <section
            aria-labelledby="catalog-callout-title"
            className="layout-container pt-8 pb-10"
        >
            <div className="rounded-card bg-info-soft p-5">
                <h2
                    id="catalog-callout-title"
                    className="text-label text-info lg:text-h3"
                >
                    Butuh ratusan bibit?
                </h2>
                <p className="mt-3 text-body text-content">
                    Harga partai besar untuk petani dan relasi pebisnis
                    dibicarakan langsung lewat WhatsApp.
                </p>
                <WhatsAppButton
                    className="mt-3"
                    phone={whatsAppPhone}
                    message={whatsAppMessage}
                >
                    Tanya harga partai besar
                </WhatsAppButton>
            </div>
        </section>
    );
}
