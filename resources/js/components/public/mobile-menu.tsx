import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Link } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Logo } from '@/components/shared/logo';
import {
    DialogClose,
    DialogCloseButton,
    DialogTitle,
} from '@/components/ui/dialog';
import type { NavigationItem } from '@/components/public/navigation';
import { cn } from '@/lib/utils';

export type MobileMenuProps = {
    items: readonly NavigationItem[];
    tagline?: string;
    /** WhatsApp action at the bottom of the menu; shown disabled when the phone is missing or invalid (see lib/whatsapp.ts). */
    whatsAppPhone?: string;
    whatsAppMessage?: string;
    whatsAppLabel?: string;
    openLabel?: string;
    closeLabel?: string;
    /** Accessible name of the dialog and its navigation. */
    title?: string;
    className?: string;
};

/**
 * Full-screen navigation overlay (Menu · Website Mobile, Overlay · Menu
 * Mobile) built on the shared Radix Dialog: the menu button opens it, an X in
 * the same header position closes it, Escape closes it, focus is trapped while
 * open and returns to the menu button, and choosing a link closes it. It is
 * modal because it covers the whole page. Items are the same array the
 * SiteHeader receives. No animation or swipe.
 */
export function MobileMenu({
    items,
    tagline,
    whatsAppPhone,
    whatsAppMessage,
    whatsAppLabel = 'Chat WhatsApp',
    openLabel = 'Buka menu',
    closeLabel = 'Tutup menu',
    title = 'Menu',
    className,
}: MobileMenuProps) {
    return (
        <DialogPrimitive.Root>
            <DialogPrimitive.Trigger asChild>
                <button
                    type="button"
                    aria-label={openLabel}
                    className={cn(
                        'grid size-11 shrink-0 cursor-pointer place-items-center rounded-control text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
                        className,
                    )}
                >
                    <Menu aria-hidden="true" />
                </button>
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Content
                    aria-describedby={undefined}
                    className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-surface outline-none"
                >
                    <DialogTitle className="sr-only">{title}</DialogTitle>
                    <div className="border-b border-line">
                        <div className="layout-container flex h-15.75 items-center justify-between">
                            <Logo tagline={tagline} />
                            <DialogCloseButton
                                aria-label={closeLabel}
                                className="size-11"
                            />
                        </div>
                    </div>
                    <nav aria-label={title} className="layout-container w-full">
                        <ul>
                            {items.map((item) => (
                                <li
                                    key={item.href}
                                    className="border-b border-line"
                                >
                                    <DialogClose asChild>
                                        <Link
                                            href={item.href}
                                            aria-current={
                                                item.active ? 'page' : undefined
                                            }
                                            className={cn(
                                                'flex h-15 items-center text-body-lg font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest',
                                                item.active
                                                    ? 'text-forest'
                                                    : 'text-content',
                                            )}
                                        >
                                            {item.label}
                                        </Link>
                                    </DialogClose>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="layout-container w-full py-6">
                        <WhatsAppButton
                            phone={whatsAppPhone}
                            message={whatsAppMessage}
                            className="w-full"
                        >
                            {whatsAppLabel}
                        </WhatsAppButton>
                    </div>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
