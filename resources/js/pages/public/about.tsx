import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { aboutDestinations } from '@/components/public/about/about-content';
import { AboutHours } from '@/components/public/about/about-hours';
import { AboutIntro } from '@/components/public/about/about-intro';
import { AboutHighlightsAndProcess } from '@/components/public/about/about-process';
import { publicSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Tentang Kami (route `about`, `/tentang-kami`; navigation label "Profil &
 * Alur"), desktop first, following Profil & Alur Pembibitan · Desktop.png.
 * Copy and figures are temporary presentation data (about-content.ts); hours
 * come from the public-site configuration.
 */
export default function About() {
    return (
        <>
            <Head title="Profil & Alur Pembibitan" />
            <AboutIntro />
            <AboutHighlightsAndProcess />
            <AboutHours hours={publicSite.hours} locationHref={aboutDestinations.location} />
        </>
    );
}

About.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
