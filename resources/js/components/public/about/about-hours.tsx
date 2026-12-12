import { Clock } from 'lucide-react';
import { LinkAction } from '@/components/public/link-action';

/** Cream service-hours panel (88 px high) with the "Lihat lokasi kebun" action. Hours come from the public-site config. */
export function AboutHours({
    hours,
    locationHref,
}: {
    hours?: string;
    locationHref?: string;
}) {
    return (
        <section
            aria-labelledby="about-hours-title"
            className="layout-container pt-12 pb-10"
        >
            <div className="flex min-h-22 flex-col items-start justify-between gap-4 rounded-card bg-surface-alt p-5 lg:flex-row lg:items-center lg:gap-6">
                <div className="flex items-center gap-3.5">
                    <Clock aria-hidden="true" className="size-5 shrink-0" />
                    <div>
                        <h2
                            id="about-hours-title"
                            className="text-label text-content"
                        >
                            Jam layanan
                        </h2>
                        <p className="text-body text-content-muted">
                            {hours ?? 'Jam layanan belum tersedia'}
                        </p>
                    </div>
                </div>
                <LinkAction href={locationHref} variant="outline">
                    Lihat lokasi kebun
                </LinkAction>
            </div>
        </section>
    );
}
