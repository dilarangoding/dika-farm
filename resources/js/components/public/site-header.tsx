import { Link } from '@inertiajs/react';
import { Logo } from '@/components/shared/logo';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { MobileMenu } from '@/components/public/mobile-menu';
import type { NavigationItem } from '@/components/public/navigation';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';

export type SiteHeaderProps = {
    /** Navigation links, supplied by the consumer; also used by the mobile menu. */
    items: readonly NavigationItem[];
    /** Line under the name, e.g. "Pembibitan Cilongok sejak 2007". */
    tagline?: string;
    /** When set, the logo links here. */
    homeHref?: string;
    /** WhatsApp action ("Chat WhatsApp"); omitted when missing or invalid (see lib/whatsapp.ts). */
    whatsAppPhone?: string;
    whatsAppMessage?: string;
    whatsAppLabel?: string;
    className?: string;
};

/**
 * Public site header (Komponen Halaman Publik). Below `lg` it shows the logo
 * and the MobileMenu button (63px high); from `lg` it shows inline navigation
 * and the WhatsApp button (81px high). One `items` array drives both. The
 * active item gets `aria-current="page"` and the Forest color with an
 * underline. Not sticky (unspecified). Tablet (768–1023) uses the mobile
 * presentation: no tablet design exists.
 */
export function SiteHeader({
    items,
    tagline,
    homeHref,
    whatsAppPhone,
    whatsAppMessage,
    whatsAppLabel = 'Chat WhatsApp',
    className,
}: SiteHeaderProps) {
    const logo = <Logo tagline={tagline} />;
    const showWhatsApp =
        whatsAppPhone !== undefined &&
        buildWhatsAppUrl(whatsAppPhone) !== undefined;

    return (
        <header className={cn('border-b border-line bg-surface', className)}>
            <div className="layout-container flex h-15.75 items-center justify-between lg:h-20.25">
                {homeHref ? (
                    <Link
                        href={homeHref}
                        className="rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                        {logo}
                    </Link>
                ) : (
                    logo
                )}
                <MobileMenu
                    className="lg:hidden"
                    items={items}
                    tagline={tagline}
                    whatsAppPhone={whatsAppPhone}
                    whatsAppMessage={whatsAppMessage}
                    whatsAppLabel={whatsAppLabel}
                />
                <div className="hidden items-center gap-8 lg:flex">
                    <nav aria-label="Navigasi utama">
                        <ul className="flex items-center gap-7">
                            {items.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        aria-current={item.active ? 'page' : undefined}
                                        className={cn(
                                            'text-label focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest',
                                            item.active
                                                ? 'text-forest underline decoration-2 underline-offset-8'
                                                : 'text-content',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    {showWhatsApp ? (
                        <WhatsAppButton
                            phone={whatsAppPhone}
                            message={whatsAppMessage}
                        >
                            {whatsAppLabel}
                        </WhatsAppButton>
                    ) : null}
                </div>
            </div>
        </header>
    );
}
