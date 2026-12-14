import type { ComponentProps, ReactNode } from 'react';
import { buttonClassName } from '@/components/ui/button-styles';
import type { ButtonVariant } from '@/components/ui/button-styles';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export type WhatsAppButtonProps = Omit<
    ComponentProps<'a'>,
    'href' | 'children'
> & {

    phone?: string;

    message?: string;

    newTab?: boolean;

    variant?: ButtonVariant;

    icon?: boolean;

    children: ReactNode;
};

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
