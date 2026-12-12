import type { ComponentProps, ReactNode } from 'react';
import { Logo } from '@/components/shared/logo';
import { cn } from '@/lib/utils';

export type SiteFooterSocialLink = {
    /** Accessible name, e.g. "Instagram". */
    label: string;
    /** A link without an href is still drawn (the approved composition keeps both icons) but as a non-interactive element with an "unavailable" accessible name. */
    href?: string;
    /** Icon element, e.g. `<InstagramIcon className="size-5" />`. */
    icon: ReactNode;
};

export type SiteFooterProps = Omit<ComponentProps<'footer'>, 'children'> & {
    /** Short blurb under the logo. */
    description?: string;
    socialLinks?: readonly SiteFooterSocialLink[];
    /** Text of the bottom band, e.g. "© 2026 DikaFarm · Cilongok, Banyumas". */
    copyright: string;
    /** `SiteFooterColumn`s (contact, address, hours, menu …). */
    children?: ReactNode;
};

/**
 * Public site footer (Komponen Halaman Publik): Cream area with the logo,
 * blurb, social buttons and consumer-supplied columns, then a Forest Deep
 * copyright band. Mobile: brand block, then a 2-column grid of columns;
 * desktop (`lg`): brand in 4 of 12 columns and the columns in 4 × 2. All
 * business content (contact, address, hours, links, social URLs) comes from
 * the consumer. Social buttons without a verified `href` stay visible as inert
 * icons (the approved footer always shows both).
 */
export function SiteFooter({
    description,
    socialLinks = [],
    copyright,
    children,
    className,
    ...props
}: SiteFooterProps) {
    return (
        <footer
            className={cn('border-t border-line bg-surface-alt', className)}
            {...props}
        >
            <div className="layout-container grid gap-8 pt-10 pb-8 lg:grid-cols-12 lg:gap-6 lg:pt-14 lg:pb-12">
                <div className="lg:col-span-4">
                    <Logo size="lg" />
                    {description ? (
                        <p className="mt-3 max-w-72 text-body text-content-muted">
                            {description}
                        </p>
                    ) : null}
                    {socialLinks.length > 0 ? (
                        <ul className="mt-4 flex gap-2">
                            {socialLinks.map((link) => (
                                <li key={link.label}>
                                    {link.href ? (
                                        <a
                                            href={link.href}
                                            aria-label={link.label}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="grid size-10 place-items-center rounded-full bg-primary text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                                        >
                                            {link.icon}
                                        </a>
                                    ) : (
                                        <span
                                            role="img"
                                            aria-label={`${link.label}, belum tersedia`}
                                            className="grid size-10 place-items-center rounded-full bg-primary text-white"
                                        >
                                            {link.icon}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:col-span-8 lg:grid-cols-4 lg:gap-6">
                    {children}
                </div>
            </div>
            <div className="bg-forest-deep py-4 text-center text-caption text-white">
                {copyright}
            </div>
        </footer>
    );
}

/** One footer column: a title and free-form content (lines, links). */
export function SiteFooterColumn({
    title,
    children,
    className,
}: {
    title: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={className}>
            <h2 className="text-label text-content">{title}</h2>
            <div className="mt-2 flex flex-col text-body text-content-muted">
                {children}
            </div>
        </div>
    );
}
