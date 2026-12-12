import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { HomeArticles } from '@/components/public/home/home-articles';
import { homeDestinations } from '@/components/public/home/home-content';
import { HomeCategories } from '@/components/public/home/home-categories';
import { HomeCta } from '@/components/public/home/home-cta';
import { HomeFeaturedProducts } from '@/components/public/home/home-featured-products';
import { HomeHero } from '@/components/public/home/home-hero';
import { HomeProcess } from '@/components/public/home/home-process';
import { HomeTestimonials } from '@/components/public/home/home-testimonials';
import { samplePhoto } from '@/components/public/sample-products';
import { primaryWhatsAppPhone, publicSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

/**
 * Homepage (route `home`, `/`), desktop first. Sections in the order of
 * Beranda · Desktop.png; each owns its background, spacing and container.
 * Content is temporary presentation data (components/public/home/home-content.ts).
 */
export default function Home() {
    const whatsAppPhone = primaryWhatsAppPhone(publicSite);
    const whatsAppHref = whatsAppPhone
        ? buildWhatsAppUrl(whatsAppPhone, publicSite.whatsAppMessage)
        : undefined;
    const { catalog, orderForm } = homeDestinations;

    return (
        <>
            <Head title="Beranda" />
            <HomeHero imageSrc={samplePhoto} catalogHref={catalog} whatsAppHref={whatsAppHref} />
            <HomeCategories catalogHref={catalog} />
            <HomeFeaturedProducts catalogHref={catalog} />
            <HomeProcess />
            <HomeArticles />
            <HomeTestimonials />
            <HomeCta
                orderFormHref={orderForm}
                whatsAppPhone={whatsAppPhone}
                whatsAppMessage={publicSite.whatsAppMessage}
            />
        </>
    );
}

Home.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
