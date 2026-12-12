import { MapPin } from 'lucide-react';
import { unavailableText } from '@/components/public/contact/contact-content';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import type { PublicSiteContent } from '@/config/public-site';

/**
 * Map placeholder (592 × 220, Light Leaf with a pin and label: no map is
 * embedded and no coordinates exist) beside the Cream location card. "Petunjuk
 * Arah" is a link only when a confirmed `directionsUrl` exists, otherwise a
 * disabled button.
 */
export function ContactLocation({ site }: { site: PublicSiteContent }) {
    const name = site.locationName ?? unavailableText.location;

    return (
        <section
            aria-labelledby="contact-location-title"
            className="layout-container grid grid-cols-1 items-start gap-4 pt-6 lg:grid-cols-2"
        >
            <div className="flex h-55 flex-col items-center justify-center gap-3 rounded-card border border-line bg-surface-soft text-label text-forest">
                <MapPin aria-hidden="true" className="size-5" />
                Peta Google Maps
                {site.locationName ? ` · ${site.locationName}` : ''}
            </div>
            <div className="rounded-card bg-surface-alt p-5">
                <h2
                    id="contact-location-title"
                    className="text-label text-content lg:text-h3"
                >
                    {name}
                </h2>
                <p className="mt-3.5 text-caption text-content-muted lg:text-body">
                    {site.address ?? unavailableText.address}
                </p>
                <p className="mt-3 text-label text-forest">
                    {site.hours ? `Buka ${site.hours}` : unavailableText.hours}
                </p>
                {site.directionsUrl ? (
                    <a
                        href={site.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonClassName('primary', 'mt-3 w-full')}
                    >
                        Petunjuk Arah
                    </a>
                ) : (
                    <Button variant="primary" className="mt-3 w-full" disabled>
                        Petunjuk Arah
                    </Button>
                )}
            </div>
        </section>
    );
}
