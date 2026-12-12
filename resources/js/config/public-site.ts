import type { FloatingWhatsAppContact } from '@/components/public/floating-whatsapp';
import { home } from '@/routes';
import { isValidWhatsAppPhone } from '@/lib/whatsapp';

/**
 * Content of the shared public shell that is not navigation.
 *
 * Two kinds of values live here and must stay apart:
 * - **Display fixtures** (tagline, description, address, hours, contact names,
 *   displayed numbers, Instagram handle, copyright): the sample content of the
 *   approved public finals. They keep every documented element visible (header
 *   tagline, the five footer groups, contact cards, order recipients). They are
 *   temporary design-reference values, NOT verified business information.
 * - **Verified actionable destinations** (`contacts`, `directionsUrl`,
 *   `socialLinks[].href`): used to build links (wa.me, maps, social). They are
 *   empty until the owner confirms them, so no control navigates to an
 *   unverified number or account. Displayed phone numbers are plain text and
 *   are never passed to `buildWhatsAppUrl`.
 * The backend phase decides where real values come from.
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

/**
 * DESIGN-REFERENCE FIXTURES from the public finals (Lokasi & Kontak, footer of
 * every page). Single source: components read them through `publicSite`.
 * The footer shows the address without "Jawa Tengah" and the hours split into
 * days and time, as in the finals.
 */
const referenceFixtures = {
    tagline: 'Pembibitan Cilongok sejak 2007',
    description: 'Solusi bibit produktif Anda. Pembibitan Kopi Arabika, Aren, dan bibit lainnya sejak 2007.',
    locationName: 'Kebun DikaFarm',
    addressShort: 'Desa Pernasidi RT 2 RW 4, Kec. Cilongok, Kab. Banyumas',
    serviceDays: 'Senin–Minggu',
    serviceTime: '07.00–17.00 WIB',
    contacts: [
        { name: 'Pak Sutaryo', phone: '0813 2735 7697', role: 'Pemilik' },
        { name: 'Wisnu Handika', phone: '0882 1502 1518', role: 'Pengelola' },
    ],
    instagram: '@dikafarm_',
    instagramAlso: 'Juga @wisnuuhandika',
    copyright: '© 2026 DikaFarm · Cilongok, Banyumas',
} as const;

/** Display values restored from the finals; verified destinations stay empty (see the type's documentation). */
export const publicSite: PublicSiteContent = {
    homeHref: home().url,
    tagline: referenceFixtures.tagline,
    description: referenceFixtures.description,
    locationName: referenceFixtures.locationName,
    address: `${referenceFixtures.addressShort}, Jawa Tengah`,
    hours: `${referenceFixtures.serviceDays}, ${referenceFixtures.serviceTime}`,
    copyright: referenceFixtures.copyright,
    contacts: [],
    displayContacts: referenceFixtures.contacts,
    socialLinks: [
        { platform: 'instagram', handle: referenceFixtures.instagram, description: referenceFixtures.instagramAlso },
        { platform: 'whatsapp' },
    ],
    footerColumns: [
        {
            title: 'Kontak',
            lines: [
                ...referenceFixtures.contacts.flatMap((contact) => [`WA ${contact.name}`, contact.phone]),
                `Instagram ${referenceFixtures.instagram}`,
            ],
        },
        { title: 'Alamat kebun', lines: [referenceFixtures.addressShort] },
        { title: 'Jam layanan', lines: [referenceFixtures.serviceDays, referenceFixtures.serviceTime] },
    ],
};

/** Phone of the first contact with a valid number, or undefined when none is configured. */
export function primaryWhatsAppPhone(site: PublicSiteContent): string | undefined {
    return site.contacts.find((contact) => isValidWhatsAppPhone(contact.phone))?.phone;
}
