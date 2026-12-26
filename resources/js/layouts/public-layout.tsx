import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { FloatingWhatsApp } from '@/components/public/floating-whatsapp';
import { SiteFooter, SiteFooterColumn } from '@/components/public/site-footer';
import { SiteHeader } from '@/components/public/site-header';
import { InstagramIcon, WhatsAppIcon } from '@/components/ui/brand-icons';
import {
    publicNavigation,
    resolvePublicNavigation,
} from '@/config/public-navigation';
import type { PublicNavigationEntry } from '@/config/public-navigation';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import type { PublicSiteContent } from '@/config/public-site';
import { storeLinks } from '@/config/store-links';

export type PublicLayoutProps = {
    children: ReactNode;

    navigation?: readonly PublicNavigationEntry[];
    site?: PublicSiteContent;

    currentPath?: string;

    showFloatingWhatsApp?: boolean;

    /** Overrides the logged-in buyer from the shared props; `null` is a guest. */
    customer?: { name: string } | null;
    cartCount?: number;
};

const socialPresentation = {
    instagram: {
        label: 'Instagram',
        icon: <InstagramIcon className="size-5" />,
    },
    whatsapp: { label: 'WhatsApp', icon: <WhatsAppIcon className="size-5" /> },
} as const;

const footerLinkClass =
    'rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest';

export function PublicLayout({
    children,
    navigation = publicNavigation,
    site: siteOverride,
    currentPath,
    showFloatingWhatsApp = true,
    customer: customerOverride,
    cartCount = 0,
}: PublicLayoutProps) {
    const { url, props } = usePage();
    const customer =
        customerOverride === undefined ? props.auth.customer : customerOverride;
    const sharedSite = useSite();
    const site = siteOverride ?? sharedSite;
    const items = resolvePublicNavigation(navigation, currentPath ?? url);
    const headerPhone = primaryWhatsAppPhone(site);
    const accountLinks = customer
        ? [
              {
                  label:
                      cartCount > 0 ? `Keranjang (${cartCount})` : 'Keranjang',
                  href: storeLinks.cart,
              },
              { label: 'Pesanan saya', href: storeLinks.orders },
              { label: 'Akun saya', href: storeLinks.account },
          ]
        : [
              { label: 'Masuk', href: storeLinks.login },
              { label: 'Daftar', href: storeLinks.register },
          ];

    return (
        <div className="flex min-h-screen flex-col bg-surface">
            <SiteHeader
                items={items}
                tagline={site.tagline}
                homeHref={site.homeHref}
                whatsAppPhone={headerPhone}
                whatsAppMessage={site.whatsAppMessage}
                cartHref={storeLinks.cart}
                cartCount={cartCount}
                accountHref={customer ? storeLinks.account : storeLinks.login}
                accountLinks={accountLinks}
            />
            <main className="flex-1">{children}</main>
            <SiteFooter
                description={site.description}
                copyright={site.copyright}
                socialLinks={site.socialLinks.map((link) => ({
                    ...socialPresentation[link.platform],
                    href: link.href,
                }))}
            >
                {site.footerColumns
                    .filter((column) => column.lines.length > 0)
                    .map((column) => (
                        <SiteFooterColumn
                            key={column.title}
                            title={column.title}
                        >
                            {column.lines.map((line) => (
                                <span key={line}>{line}</span>
                            ))}
                        </SiteFooterColumn>
                    ))}
                {items.length > 0 ? (
                    <SiteFooterColumn title="Menu">
                        {items.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={footerLinkClass}
                            >
                                {item.footerLabel}
                            </Link>
                        ))}
                    </SiteFooterColumn>
                ) : null}
            </SiteFooter>
            {showFloatingWhatsApp ? (
                <FloatingWhatsApp
                    contacts={site.contacts}
                    message={site.whatsAppMessage}
                />
            ) : null}
        </div>
    );
}
