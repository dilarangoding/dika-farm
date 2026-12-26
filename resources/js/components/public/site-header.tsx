import { Link } from '@inertiajs/react';
import { ShoppingCart, UserRound } from 'lucide-react';
import { HeaderIconLink } from '@/components/public/header-icon-link';
import { Logo } from '@/components/shared/logo';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { MobileMenu } from '@/components/public/mobile-menu';
import type { AccountLink } from '@/components/public/mobile-menu';
import type { NavigationItem } from '@/components/public/navigation';
import { cn } from '@/lib/utils';

export type SiteHeaderProps = {

    items: readonly NavigationItem[];

    tagline?: string;

    homeHref?: string;

    whatsAppPhone?: string;
    whatsAppMessage?: string;
    whatsAppLabel?: string;

    /** Cart and account entries of the store; each icon is inert without a destination. */
    cartHref?: string;
    cartCount?: number;
    accountHref?: string;
    accountLinks?: readonly AccountLink[];
    className?: string;
};

export function SiteHeader({
    items,
    tagline,
    homeHref,
    whatsAppPhone,
    whatsAppMessage,
    whatsAppLabel = 'Chat WhatsApp',
    cartHref,
    cartCount = 0,
    accountHref,
    accountLinks,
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
                <div className="flex items-center gap-1 lg:hidden">
                    <CartLink href={cartHref} count={cartCount} />
                    <MobileMenu
                        items={items}
                        accountLinks={accountLinks}
                        tagline={tagline}
                        whatsAppPhone={whatsAppPhone}
                        whatsAppMessage={whatsAppMessage}
                        whatsAppLabel={whatsAppLabel}
                    />
                </div>
                <div className="hidden items-center gap-4 lg:flex xl:gap-8">
                    <nav aria-label="Navigasi utama">
                        <ul className="flex items-center gap-4 xl:gap-7">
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
                    <div className="flex items-center gap-1">
                        <CartLink href={cartHref} count={cartCount} />
                        <HeaderIconLink href={accountHref} label="Akun">
                            <UserRound aria-hidden="true" />
                        </HeaderIconLink>
                    </div>
                    <WhatsAppButton
                        phone={whatsAppPhone}
                        message={whatsAppMessage}
                        className="lg:max-xl:w-12 lg:max-xl:px-0"
                    >
                        <span className="lg:max-xl:sr-only">
                            {whatsAppLabel}
                        </span>
                    </WhatsAppButton>
                </div>
            </div>
        </header>
    );
}

function CartLink({ href, count }: { href?: string; count: number }) {
    return (
        <HeaderIconLink
            href={href}
            label={count > 0 ? `Keranjang, ${count} barang` : 'Keranjang'}
            badge={count}
        >
            <ShoppingCart aria-hidden="true" />
        </HeaderIconLink>
    );
}
