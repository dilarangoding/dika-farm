import type { ComponentProps, ReactNode } from 'react';
import { buttonClassName } from '@/components/ui/button-styles';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export type WhatsAppButtonProps = Omit<
    ComponentProps<'a'>,
    'href' | 'children'
> & {
    /** Destination number in international format (see buildWhatsAppUrl). Supplied by the app. */
    phone: string;
    /** Optional prefilled message; URL-encoded for you. Supplied by the app. */
    message?: string;
    /** Open in a new tab with `rel="noopener noreferrer"`. Defaults to true. */
    newTab?: boolean;
    /** Visible label, e.g. "Pesan via WhatsApp". */
    children: ReactNode;
};

/**
 * Link styled as the WhatsApp button (green, official glyph before the label).
 * Renders an anchor to the WhatsApp click-to-chat URL, so it keeps link
 * semantics and keyboard behavior. It contains no phone number or message of
 * its own. If `phone` has no digits the anchor gets no `href`.
 */
export function WhatsAppButton({
    phone,
    message,
    newTab = true,
    className,
    children,
    rel,
    ...props
}: WhatsAppButtonProps) {
    return (
        <a
            href={buildWhatsAppUrl(phone, message)}
            {...(newTab
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : { rel })}
            className={buttonClassName('whatsapp', className)}
            {...props}
        >
            <WhatsAppIcon className="size-5" />
            {children}
        </a>
    );
}
