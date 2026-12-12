import { LinkAction } from '@/components/public/link-action';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';

/** Forest Deep call-to-action band (24 px radius, 24 px padding). The WhatsApp button is shown disabled when no valid contact is configured. */
export function HomeCta({
    orderFormHref,
    whatsAppPhone,
    whatsAppMessage,
}: {
    orderFormHref?: string;
    whatsAppPhone?: string;
    whatsAppMessage?: string;
}) {
    return (
        <section
            aria-labelledby="home-cta-title"
            className="layout-container py-10"
        >
            <div className="rounded-hero bg-forest-deep p-6">
                <h2
                    id="home-cta-title"
                    className="text-section-mobile text-white lg:text-h2"
                >
                    Siap menanam? Pesan bibit sekarang
                </h2>
                <p className="mt-3 text-body text-white">
                    Isi formulir singkat, pesan langsung terkirim ke WhatsApp
                    Pak Sutaryo atau Wisnu Handika. Harga partai besar bisa
                    dibicarakan.
                </p>
                <div className="mt-4 flex flex-col items-start gap-3 md:flex-row">
                    <LinkAction href={orderFormHref} variant="accent">
                        Isi Formulir Pemesanan
                    </LinkAction>
                    <WhatsAppButton
                        phone={whatsAppPhone}
                        message={whatsAppMessage}
                    >
                        Chat WhatsApp
                    </WhatsAppButton>
                </div>
            </div>
        </section>
    );
}
