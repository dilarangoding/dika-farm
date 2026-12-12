import { Breadcrumb } from '@/components/public/breadcrumb';
import { contactCopy } from '@/components/public/contact/contact-content';
import { home } from '@/routes';

/** Cream band: breadcrumb, h1 and one line (Lokasi & Kontak final, 81–221). */
export function ContactIntro() {
    return (
        <section aria-labelledby="contact-title" className="bg-surface-alt">
            <div className="layout-container pt-6 pb-6">
                <Breadcrumb
                    items={[
                        { label: 'Beranda', href: home().url },
                        { label: 'Lokasi & Kontak' },
                    ]}
                />
                <h1
                    id="contact-title"
                    className="mt-4 text-title-mobile text-forest lg:text-h1"
                >
                    Lokasi &amp; Kontak
                </h1>
                <p className="mt-2 text-body text-content-muted">
                    {contactCopy.intro}
                </p>
            </div>
        </section>
    );
}
