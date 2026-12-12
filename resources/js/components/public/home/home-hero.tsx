import { Check, Sprout, Truck } from 'lucide-react';
import { HomeAction } from '@/components/public/home/home-action';
import { heroHighlights } from '@/components/public/home/home-content';
import { buttonClassName } from '@/components/ui/button-styles';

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
    whatsAppHref,
}: {
    imageSrc?: string;
    catalogHref?: string;
    /** Chat URL, or undefined when no valid contact is configured (the button is then omitted). */
    whatsAppHref?: string;
}) {
    return (
        <section
            aria-labelledby="home-hero-title"
            className="relative isolate flex min-h-180 items-end overflow-hidden bg-forest-deep"
        >
            {imageSrc ? (
                <>
                    <img src={imageSrc} alt="" className="absolute inset-0 -z-20 size-full object-cover" />
                    <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep/80 to-transparent" />
                </>
            ) : null}
            <div className="layout-container w-full pb-14">
                <h1 id="home-hero-title" className="text-display-desktop text-white">
                    Solusi bibit
                    <br />
                    <span className="text-harvest">produktif Anda</span>
                </h1>
                <p className="mt-4 max-w-136 text-body-lg text-white">
                    Bibit Kopi Arabika, Aren, dan tanaman kayu yang kami semai dan rawat sendiri sejak 2007. Pesan cukup lewat WhatsApp.
                </p>
                <div className="mt-6 flex gap-3">
                    <HomeAction href={catalogHref} variant="accent">Lihat Katalog</HomeAction>
                    {whatsAppHref ? (
                        <a
                            href={whatsAppHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={buttonClassName('outline', 'border-white bg-transparent text-white focus-visible:outline-white')}
                        >
                            Tanya via WhatsApp
                        </a>
                    ) : null}
                </div>
                <ul className="mt-5 flex border-t border-white/20 pt-5">
                    {heroHighlights.map((item) => {
                        const Icon = highlightIcons[item.icon];

                        return (
                            <li key={item.label} className="flex w-54 flex-col gap-2.5">
                                <Icon aria-hidden="true" className="size-5 text-harvest" />
                                <span className="text-caption font-semibold text-white">{item.label}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
