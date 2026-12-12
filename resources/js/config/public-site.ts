import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import type { FloatingWhatsAppContact } from '@/components/public/floating-whatsapp';
import { publicBrandReference } from '@/config/public-brand-reference';
import { home } from '@/routes';
import type { SharedSite } from '@/types/domain';
import { buildWhatsAppUrl, isValidWhatsAppPhone } from '@/lib/whatsapp';

/**
 * Content of the shared public shell that is not navigation. Built from the
 * server-provided `site` shared prop (SharedSite, BusinessSettings) by
 * `toPublicSiteContent`; the layout, header, footer and contact/about pages
 * read it through `useSite()`. Empty brand copy uses the approved design
 * reference; other missing values keep their unavailable state (never a fake link).
 * The development playground passes its own local fixtures (components/dev/fixtures.ts).
 */
export type PublicSiteContent = {
    /** Destination of the logo links (the Beranda page), once it exists. */
    homeHref?: string;
    /** Line under the header logo. */
    tagline?: string;
    /** Blurb under the footer logo. */
    description?: string;
    /** Name of the garden/pickup location (e.g. the place pickups happen at). */
    locationName?: string;
    /** Single-line address of that location (contact page, order form). */
    address?: string;
    /** Opening hours as display text (contact page, about page). */
    hours?: string;
    /** Confirmed directions/maps destination; actions that use it stay disabled while it is missing. */
    directionsUrl?: string;
    /** Bottom band text. Required by SiteFooter; empty renders an empty band. */
    copyright: string;
    /** Prefilled WhatsApp message. */
    whatsAppMessage?: string;
    /**
     * VERIFIED WhatsApp destinations (actionable). The floating button uses all
     * valid ones (one = direct link, several = chooser); the header button uses
     * the first valid. Empty until confirmed: the controls then stay visible but
     * unavailable.
     */
    contacts: readonly FloatingWhatsAppContact[];
    /** DISPLAY-ONLY contacts of the finals (name, number as text, role). Never used to build a link. */
    displayContacts: readonly PublicDisplayContact[];
    /** Footer social buttons and contact cards; an entry without `href` is shown as a non-interactive element. */
    socialLinks: readonly {
        platform: 'instagram' | 'whatsapp';
        /** Verified destination; leave empty until confirmed. */
        href?: string;
        /** Display text for contact cards, e.g. the account name. */
        handle?: string;
        /** Optional second line for contact cards. */
        description?: string;
    }[];
    /** Footer text columns (contact, address, hours …), lines as plain text. The Menu column comes from the navigation. */
    footerColumns: readonly { title: string; lines: readonly string[] }[];
};

export type PublicDisplayContact = {
    name: string;
    /** Number exactly as displayed ("0813 2735 7697"); text only. */
    phone: string;
    role: string;
};

const unavailableLine = 'Belum tersedia';

/** Maps shared settings to shell content, retaining reference brand copy when empty. */
export function toPublicSiteContent(
    site: SharedSite | null | undefined,
): PublicSiteContent {
    const contacts = site?.contacts ?? [];
    const instagramHandle = site?.instagram
        ? `@${site.instagram.handle}`
        : undefined;
    const tiktokHandle = site?.tiktok ? `@${site.tiktok.handle}` : undefined;
    const firstWhatsAppUrl = contacts[0]
        ? buildWhatsAppUrl(contacts[0].whatsapp)
        : undefined;
    const contactLines = [
        ...contacts.flatMap((contact) => [
            `WA ${contact.name}`,
            contact.display,
        ]),
        ...(instagramHandle ? [`Instagram ${instagramHandle}`] : []),
        ...(tiktokHandle ? [`TikTok ${tiktokHandle}`] : []),
    ];

    return {
        homeHref: home().url,
        tagline: site?.tagline?.trim() || publicBrandReference.tagline,
        description:
            site?.description?.trim() || publicBrandReference.description,
        locationName: site?.locationName ?? undefined,
        address: site?.address ?? undefined,
        hours: site?.hours ?? undefined,
        directionsUrl: site?.directionsUrl ?? undefined,
        copyright: site?.copyright ?? '',
        contacts: contacts.map((contact) => ({
            label: contact.name,
            phone: contact.whatsapp,
            description:
                [contact.role, contact.display].filter(Boolean).join(' · ') ||
                undefined,
        })),
        displayContacts: [],
        socialLinks: [
            {
                platform: 'instagram',
                href: site?.instagram?.url,
                handle: instagramHandle,
            },
            { platform: 'whatsapp', href: firstWhatsAppUrl },
        ],
        footerColumns: [
            {
                title: 'Kontak',
                lines:
                    contactLines.length > 0 ? contactLines : [unavailableLine],
            },
            {
                title: 'Alamat kebun',
                lines: [site?.address ?? unavailableLine],
            },
            { title: 'Jam layanan', lines: [site?.hours ?? unavailableLine] },
        ],
    };
}

/** The shared `site` prop as sent by the server; `null` when absent (treated as empty). */
export function useSharedSite(): SharedSite | null {
    const { site } = usePage().props;

    return site ?? null;
}

/** Public shell content derived from the shared `site` prop. */
export function useSite(): PublicSiteContent {
    const site = useSharedSite();

    return useMemo(() => toPublicSiteContent(site), [site]);
}

/** Phone of the first contact with a valid number (contacts are already ordered), or undefined when none is configured. */
export function primaryWhatsAppPhone(
    site: PublicSiteContent,
): string | undefined {
    return site.contacts.find((contact) => isValidWhatsAppPhone(contact.phone))
        ?.phone;
}
