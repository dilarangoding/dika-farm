import { Breadcrumb } from '@/components/public/breadcrumb';
import { aboutIntro } from '@/components/public/about/about-content';
import { samplePhoto } from '@/components/public/placeholder-photo';
import { SectionMarker } from '@/components/public/section-marker';
import { home } from '@/routes';

/** Cream band: text column (breadcrumb, marker, h1, intro) vertically centered next to a 588 × 220 photo (Profil final, 81–357). */
export function AboutIntro() {
    return (
        <section aria-labelledby="about-title" className="bg-surface-alt">
            <div className="layout-container grid grid-cols-1 items-center gap-6 pt-6 pb-8 lg:grid-cols-2">
                <div>
                    <Breadcrumb
                        items={[
                            { label: 'Beranda', href: home().url },
                            { label: 'Profil & Alur' },
                        ]}
                    />
                    <SectionMarker className="mt-3" number="01">
                        {aboutIntro.overline}
                    </SectionMarker>
                    <h1
                        id="about-title"
                        className="mt-3 text-title-mobile text-forest lg:text-h1"
                    >
                        {aboutIntro.title}
                    </h1>
                    <p className="mt-3 text-body text-content-muted lg:text-body-lg">
                        {aboutIntro.text}
                    </p>
                </div>
                <img
                    src={samplePhoto}
                    alt=""
                    className="h-55 w-full rounded-hero object-cover"
                />
            </div>
        </section>
    );
}
