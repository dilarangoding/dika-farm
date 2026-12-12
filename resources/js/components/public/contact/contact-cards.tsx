import { ArrowRight } from 'lucide-react';
import {
    contactCopy,
    unavailableText,
} from '@/components/public/contact/contact-content';
import { InstagramIcon, WhatsAppIcon } from '@/components/ui/brand-icons';
import type { PublicSiteContent } from '@/config/public-site';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';

type ContactCardData = {
    /** List key only; never passed to ContactCard. */
    key: string;
    kind: 'whatsapp' | 'instagram';
    title: string;
    description?: string;
    /** Destination; cards without one are plain, non-interactive blocks. */
    href?: string;
};

function ContactCard({
    kind,
    title,
    description,
    href,
}: Omit<ContactCardData, 'key'>) {
    const classes =
        'flex items-center gap-3 rounded-card border border-line bg-surface p-4';
    const content = (
        <>
            <span
                aria-hidden="true"
                className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-full',
                    kind === 'whatsapp'
                        ? 'bg-whatsapp text-white'
                        : 'bg-surface-soft text-forest',
                )}
            >
                {kind === 'whatsapp' ? (
                    <WhatsAppIcon className="size-6" />
                ) : (
                    <InstagramIcon className="size-5" />
                )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-label text-content">{title}</span>
                {description ? (
                    <span className="text-caption text-content-muted">
                        {description}
                    </span>
                ) : null}
            </span>
            <ArrowRight
                aria-hidden="true"
                className="size-5 shrink-0 text-content"
            />
        </>
    );

    return href ? (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
                classes,
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
            )}
        >
            {content}
        </a>
    ) : (
        <div className={classes}>{content}</div>
    );
}

/**
 * "Hubungi kami": WhatsApp contacts then Instagram, from the public-site
 * configuration. Verified contacts become links (a WhatsApp link only for a
 * valid number). Without them the cards show the final's display values
 * (`displayContacts`, the Instagram handle) as non-interactive blocks; with no
 * values at all they fall back to neutral slots (two WhatsApp + one Instagram).
 */
export function ContactCards({ site }: { site: PublicSiteContent }) {
    const instagram = site.socialLinks.find(
        (link) => link.platform === 'instagram' && link.handle,
    );
    const whatsAppCards: ContactCardData[] =
        site.contacts.length > 0
            ? site.contacts.map((contact) => ({
                  key: contact.phone,
                  kind: 'whatsapp' as const,
                  title: `WhatsApp ${contact.label}`,
                  description: contact.description,
                  href: buildWhatsAppUrl(contact.phone, site.whatsAppMessage),
              }))
            : site.displayContacts.length > 0
              ? site.displayContacts.map((contact) => ({
                    key: contact.name,
                    kind: 'whatsapp' as const,
                    title: `WhatsApp ${contact.name}`,
                    description: `${contact.phone} · ${contact.role}`,
                }))
              : [0, 1].map((slot) => ({
                    key: `wa-${slot}`,
                    kind: 'whatsapp' as const,
                    title: unavailableText.whatsAppTitle,
                    description: unavailableText.whatsAppDescription,
                }));
    const instagramCard: ContactCardData = instagram
        ? {
              key: 'instagram',
              kind: 'instagram',
              title: `Instagram ${instagram.handle ?? ''}`.trim(),
              description: instagram.description,
              href: instagram.href,
          }
        : {
              key: 'instagram',
              kind: 'instagram',
              title: unavailableText.instagramTitle,
              description: unavailableText.instagramDescription,
          };

    return (
        <section
            aria-labelledby="contact-cards-title"
            className="layout-container pt-8 pb-8"
        >
            <h2
                id="contact-cards-title"
                className="text-section-mobile text-content lg:text-h2"
            >
                {contactCopy.contactsTitle}
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
                {[...whatsAppCards, instagramCard].map(({ key, ...card }) => (
                    <li key={key}>
                        <ContactCard {...card} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
