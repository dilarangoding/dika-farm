import type { ComponentProps, ReactNode } from 'react';
import { buttonClassName } from '@/components/ui/button-styles';
import type { ButtonVariant } from '@/components/ui/button-styles';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export type WhatsAppButtonProps = Omit<
    ComponentProps<'a'>,
    'href' | 'children'
> & {
    /** Destination number in international format (contract in lib/whatsapp.ts). Supplied by the app; may be missing. */
    phone?: string;
    /** Optional prefilled message; URL-encoded for you. Supplied by the app. */
    message?: string;
    /** Open in a new tab with `rel="noopener noreferrer"`. Defaults to true. */
    newTab?: boolean;
    /** Button look; the WhatsApp green by default. */
    variant?: ButtonVariant;
    /** Show the official glyph before the label (default true). */
    icon?: boolean;
    /** Visible label, e.g. "Pesan via WhatsApp". */
    children: ReactNode;
};

/**
 * Inline WhatsApp action (green, official glyph before the label).
 *
 * Valid `phone` (see lib/whatsapp.ts): an anchor to the click-to-chat URL, so
 * it keeps link semantics and keyboard behavior. Missing or invalid `phone`:
 * the same button as a native `disabled` `<button>` (not focusable, no
 * `href`, cannot navigate or open a tab) with the same variant, label, icon
 * and size, only slightly dimmed (80 %, instead of the Button default 50 %) so
 * the approved composition stays readable; a screen-reader-only note says it
 * is unavailable. The floating button is different: it renders nothing
 * without a valid contact (FloatingWhatsApp). No number or message is built in.
 */
export function WhatsAppButton({
    phone,
    message,
    newTab = true,
    variant = 'whatsapp',
    icon = true,
    className,
    children,
    rel,
    ...props
}: WhatsAppButtonProps) {
    const href =
        phone === undefined ? undefined : buildWhatsAppUrl(phone, message);
    const content = (
        <>
            {icon ? <WhatsAppIcon className="size-5" /> : null}
            {children}
        </>
    );

    if (href === undefined) {
        return (
            <button
                type="button"
                disabled
                className={buttonClassName(
                    variant,
                    `disabled:opacity-80 ${className ?? ''}`,
                )}
            >
                {content}
                <span className="sr-only">, belum tersedia</span>
            </button>
        );
    }

    return (
        <a
            href={href}
            {...(newTab
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : { rel })}
            className={buttonClassName(variant, className)}
            {...props}
        >
            {content}
        </a>
    );
}
