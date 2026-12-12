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

export type PublicLayoutProps = {
    /** Page content; each page owns its sections, backgrounds, containers and spacing. */
    children: ReactNode;
    /** Defaults to the shared `site` prop; overridden only by development previews. */
    navigation?: readonly PublicNavigationEntry[];
    site?: PublicSiteContent;
    /** Path used for the active navigation item; defaults to the current Inertia URL. */
    currentPath?: string;
    /** Set false on pages whose final omits the floating button (Formulir Pemesanan). Defaults to true. */
    showFloatingWhatsApp?: boolean;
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

/**
 * Shared shell of every public page: SiteHeader, a `main` landmark, SiteFooter
 * and the FloatingWhatsApp button. It composes existing components and holds
 * no page content: `main` imposes no container, padding or background, so a
 * page can mix full-width bands and `layout-container` sections itself.
 *
 * Pages opt in as a persistent Inertia layout (the shell survives visits):
 * `Page.layout = (page) => <PublicLayout>{page}</PublicLayout>`. Page titles
 * and descriptions belong to the page via Inertia's `<Head>` (the layout sets
 * none, so there is never a duplicate title).
 */
export function PublicLayout({
    children,
    navigation = publicNavigation,
    site: siteOverride,
    currentPath,
    showFloatingWhatsApp = true,
}: PublicLayoutProps) {
    const { url } = usePage();
    const sharedSite = useSite();
    const site = siteOverride ?? sharedSite;
    const items = resolvePublicNavigation(navigation, currentPath ?? url);
    const headerPhone = primaryWhatsAppPhone(site);

    return (
        <div className="flex min-h-screen flex-col bg-surface">
            <SiteHeader
                items={items}
                tagline={site.tagline}
                homeHref={site.homeHref}
                whatsAppPhone={headerPhone}
                whatsAppMessage={site.whatsAppMessage}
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
