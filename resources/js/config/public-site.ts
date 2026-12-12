import type { FloatingWhatsAppContact } from '@/components/public/floating-whatsapp';
import { home } from '@/routes';
import { isValidWhatsAppPhone } from '@/lib/whatsapp';

/**
 * Content of the shared public shell that is not navigation. Every field is
 * optional or empty until the owner confirms it: the public finals contain
 * sample contacts, address, hours and social handles, but those are design
 * illustrations, not confirmed business data, and are deliberately not copied
 * here. The backend phase decides where real values come from.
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
    /** Single-line address of that location. */
    address?: string;
    /** Opening hours as display text. */
    hours?: string;
    /** Confirmed directions/maps destination; actions that use it stay disabled while it is missing. */
    directionsUrl?: string;
    /** Bottom band text. Required by SiteFooter; empty renders an empty band. */
    copyright: string;
    /** Prefilled WhatsApp message. */
    whatsAppMessage?: string;
    /**
     * WhatsApp destinations. The floating button uses all valid ones (one =
     * direct link, several = chooser); the header button uses the first valid.
     */
    contacts: readonly FloatingWhatsAppContact[];
    /** Footer social buttons; entries without `href` are not rendered. */
    socialLinks: readonly {
        platform: 'instagram' | 'whatsapp';
        href?: string;
        /** Display text for contact cards, e.g. the account name. */
        handle?: string;
        /** Optional second line for contact cards. */
        description?: string;
    }[];
    /** Footer text columns (contact, address, hours …), lines as plain text. The Menu column comes from the navigation. */
    footerColumns: readonly { title: string; lines: readonly string[] }[];
};

/** Production values. Missing business content is intentionally empty (see docs/ARCHITECTURE.md, Phase 5A). */
export const publicSite: PublicSiteContent = {
    homeHref: home().url,
    copyright: '',
    contacts: [],
    socialLinks: [],
    footerColumns: [],
};

/** Phone of the first contact with a valid number, or undefined when none is configured. */
export function primaryWhatsAppPhone(site: PublicSiteContent): string | undefined {
    return site.contacts.find((contact) => isValidWhatsAppPhone(contact.phone))?.phone;
}
