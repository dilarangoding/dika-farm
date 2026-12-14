import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import type { FloatingWhatsAppContact } from '@/components/public/floating-whatsapp';
import { publicBrandReference } from '@/config/public-brand-reference';
import { home } from '@/routes';
import type { SharedSite } from '@/types/domain';
import { buildWhatsAppUrl, isValidWhatsAppPhone } from '@/lib/whatsapp';

export type PublicSiteContent = {

    homeHref?: string;

    tagline?: string;

    description?: string;

    locationName?: string;

    address?: string;

    hours?: string;

    directionsUrl?: string;

    copyright: string;

    whatsAppMessage?: string;

    contacts: readonly FloatingWhatsAppContact[];

    displayContacts: readonly PublicDisplayContact[];

    socialLinks: readonly {
        platform: 'instagram' | 'whatsapp';

        href?: string;

        handle?: string;

        description?: string;
    }[];

    footerColumns: readonly { title: string; lines: readonly string[] }[];
};

export type PublicDisplayContact = {
    name: string;

    phone: string;
    role: string;
};

const unavailableLine = 'Belum tersedia';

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
