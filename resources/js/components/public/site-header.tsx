import { Link } from '@inertiajs/react';
import { Logo } from '@/components/shared/logo';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { MobileMenu } from '@/components/public/mobile-menu';
import type { NavigationItem } from '@/components/public/navigation';
import { cn } from '@/lib/utils';

export type SiteHeaderProps = {

    items: readonly NavigationItem[];

    tagline?: string;

    homeHref?: string;

    whatsAppPhone?: string;
    whatsAppMessage?: string;
    whatsAppLabel?: string;
    className?: string;
};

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
                                        aria-current={
                                            item.active ? 'page' : undefined
                                        }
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
                    <WhatsAppButton
                        phone={whatsAppPhone}
                        message={whatsAppMessage}
                    >
                        {whatsAppLabel}
                    </WhatsAppButton>
                </div>
            </div>
        </header>
    );
}
