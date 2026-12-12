import { Check, Sprout, Truck } from 'lucide-react';
import { LinkAction } from '@/components/public/link-action';
import { heroHighlights } from '@/components/public/home/home-content';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';

const highlightIcons = {
    sprout: Sprout,
    check: Check,
    truck: Truck,
} as const;

/**
 * Hero (Beranda final: 720 px high band directly under the header). The photo
 * is an optional slot (the page passes the supplied image; without `imageSrc`
 * the band is plain Forest Deep). The
 * scrim keeps the text legible over a photograph (Estimated strength). Content
 * sits at the bottom of the band.
 */
export function HomeHero({
    imageSrc,
    catalogHref,
    whatsAppPhone,
    whatsAppMessage,
}: {
    imageSrc?: string;
    catalogHref?: string;
    /** Contact for "Tanya via WhatsApp"; without a valid one the button is shown disabled. */
    whatsAppPhone?: string;
    whatsAppMessage?: string;
}) {
    return (
        <section
            aria-labelledby="home-hero-title"
            className="relative isolate flex min-h-150 items-end overflow-hidden bg-forest-deep lg:min-h-180"
        >
            {imageSrc ? (
                <>
                    <img
                        src={imageSrc}
                        alt=""
                        className="absolute inset-0 -z-20 size-full object-cover"
                    />
                    <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep/80 to-transparent" />
                </>
            ) : null}
            <div className="layout-container w-full pb-6 lg:pb-14">
                <h1
                    id="home-hero-title"
                    className="text-hero-mobile text-white lg:text-display-desktop"
                >
                    Solusi bibit
                    <br />
                    <span className="text-harvest">produktif Anda</span>
                </h1>
                <p className="mt-4 max-w-136 text-body text-white lg:text-body-lg">
                    Bibit Kopi Arabika, Aren, dan tanaman kayu yang kami semai
                    dan rawat sendiri sejak 2007. Pesan cukup lewat WhatsApp.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <LinkAction href={catalogHref} variant="accent">
                        Lihat Katalog
                    </LinkAction>
                    <WhatsAppButton
                        phone={whatsAppPhone}
                        message={whatsAppMessage}
                        variant="outline"
                        icon={false}
                        className="border-white bg-transparent text-white focus-visible:outline-white"
                    >
                        Tanya via WhatsApp
                    </WhatsAppButton>
                </div>
                <ul className="mt-5 grid grid-cols-3 gap-3 border-t border-white/20 pt-5 lg:flex lg:gap-0">
                    {heroHighlights.map((item) => {
                        const Icon = highlightIcons[item.icon];

                        return (
                            <li
                                key={item.label}
                                className="flex flex-col gap-2.5 lg:w-54"
                            >
                                <Icon
                                    aria-hidden="true"
                                    className="size-5 text-harvest"
                                />
                                <span className="text-caption font-semibold text-white">
                                    {item.label}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
