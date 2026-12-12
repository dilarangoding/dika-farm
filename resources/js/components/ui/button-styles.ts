import { cn } from '@/lib/utils';

export type ButtonVariant =
    | 'primary'
    | 'outline'
    | 'accent'
    | 'whatsapp'
    | 'link';

const baseClasses =
    'inline-flex h-12 items-center justify-center gap-2 rounded-control px-6 text-label whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

const variantClasses: Record<ButtonVariant, string> = {
    primary: 'bg-primary text-white focus-visible:outline-forest',
    outline:
        'border-2 border-forest bg-surface text-forest focus-visible:outline-forest',
    accent: 'bg-harvest text-forest-deep focus-visible:outline-harvest',
    whatsapp: 'bg-whatsapp text-white focus-visible:outline-whatsapp',
    link: 'px-0 text-forest focus-visible:outline-forest',
};

/**
 * Class names for the Button look. Use it on elements that must keep link
 * semantics (for example an Inertia `<Link>`), so navigation is not a `<button>`.
 */
export function buttonClassName(
    variant: ButtonVariant = 'primary',
    className?: string,
): string {
    return cn(baseClasses, variantClasses[variant], className);
}
