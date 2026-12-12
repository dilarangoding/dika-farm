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
import { samplePhoto } from '@/components/public/placeholder-photo';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import type {
    ArticleCardData,
    TestimonialData,
} from '@/components/public/content-types';
import type { ProductCardData } from '@/types/domain';

/**
 * Homepage (route `home`, `/`), desktop first. Sections in the order of
 * Beranda · Desktop.png; each owns its background, spacing and container.
 * Featured products, featured articles and visible testimonials come from the
 * `featuredProducts`, `articles` and `testimonials` props.
 */
export default function Home({
    featuredProducts,
    articles,
    testimonials,
}: {
    featuredProducts: ProductCardData[];
    articles: ArticleCardData[];
    testimonials: TestimonialData[];
}) {
    const site = useSite();
    const whatsAppPhone = primaryWhatsAppPhone(site);
    const { catalog, orderForm } = homeDestinations;

    return (
        <>
            <Head title="Beranda" />
            <HomeHero
                imageSrc={samplePhoto}
                catalogHref={catalog}
                whatsAppPhone={whatsAppPhone}
                whatsAppMessage={site.whatsAppMessage}
            />
            <HomeCategories catalogHref={catalog} />
            <HomeFeaturedProducts
                products={featuredProducts}
                catalogHref={catalog}
            />
            <HomeProcess />
            <HomeArticles articles={articles} />
            <HomeTestimonials testimonials={testimonials} />
            <HomeCta
                orderFormHref={orderForm}
                whatsAppPhone={whatsAppPhone}
                whatsAppMessage={site.whatsAppMessage}
            />
        </>
    );
}

Home.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
