import { HomeAction } from '@/components/public/home/home-action';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';

/** Forest Deep call-to-action band (24 px radius, 24 px padding). The WhatsApp button is omitted when no valid contact is configured. */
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
        <section aria-labelledby="home-cta-title" className="layout-container py-10">
            <div className="rounded-hero bg-forest-deep p-6">
                <h2 id="home-cta-title" className="text-h2 text-white">Siap menanam? Pesan bibit sekarang</h2>
                <p className="mt-3 text-body text-white">
                    Isi formulir singkat, pesan langsung terkirim ke WhatsApp Pak Sutaryo atau Wisnu Handika. Harga partai besar bisa dibicarakan.
                </p>
                <div className="mt-4 flex gap-3">
                    <HomeAction href={orderFormHref} variant="accent">Isi Formulir Pemesanan</HomeAction>
                    {whatsAppPhone ? (
                        <WhatsAppButton phone={whatsAppPhone} message={whatsAppMessage}>Chat WhatsApp</WhatsAppButton>
                    ) : null}
                </div>
            </div>
        </section>
    );
}
