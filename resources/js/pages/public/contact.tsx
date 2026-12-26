import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ContactCards } from '@/components/public/contact/contact-cards';
import { ContactFulfilment } from '@/components/public/contact/contact-fulfilment';
import { ContactIntro } from '@/components/public/contact/contact-intro';
import { ContactLocation } from '@/components/public/contact/contact-location';
import { useSharedSite, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';

export default function Contact() {
    const site = useSite();
    const onlineDelivery = useSharedSite()?.onlineDelivery ?? false;

    return (
        <>
            <Head title="Lokasi & Kontak" />
            <ContactIntro />
            <ContactLocation site={site} />
            <ContactCards site={site} />
            <ContactFulfilment onlineDelivery={onlineDelivery} />
        </>
    );
}

Contact.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
