import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ContactCards } from '@/components/public/contact/contact-cards';
import { ContactFulfilment } from '@/components/public/contact/contact-fulfilment';
import { ContactIntro } from '@/components/public/contact/contact-intro';
import { ContactLocation } from '@/components/public/contact/contact-location';
import { publicSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Lokasi & Kontak (route `contact`, `/kontak`; navigation label "Lokasi &
 * Kontak"), desktop first, following Lokasi & Kontak · Desktop.png. All
 * business details come from `publicSite`; missing ones keep the layout with
 * neutral, non-interactive states. The final has no contact form.
 */
export default function Contact() {
    return (
        <>
            <Head title="Lokasi & Kontak" />
            <ContactIntro />
            <ContactLocation site={publicSite} />
            <ContactCards site={publicSite} />
            <ContactFulfilment />
        </>
    );
}

Contact.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
