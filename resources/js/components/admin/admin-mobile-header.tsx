import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '@/components/shared/logo';
import { cn } from '@/lib/utils';

/**
 * Mobile page headers of the administrative finals (Admin Mobile · *). They
 * are shown below `lg` only (the desktop uses AdminPageHeader), are white with
 * a Line bottom rule, stick to the top while scrolling and bleed through the
 * layout's 16 px side padding. Three compositions exist in the finals:
 * brand bar (Ringkasan), module header with optional tabs (Buku kas, Konten
 * website) and task header with a back arrow (Catat penjualan, Ubah bibit,
 * Tulis artikel). Presentation only.
 */
const barClasses = 'sticky top-0 z-20 -mx-4 bg-surface lg:hidden';

/**
 * Text action at the right of a header ("+ Catat", "Hapus", "Pratinjau").
 * With `href` it is a link, with `onClick` a button; with neither it is shown
 * unavailable (not interactive, `aria-disabled`).
 */
export type AdminMobileAction = {
    label: string;
    href?: string;
    onClick?: () => void;
    tone?: 'primary' | 'danger';
};

function MobileAction({ action }: { action: AdminMobileAction }) {
    const classes = cn(
        'flex h-11 shrink-0 items-center rounded-control px-2 text-label focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
        action.tone === 'danger' ? 'text-error' : 'text-forest',
    );

    if (action.href) {
        return (
            <Link href={action.href} className={classes}>
                {action.label}
            </Link>
        );
    }

    if (action.onClick) {
        return (
            <button
                type="button"
                onClick={action.onClick}
                className={cn(classes, 'cursor-pointer')}
            >
                {action.label}
            </button>
        );
    }

    return (
        <span
            aria-disabled="true"
            className={cn(classes, 'cursor-not-allowed opacity-50')}
        >
            {action.label}
        </span>
    );
}

/** Ringkasan: logo, "Panel admin" and the account initials (a decorative badge: Akun has no destination). */
export function AdminMobileBrandBar({
    accountName,
    accountInitials,
}: {
    accountName: string;
    accountInitials: string;
}) {
    return (
        <header
            className={cn(
                barClasses,
                'flex items-center justify-between border-b border-line px-4 py-3',
            )}
        >
            <Logo tagline="Panel admin" />
            <span
                role="img"
                aria-label={`Akun: ${accountName}`}
                className="grid size-10 place-items-center rounded-full bg-primary text-label text-white"
            >
                {accountInitials}
            </span>
        </header>
    );
}

/** Buku kas / Konten website: section title, an optional action and the module's tabs (passed in; they draw the bottom rule). */
export function AdminMobileModuleHeader({
    title,
    action,
    tabs,
}: {
    title: string;
    action?: AdminMobileAction;
    tabs?: ReactNode;
}) {
    return (
        <header className={cn(barClasses, !tabs && 'border-b border-line')}>
            <div className="flex min-h-14 items-center justify-between gap-3 px-4">
                <h1 className="text-section-mobile text-content">{title}</h1>
                {action ? <MobileAction action={action} /> : null}
            </div>
            {tabs}
        </header>
    );
}

/** Task screens: back arrow (to `backHref`), title and an optional action. */
export function AdminMobileTaskHeader({
    title,
    backHref,
    backLabel,
    action,
}: {
    title: string;
    backHref: string;
    backLabel: string;
    action?: AdminMobileAction;
}) {
    return (
        <header
            className={cn(
                barClasses,
                'flex min-h-14 items-center gap-1 border-b border-line px-2',
            )}
        >
            <Link
                href={backHref}
                aria-label={backLabel}
                className="grid size-11 shrink-0 place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
                <ArrowLeft aria-hidden="true" />
            </Link>
            <h1 className="min-w-0 flex-1 text-section-mobile text-content">
                {title}
            </h1>
            {action ? <MobileAction action={action} /> : null}
        </header>
    );
}

/** Bottom action bar of task screens: sticks to the viewport bottom (above the device safe area) while the form scrolls, and rests at the end of the form. Place it last inside the form; it replaces the bottom navigation there. */
export function AdminMobileActionBar({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'sticky bottom-0 z-20 -mx-4 border-t border-line bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden',
                className,
            )}
        >
            {children}
        </div>
    );
}
