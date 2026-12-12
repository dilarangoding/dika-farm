import { Badge } from '@/components/ui/badge';
import type { BadgeProps, BadgeTone } from '@/components/ui/badge';

/**
 * Presentation mapping only: exact Indonesian labels from the approved designs
 * and the Badge tone each one uses in its own domain. Domains are kept apart
 * because the same tone can mean different things (e.g. sky is both an
 * availability and an order/article status). These labels are design
 * evidence, not backend statuses or lifecycle rules.
 */
const statusTones = {
    availability: {
        Tersedia: 'leaf',
        Terbatas: 'harvest',
        'Masa Semai': 'sky',
        Habis: 'clay',
    },
    payment: {
        Lunas: 'leaf',
        DP: 'harvest',
        'Belum Dibayar': 'clay',
        /** A cancelled transaction (or a voided payment record) has no payment status. */
        Dibatalkan: 'neutral',
    },
    order: {
        Disiapkan: 'sky',
        Selesai: 'neutral',
    },
    article: {
        Terbit: 'leaf',
        Draf: 'sky',
    },
} as const satisfies Record<string, Record<string, BadgeTone>>;

export type StatusDomain = keyof typeof statusTones;

export type StatusBadgeProps<D extends StatusDomain = StatusDomain> = Omit<
    BadgeProps,
    'tone' | 'children'
> & {
    domain: D;
    /** Exact label for the domain; it is also the visible text. */
    status: keyof (typeof statusTones)[D] & string;
};

/**
 * Badge for a documented status. An unknown status (only possible with untyped
 * runtime data) is shown as a neutral badge with its raw text rather than
 * borrowing a success or failure look.
 */
export function StatusBadge<D extends StatusDomain>({
    domain,
    status,
    ...props
}: StatusBadgeProps<D>) {
    const tones: Record<string, BadgeTone> = statusTones[domain];

    return (
        <Badge tone={tones[status] ?? 'neutral'} {...props}>
            {status}
        </Badge>
    );
}
